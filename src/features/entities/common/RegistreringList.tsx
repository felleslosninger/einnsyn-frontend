'use client';

import { Skeleton } from '@digdir/designsystemet-react';
import type { Journalpost, Moetesak, PaginatedList } from '@digdir/einnsyn-sdk';
import { ChevronDownIcon, SortDownIcon } from '@navikt/aksel-icons';
import { type ReactNode, useCallback, useId, useMemo, useRef } from 'react';
import { WindowVirtualizer, type WindowVirtualizerHandle } from 'virtua';
import { EinButton } from '~/components/EinButton/EinButton';
import { EinExpandable } from '~/components/EinExpandable/EinExpandable';
import { EinLink } from '~/components/EinLink/EinLink';
import { EinScrollTrigger } from '~/components/EinScrollTrigger/EinScrollTrigger';
import { useNavigation } from '~/components/NavigationProvider/NavigationProvider';
import RegistreringContentSkeleton from '~/features/entities/common/RegistreringContentSkeleton';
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
 * route) expanded in place. The entity's own wrapper decides what a row and an
 * optimistic detail show.
 */
export default function RegistreringList<T extends Registrering>({
  heading,
  registreringer,
  routes,
  mappeRoute,
  row,
  detail,
  children,
}: {
  heading: string;
  registreringer: PaginatedList<T>;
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
  const { pathname, optimisticPathname } = useNavigation();

  const { page, extendBackward, extendForward, shift } =
    useInfiniteScroll(registreringer);
  const vlistRef = useRef<WindowVirtualizerHandle>(null);

  const selectedIdentifier = useMemo(
    () => matchPath(pathname, routes.registrering)?.[2],
    [pathname, routes.registrering],
  );

  // The optimistic pathname opens the row on click, before the route resolves.
  const optimisticIdentifier = useMemo(
    () => matchPath(optimisticPathname, routes.registrering)?.[2],
    [optimisticPathname, routes.registrering],
  );

  const selectedIndex = useMemo(() => {
    if (!optimisticIdentifier) {
      return -1;
    }
    return page.items.findIndex((r) => hasIdentifier(r, optimisticIdentifier));
  }, [page.items, optimisticIdentifier]);

  // Every in-view link reuses the enhet and mappe identifiers in the URL: a
  // slug/id swap would change a route param on open/close and remount the
  // subtree, canceling the transition.
  const [enhetIdentifier, mappeIdentifier] =
    matchPath(pathname, routes.mappe) ?? mappeRoute;
  const mappeHref = toLocalizedPath(
    languageCode,
    routes.mappe,
    enhetIdentifier,
    mappeIdentifier,
  );
  const registreringHref = useCallback(
    (r: Registrering) =>
      toLocalizedPath(
        languageCode,
        routes.registrering,
        enhetIdentifier,
        mappeIdentifier,
        registreringIdentifier(r),
      ),
    [enhetIdentifier, mappeIdentifier, languageCode, routes.registrering],
  );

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
    <div ref={rootRef} className={styles.registreringList}>
      <div className={styles.listHeader}>
        <div className={styles.titleGroup}>
          <h2 className="ds-heading" data-size="2xs">
            {heading}
          </h2>
        </div>
        <div className={styles.toolbar}>
          <SortButton />
        </div>
      </div>

      {/* No inner scroll region: the window scrolls the list. The extend
          sentinels sit outside the virtualizer, so they stay mounted at the
          ends of its full height and leave item indices alone. */}
      <div className={styles.list}>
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
                href={selected ? mappeHref : registreringHref(r)}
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
    </div>
  );
}

function SortButton() {
  const t = useTranslation();

  return (
    <EinButton
      variant="tertiary"
      icon
      data-color="neutral"
      data-size="sm"
      aria-label={t('searchFilters.sorting')}
    >
      <SortDownIcon aria-hidden="true" />
    </EinButton>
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
