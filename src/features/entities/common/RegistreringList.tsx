'use client';

import { Skeleton } from '@digdir/designsystemet-react';
import type { Journalpost, Moetesak, PaginatedList } from '@digdir/einnsyn-sdk';
import { ChevronDownIcon, SortDownIcon } from '@navikt/aksel-icons';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { WindowVirtualizer, type WindowVirtualizerHandle } from 'virtua';
import { EinButton } from '~/components/EinButton/EinButton';
import { EinExpandable } from '~/components/EinExpandable/EinExpandable';
import { EinLink } from '~/components/EinLink/EinLink';
import EinPopup from '~/components/EinPopup/EinPopup';
import { EinScrollTrigger } from '~/components/EinScrollTrigger/EinScrollTrigger';
import { useNavigation } from '~/components/NavigationProvider/NavigationProvider';
import SortOptionLink from '~/components/SortOptionLink/SortOptionLink';
import RegistreringContentSkeleton from '~/features/entities/common/RegistreringContentSkeleton';
import {
  defaultSort,
  parseSort,
  type RegistreringSorts,
  SORT_PARAM,
} from '~/features/entities/common/registreringSort';
import { useInfiniteScroll } from '~/hooks/useInfiniteScroll';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useScrollToExpanded } from '~/hooks/useScrollToExpanded';
import { useTranslation } from '~/hooks/useTranslation';
import { matchPath, toLocalizedPath } from '~/lib/routing/pathname';
import cn from '~/lib/utils/className';
import { skeletonLength } from '~/lib/utils/skeletonUtils';
import styles from './RegistreringList.module.scss';

type Registrering = Journalpost | Moetesak;

/** A mappe's route, and the route of a registrering opened inside it. */
export type RegistreringListRoutes =
  | {
      mappe: '/[enhet]/saksmappe/[saksmappe]';
      registrering: '/[enhet]/saksmappe/[saksmappe]/[journalpost]';
    }
  | {
      mappe: '/[enhet]/moetemappe/[moetemappe]';
      registrering: '/[enhet]/moetemappe/[moetemappe]/[moetesak]';
    };

/** What a row shows around its title. */
export type RegistreringRow = {
  icon: ReactNode;
  // Leads the meta line, emphasized: "Journalpost 3".
  number: string;
  // The rest of the meta line; empty parts are left out.
  meta: (string | undefined)[];
  // A labelled line under the title, such as the counterpart.
  footer?: { label: string; content: ReactNode };
};

function registreringIdentifier(r: Registrering): string {
  return r.slug ?? r.id;
}

// A URL may name a registrering by its id even when the list's links use the slug.
function hasIdentifier(r: Registrering, identifier: string): boolean {
  return r.slug === identifier || r.id === identifier;
}

// Extend the loaded window when a sentinel comes within this of the viewport.
const EXTEND_MARGIN = '800px';

/**
 * A mappe's registreringer as a timeline, the open one (`children`, from the
 * route) expanded in place, in the order the URL's `sort` param names. The
 * entity's own wrapper decides what a row and an optimistic detail show.
 */
export default function RegistreringList<
  T extends Registrering,
  S extends string,
>({
  heading,
  registreringer,
  sort: serverSort,
  sorts,
  sortLabel,
  fetchWindow,
  routes,
  mappeRoute,
  row,
  detail,
  children,
}: {
  heading: string;
  // The server's window, in `sort` order.
  registreringer: PaginatedList<T>;
  sort: S;
  sorts: RegistreringSorts<S>;
  sortLabel: (sort: S) => string;
  // A window in another order, centered on the open registrering (a slug or
  // id from the URL).
  fetchWindow: (
    sort: S,
    registrering: string | undefined,
  ) => Promise<PaginatedList<T>>;
  routes: RegistreringListRoutes;
  // The mappe's route values, for when the URL is not the mappe's.
  mappeRoute: [enhet: string, mappe: string];
  row: (registrering: T) => RegistreringRow;
  // The open row's content built from the in-memory item, shown until the
  // route's `children` arrive.
  detail: (registrering: T) => ReactNode;
  children?: ReactNode;
}) {
  const languageCode = useLanguageCode();
  const { pathname, searchParams, optimisticPathname, optimisticSearchParams } =
    useNavigation();

  const selectedIdentifier = useMemo(
    () => matchPath(pathname, routes.registrering)?.[2],
    [pathname, routes.registrering],
  );

  // The optimistic pathname opens the row on click, before the route resolves.
  const optimisticIdentifier = useMemo(
    () => matchPath(optimisticPathname, routes.registrering)?.[2],
    [optimisticPathname, routes.registrering],
  );

  // Every in-view link reuses the enhet and mappe identifiers in the URL: a
  // slug/id swap would change a route param on open/close and remount the
  // subtree, canceling the transition.
  const [enhetIdentifier, mappeIdentifier] =
    matchPath(pathname, routes.mappe) ?? mappeRoute;

  // Optimistic, so a new order is fetched as its link is clicked. Leaving the
  // mappe is no new order.
  const leaving =
    matchPath(optimisticPathname, routes.mappe)?.[1] !== mappeIdentifier;
  const sort = parseSort(
    sorts,
    (leaving ? searchParams : optimisticSearchParams).get(SORT_PARAM),
  );
  const sorted = useSortedWindow({
    serverWindow: registreringer,
    serverSort,
    sort,
    openIdentifier: optimisticIdentifier,
    fetchWindow,
  });

  // `registrering`'s href, or the mappe's without one, in `hrefSort` order.
  const href = useCallback(
    (registrering: string | undefined, hrefSort: S) => {
      const path =
        registrering === undefined
          ? toLocalizedPath(
              languageCode,
              routes.mappe,
              enhetIdentifier,
              mappeIdentifier,
            )
          : toLocalizedPath(
              languageCode,
              routes.registrering,
              enhetIdentifier,
              mappeIdentifier,
              registrering,
            );
      // The default is left out, so each view has one href.
      return hrefSort === defaultSort(sorts)
        ? path
        : `${path}?${new URLSearchParams({ [SORT_PARAM]: hrefSort })}`;
    },
    [enhetIdentifier, mappeIdentifier, languageCode, routes, sorts],
  );
  const hrefInOrder = useCallback(
    (registrering?: string) => href(registrering, sort),
    [href, sort],
  );

  return (
    <div className={styles.registreringList}>
      <div className={styles.listHeader}>
        <div className={styles.titleGroup}>
          <h2 className="ds-heading" data-size="2xs">
            {heading}
          </h2>
        </div>
        <div className={styles.toolbar}>
          <SortMenu
            sorts={sorts}
            current={sort}
            label={sortLabel}
            href={(option) => href(optimisticIdentifier, option)}
          />
        </div>
      </div>

      {/* Keyed by order: a new one starts over, like a page arrived at, with
          the open row scrolled into place. */}
      <RegistreringTimeline
        key={sorted.sort}
        registreringer={sorted.page}
        loading={sorted.loading}
        selectedIdentifier={selectedIdentifier}
        optimisticIdentifier={optimisticIdentifier}
        href={hrefInOrder}
        row={row}
        detail={detail}
      >
        {children}
      </RegistreringTimeline>
    </div>
  );
}

/**
 * The window in the order the URL names. The layout holding the list isn't
 * rendered again for a change of search params, so a new order is fetched
 * here, centered on the open registrering. The old window stays up until it
 * arrives.
 */
function useSortedWindow<T extends Registrering, S extends string>({
  serverWindow,
  serverSort,
  sort,
  openIdentifier,
  fetchWindow,
}: {
  serverWindow: PaginatedList<T>;
  serverSort: S;
  sort: S;
  openIdentifier: string | undefined;
  fetchWindow: (
    sort: S,
    registrering: string | undefined,
  ) => Promise<PaginatedList<T>>;
}): { sort: S; page: PaginatedList<T>; loading: boolean } {
  const [shown, setShown] = useState({ sort: serverSort, page: serverWindow });

  // A server render in the URL's order (a refresh) takes over. The timeline
  // merges it into the window it has loaded.
  const [lastServerWindow, setLastServerWindow] = useState(serverWindow);
  if (serverWindow !== lastServerWindow) {
    setLastServerWindow(serverWindow);
    if (serverSort === sort) {
      setShown({ sort, page: serverWindow });
    }
  }

  // Read as a fetch starts, so opening a row doesn't restart one.
  const latestRef = useRef({ openIdentifier, fetchWindow });
  latestRef.current = { openIdentifier, fetchWindow };

  const [failedSort, setFailedSort] = useState<S>();
  useEffect(() => {
    if (sort === shown.sort) return;
    let current = true;
    setFailedSort(undefined);
    const { openIdentifier, fetchWindow } = latestRef.current;
    fetchWindow(sort, openIdentifier).then(
      (page) => {
        if (current) setShown({ sort, page });
      },
      (error: unknown) => {
        if (current) setFailedSort(sort);
        throw error;
      },
    );
    return () => {
      current = false;
    };
  }, [sort, shown.sort]);

  return { ...shown, loading: sort !== shown.sort && sort !== failedSort };
}

/** The rows of one window, in one order. */
function RegistreringTimeline<T extends Registrering>({
  registreringer,
  loading,
  selectedIdentifier,
  optimisticIdentifier,
  href,
  row,
  detail,
  children,
}: {
  registreringer: PaginatedList<T>;
  // A window in another order is on its way.
  loading: boolean;
  selectedIdentifier: string | undefined;
  optimisticIdentifier: string | undefined;
  // `registrering`'s href, or the mappe's without one.
  href: (registrering?: string) => string;
  row: (registrering: T) => RegistreringRow;
  detail: (registrering: T) => ReactNode;
  children?: ReactNode;
}) {
  const { page, extendBackward, extendForward, shift } =
    useInfiniteScroll(registreringer);
  const vlistRef = useRef<WindowVirtualizerHandle>(null);

  const selectedIndex = useMemo(() => {
    if (!optimisticIdentifier) {
      return -1;
    }
    return page.items.findIndex((r) => hasIdentifier(r, optimisticIdentifier));
  }, [page.items, optimisticIdentifier]);

  // Ref so `scrollToSelected` stays stable when paging shifts the index.
  const selectedIndexRef = useRef(selectedIndex);
  selectedIndexRef.current = selectedIndex;

  // Called when the selected row isn't mounted — a history navigation to a
  // registrering outside virtua's rendered window.
  const scrollToSelected = useCallback((top: number) => {
    if (selectedIndexRef.current < 0) return;
    vlistRef.current?.scrollToIndex(selectedIndexRef.current, {
      align: 'start',
      offset: -top,
    });
  }, []);
  const { rootRef, onExpand } = useScrollToExpanded({
    expandedKey: optimisticIdentifier,
    scrollToItem: scrollToSelected,
  });

  // `children` comes from the current route, so it lags while a navigation
  // is in flight.
  const isContentLoading = optimisticIdentifier !== selectedIdentifier;

  // The navigation target from the in-memory list, which carries what the
  // detail shows, so the expansion renders at once. Full skeleton only when
  // the target isn't in the loaded window.
  const optimisticItem = page.items[selectedIndex];
  const expandedContent =
    isContentLoading || !children ? (
      optimisticItem ? (
        detail(optimisticItem)
      ) : (
        <RegistreringContentSkeleton />
      )
    ) : (
      children
    );

  return (
    // No inner scroll region: the window scrolls the list. The extend
    // sentinels sit outside the virtualizer, so they stay mounted at the ends
    // of its full height and leave item indices alone.
    <div ref={rootRef} className={styles.list} aria-busy={loading}>
      {page.previous && (
        <EinScrollTrigger onEnter={extendBackward} rootMargin={EXTEND_MARGIN}>
          <RegistreringListItemSkeleton index={0} />
          <RegistreringListItemSkeleton index={1} />
        </EinScrollTrigger>
      )}
      <WindowVirtualizer
        ref={vlistRef}
        shift={shift}
        ssrCount={page.items.length}
        itemSize={120}
      >
        {page.items.map((r, index) => {
          const selected = index === selectedIndex;
          return (
            <RegistreringListItem
              key={r.id}
              title={r.offentligTittel}
              row={row(r)}
              href={selected ? href() : href(registreringIdentifier(r))}
              selected={selected}
              first={index === 0 && !page.previous}
              last={index === page.items.length - 1 && !page.next}
              onExpand={onExpand}
            >
              {selected ? expandedContent : null}
            </RegistreringListItem>
          );
        })}
      </WindowVirtualizer>
      {page.next && (
        <EinScrollTrigger onEnter={extendForward} rootMargin={EXTEND_MARGIN}>
          <RegistreringListItemSkeleton index={2} />
          <RegistreringListItemSkeleton index={3} />
        </EinScrollTrigger>
      )}
    </div>
  );
}

function SortMenu<S extends string>({
  sorts,
  current,
  label,
  href,
}: {
  sorts: RegistreringSorts<S>;
  current: S;
  label: (sort: S) => string;
  href: (sort: S) => string;
}) {
  const t = useTranslation();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popupId = useId();

  return (
    <>
      <EinButton
        ref={buttonRef}
        variant="tertiary"
        icon
        data-color="neutral"
        data-size="sm"
        aria-label={t('searchFilters.sorting')}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        onClick={() => setOpen(!open)}
      >
        <SortDownIcon aria-hidden="true" />
      </EinButton>
      <EinPopup
        open={open}
        setOpen={setOpen}
        anchorRef={buttonRef}
        // At the end of the row, so it opens leftwards.
        preferredPosition={['belowRight', 'aboveRight']}
        portal
        autoFocus
        restoreFocus
        contentProps={{
          id: popupId,
          role: 'dialog',
          'aria-label': t('searchFilters.sorting'),
        }}
      >
        <div className={styles.sortMenu}>
          {(Object.keys(sorts) as S[]).map((sort) => (
            <SortOptionLink
              key={sort}
              href={href(sort)}
              current={sort === current}
              // The list places itself in the new order.
              scroll={false}
              onClick={() => setOpen(false)}
            >
              {label(sort)}
            </SortOptionLink>
          ))}
        </div>
      </EinPopup>
    </>
  );
}

// The rows waiting at either end of the loaded window, in the shape of the ones
// that will replace them. Hidden from assistive tech — there is nothing here to
// read yet, and the rows arrive on their own.
function RegistreringListItemSkeleton({ index }: { index: number }) {
  // Three lines per row, so each placeholder takes its own stretch of the
  // width cycle instead of repeating the one above it.
  const line = index * 3;

  return (
    <div className={styles.item} aria-hidden="true">
      <span className={styles.node} />
      <div className={styles.card}>
        <div className={styles.summary}>
          <div className={styles.itemMeta}>
            {/* Wrapped: a text skeleton is sized by its own content, and this
                flex parent would stretch it to the full width instead. */}
            <span>
              <Skeleton variant="text" width={skeletonLength(line, 20, 40)} />
            </span>
          </div>
          <div className={styles.itemTitle}>
            <Skeleton variant="text" width={skeletonLength(line + 1, 30, 60)} />
          </div>
          <div className={styles.itemFooter}>
            <Skeleton variant="text" width={skeletonLength(line + 2, 15, 30)} />
          </div>
        </div>
      </div>
    </div>
  );
}

function RegistreringListItem({
  title,
  row,
  href,
  selected,
  first,
  last,
  onExpand,
  children,
}: {
  title: string;
  row: RegistreringRow;
  href: string;
  selected: boolean;
  // The ends of the whole list, where the timeline stops at the node.
  first: boolean;
  last: boolean;
  onExpand: (expandable: HTMLElement, contentHeight: number) => void;
  children?: ReactNode;
}) {
  const titleId = useId();

  return (
    <div
      className={cn(styles.item, {
        [styles.selected]: selected,
        [styles.first]: first,
        [styles.last]: last,
      })}
      // On every row: `useScrollToExpanded` finds the expanded one across
      // virtua remounts, and reads the rows' scroll margin from any of them.
      data-expanded={selected}
    >
      {/* Designsystemet delegates clicks on the node and the summary to the
          title link, so the whole row opens it. */}
      <span
        className={styles.node}
        aria-hidden="true"
        data-clickdelegatefor={titleId}
      >
        {row.icon}
      </span>
      <div className={styles.card}>
        <div className={styles.summary} data-clickdelegatefor={titleId}>
          <div className={styles.itemMeta}>
            <span className={styles.itemNumber}>{row.number}</span>
            {row.meta.filter(Boolean).map((part) => (
              <span key={part}>{part}</span>
            ))}
          </div>
          <EinLink
            id={titleId}
            href={href}
            // Expands in place — keep the reading position.
            scroll={false}
            className={styles.itemTitle}
            aria-expanded={selected}
          >
            {title}
          </EinLink>
          {row.footer && (
            <div className={styles.itemFooter}>
              <span className={styles.footerLabel}>{row.footer.label}:</span>
              {row.footer.content}
            </div>
          )}
          <ChevronDownIcon className={styles.chevron} aria-hidden="true" />
        </div>

        <EinExpandable
          expanded={selected}
          onExpand={onExpand}
          contentClassName={styles.expansionContent}
        >
          {children}
        </EinExpandable>
      </div>
    </div>
  );
}
