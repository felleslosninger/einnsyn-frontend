import 'server-only';

import {
  type Enhet,
  isEnhet,
  isMoetemappe,
  type Moetemappe,
  type PaginatedList,
} from '@digdir/einnsyn-sdk';
import { cachedApiClient } from '~/lib/api/api.server';
import { type TrimmedEnhet, toTrimmedEnhet } from '~/lib/enhet/enhet';
import type { DateRange } from './calendarHelpers';
import type { CalendarMeeting, MeetingPage } from './calendarMeeting';

const PAGE_SIZE = 100;

// The enhet's parent keeps one level of its own, which the card names; above
// that it is an id, as in `toTrimmedEnhet`.
function toCalendarEnhet(enhet: Enhet): TrimmedEnhet {
  return {
    ...toTrimmedEnhet(enhet),
    ...(isEnhet(enhet.parent) && { parent: toTrimmedEnhet(enhet.parent) }),
  };
}

function toMeetingPage(page: PaginatedList<Moetemappe>): MeetingPage {
  const items: CalendarMeeting[] = [];
  for (const meeting of page.items.filter(isMoetemappe)) {
    // Without a day there is no cell for it.
    if (!meeting.moetedato) continue;
    items.push({
      id: meeting.id,
      slug: meeting.slug,
      moetedato: meeting.moetedato,
      offentligTittel: meeting.offentligTittel,
      utvalgObjekt: isEnhet(meeting.utvalgObjekt)
        ? toCalendarEnhet(meeting.utvalgObjekt)
        : meeting.utvalgObjekt,
    });
  }
  return { items, next: page.next };
}

/**
 * The first page of the meetings held in the range. Its `next` leads to the
 * rest, which the caller takes one page at a time so each can be shown as it
 * arrives.
 */
export async function getMeetingsPage(
  enhet: string[],
  { from, to }: DateRange,
): Promise<MeetingPage> {
  const api = await cachedApiClient();
  const page = await api.search.search({
    entity: ['Moetemappe'],
    // The link to a meeting and the card's names read the utvalg and its parent.
    expand: ['utvalgObjekt', 'utvalgObjekt.parent'],
    moetedatoFrom: from,
    moetedatoTo: to,
    sortBy: 'moetedato',
    sortOrder: 'asc',
    limit: PAGE_SIZE,
    ...(enhet.length > 0 && { administrativEnhet: enhet }),
  });
  return toMeetingPage(page as PaginatedList<Moetemappe>);
}

/** The page a {@link getMeetingsPage} `next` leads to. */
export async function getNextMeetingsPage(
  cursor: string,
): Promise<MeetingPage> {
  const api = await cachedApiClient();
  const page = await api.fetchNextPage<Moetemappe>(cursor);
  return page ? toMeetingPage(page) : { items: [] };
}
