import 'server-only';

import {
  EInnsynError,
  type Journalpost,
  type Moetesak,
  type PaginatedList,
  type SearchParameters,
} from '@digdir/einnsyn-sdk';
import { cachedApiClient } from '~/lib/api/api.server';

type Registrering = Journalpost | Moetesak;

// A mappe's registreringer via /search, the only endpoint that sorts by a
// property (a mappe's own lists sort by id).
async function search<T extends Registrering>(
  parameters: SearchParameters,
): Promise<PaginatedList<T>> {
  const apiClient = await cachedApiClient();
  const page = await apiClient.search.search(parameters);
  return page as PaginatedList<T>;
}

// A date's /search cursor value: epoch ms at UTC midnight, which is what
// `Date.parse` makes of a date-only string.
export function dateCursorValue(date: string | undefined): number | undefined {
  const value = date ? Date.parse(date) : Number.NaN;
  return Number.isNaN(value) ? undefined : value;
}

// The API's maximum page size, and how many pages to read before giving up.
const SCAN_PAGE_SIZE = 100;
const SCAN_MAX_PAGES = 5;

// Without a sort value there is no cursor to center on. Such registreringer
// sort last, so read from the start until `activeId` turns up.
async function searchUntil<T extends Registrering>(
  query: SearchParameters,
  activeId: string,
): Promise<PaginatedList<T>> {
  const apiClient = await cachedApiClient();
  let window = await search<T>({ ...query, limit: SCAN_PAGE_SIZE });
  for (let pages = 1; pages < SCAN_MAX_PAGES && window.next; pages++) {
    if (window.items.some((r) => r.id === activeId)) break;
    const next = await apiClient.fetchNextPage<T>(window);
    if (!next) break;
    window = {
      ...window,
      items: [...window.items, ...next.items],
      next: next.next,
    };
  }
  return window;
}

// Initial server-side window: the first page, or for a deep link to a specific
// registrering a page of items on each side of `active`, with `active` in the
// middle. The client scrolls the list to `active` on mount, so it lands at the
// top of the list with the earlier items preloaded just above it, and either
// edge extends as the user scrolls.
export async function getRegistreringWindow<T extends Registrering>({
  query,
  activeId,
  fetchActive,
  sortValue,
  pageSize = 25,
}: {
  // The mappe filter, entity, sort and expand every page is fetched with.
  query: SearchParameters & Required<Pick<SearchParameters, 'sortBy'>>;
  activeId: string | undefined;
  // Should be request-cached with the detail's expand, so the detail page
  // reuses the result.
  fetchActive: (id: string) => Promise<T>;
  // `active`'s value of `query.sortBy`.
  sortValue: (active: T) => number | undefined;
  pageSize?: number;
}): Promise<PaginatedList<T>> {
  // The cursor needs the active registrering's sort value and canonical id
  // (the URL param can be a slug), so fetch it first.
  const active = activeId
    ? await fetchActive(activeId).catch((error: unknown) => {
        // One that fails to load leaves the list valid. Only API errors:
        // Next's control-flow errors must propagate.
        if (error instanceof EInnsynError) return undefined;
        throw error;
      })
    : undefined;
  if (!active) {
    return search<T>({ ...query, limit: pageSize });
  }
  const activeSortValue = sortValue(active);
  if (activeSortValue === undefined) {
    return searchUntil<T>(query, active.id);
  }

  // A /search cursor is [sort value, id].
  const cursor = [String(activeSortValue), active.id];
  const [before, after] = await Promise.all([
    search<T>({ ...query, endingBefore: cursor, limit: pageSize }),
    search<T>({ ...query, startingAfter: cursor, limit: pageSize }),
  ]);

  return {
    items: [...before.items, active, ...after.items],
    previous: before.previous,
    next: after.next,
  };
}
