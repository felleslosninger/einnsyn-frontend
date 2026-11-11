'use client';

import { Heading } from '@digdir/designsystemet-react';
import {
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { WindowVirtualizer, type WindowVirtualizerHandle } from 'virtua';
import { EinScrollTrigger } from '~/components/EinScrollTrigger/EinScrollTrigger';
import { useTranslation } from '~/hooks/useTranslation';
import cn from '~/lib/utils/className';
import styles from './Calendar.module.scss';
import {
  type DayCell as DayCellData,
  monthLabel,
  monthWeeks,
} from './calendarHelpers';
import type { CalendarMeeting } from './calendarMeeting';
import DayCell, { MONTH_CELL_LIMIT } from './DayCell';

// How many months an edge adds when it is reached.
const EXTEND_MONTHS = 3;
// Extend when an edge comes within this of the viewport.
const EXTEND_MARGIN = '800px';
const WEEK_HEIGHT = 290;

type AxisItem = { key: string; month: number } & (
  | { kind: 'heading' }
  | { kind: 'week'; cells: DayCellData[] }
);

// The rows the month view scrolls through, generated from dates alone: an empty
// month is as much a row as a busy one.
function axisItems(first: number, last: number, weekends: boolean) {
  const items: AxisItem[] = [];
  for (let month = first; month <= last; month++) {
    items.push({ kind: 'heading', key: `heading-${month}`, month });
    for (const cells of monthWeeks(month, weekends)) {
      items.push({
        kind: 'week',
        key: `week-${month}-${cells[0].date}`,
        month,
        cells,
      });
    }
  }
  return items;
}

/**
 * Months in an endless list, scrolled by the window. The rows come from dates;
 * the meetings in them arrive per month, so a month still loading shows
 * skeletons rather than missing from the list.
 */
export default function MonthView({
  startMonth,
  weekends,
  today,
  byDay,
  stickyRef,
  isPending,
  ensureMonths,
  onVisibleMonthChange,
  onShowAll,
}: {
  // The month at the top of the list on arrival, with the months the page
  // loaded after it.
  startMonth: number;
  weekends: boolean;
  today: string;
  byDay: Map<string, CalendarMeeting[]>;
  // The sticky header, whose bottom edge is where the list is read from.
  stickyRef: RefObject<HTMLElement | null>;
  isPending: (date: string) => boolean;
  ensureMonths: (months: number[]) => void;
  onVisibleMonthChange: (month: number) => void;
  onShowAll: (date: string) => void;
}) {
  const t = useTranslation();
  const vlistRef = useRef<WindowVirtualizerHandle>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [axis, setAxis] = useState({
    first: startMonth,
    last: startMonth + EXTEND_MONTHS - 1,
  });
  // Read by the extend callbacks, which must stay stable, and updated at once
  // so a sentinel entering twice before a render doesn't extend twice.
  const axisRef = useRef(axis);
  // Virtua direction flag: true keeps the content still while months are added
  // above it, and stays true until the list extends the other way.
  const [shift, setShift] = useState(false);

  // The page loaded only the month the list opens on.
  useEffect(() => {
    ensureMonths(
      Array.from({ length: EXTEND_MONTHS - 1 }, (_, i) => startMonth + 1 + i),
    );
  }, [ensureMonths, startMonth]);

  const items = useMemo(
    () => axisItems(axis.first, axis.last, weekends),
    [axis, weekends],
  );

  const extendBackward = useCallback(() => {
    const { first, last } = axisRef.current;
    axisRef.current = { first: first - EXTEND_MONTHS, last };
    setShift(true);
    setAxis(axisRef.current);
    ensureMonths(
      Array.from(
        { length: EXTEND_MONTHS },
        (_, i) => first - EXTEND_MONTHS + i,
      ),
    );
  }, [ensureMonths]);

  const extendForward = useCallback(() => {
    const { first, last } = axisRef.current;
    axisRef.current = { first, last: last + EXTEND_MONTHS };
    setShift(false);
    setAxis(axisRef.current);
    ensureMonths(Array.from({ length: EXTEND_MONTHS }, (_, i) => last + 1 + i));
  }, [ensureMonths]);

  // The month of the row just under the sticky header.
  const handleScroll = useCallback(() => {
    const handle = vlistRef.current;
    const list = listRef.current;
    if (!handle || !list) return;
    const headerBottom = stickyRef.current?.getBoundingClientRect().bottom ?? 0;
    const offset = headerBottom - list.getBoundingClientRect().top;
    const item = items[handle.findItemIndex(Math.max(0, offset))];
    if (item) onVisibleMonthChange(item.month);
  }, [items, stickyRef, onVisibleMonthChange]);

  return (
    <div className={styles.monthView}>
      <EinScrollTrigger onEnter={extendBackward} rootMargin={EXTEND_MARGIN} />
      <div ref={listRef}>
        <WindowVirtualizer
          ref={vlistRef}
          shift={shift}
          ssrCount={items.length}
          itemSize={WEEK_HEIGHT}
          onScroll={handleScroll}
        >
          {items.map((item) =>
            item.kind === 'heading' ? (
              <div key={item.key} className={styles.monthHeading}>
                <Heading level={2} data-size="sm">
                  {monthLabel(t, item.month)}
                </Heading>
              </div>
            ) : (
              <div
                key={item.key}
                className={cn(styles.weekRow, {
                  [styles.noWeekends]: item.cells.length === 5,
                })}
              >
                {item.cells.map((cell) =>
                  cell.inMonth ? (
                    <DayCell
                      key={cell.date}
                      date={cell.date}
                      isToday={cell.date === today}
                      meetings={byDay.get(cell.date) ?? []}
                      pending={isPending(cell.date)}
                      limit={MONTH_CELL_LIMIT}
                      onShowAll={onShowAll}
                    />
                  ) : (
                    <div
                      key={cell.date}
                      className={styles.dayCell}
                      aria-hidden="true"
                    />
                  ),
                )}
              </div>
            ),
          )}
        </WindowVirtualizer>
      </div>
      <EinScrollTrigger onEnter={extendForward} rootMargin={EXTEND_MARGIN} />
    </div>
  );
}
