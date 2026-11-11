'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useNavigation } from '~/components/NavigationProvider/NavigationProvider';
import { useTranslation } from '~/hooks/useTranslation';
import cn from '~/lib/utils/className';
import { getNorwegianDate } from '~/lib/utils/dateFormat';
import { capitalize } from '~/lib/utils/stringutils';
import styles from './Calendar.module.scss';
import CalendarHeader from './CalendarHeader';
import {
  fetchMeetingsAction,
  fetchNextMeetingsAction,
} from './calendar.actions';
import {
  addDays,
  type CalendarView,
  DATE_KEY,
  getDate,
  today as getToday,
  getView,
  getWeekends,
  groupByDay,
  monthOf,
  monthRange,
  monthStart,
  rangeKey,
  VIEW_KEY,
  WEEKENDS_KEY,
  weekDays,
  weekdayOf,
} from './calendarHelpers';
import type { MeetingPage } from './calendarMeeting';
import DayDialog from './DayDialog';
import DaysView from './DaysView';
import MonthView from './MonthView';

// The meetings the page loaded or this component fetched, by the range each
// was asked for. A range with a `next` has more pages still on their way.
export type Chunks = Record<string, MeetingPage>;

export default function CalendarContainer({
  enhet,
  initialChunks,
}: {
  enhet: string[];
  initialChunks: Chunks;
}) {
  const t = useTranslation();
  const { optimisticPathname, optimisticSearchParams, replace } =
    useNavigation();

  const view = getView(optimisticSearchParams);
  const selectedDate = getDate(optimisticSearchParams);
  const weekends = getWeekends(optimisticSearchParams);
  const today = getToday();

  const setParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(optimisticSearchParams);
      for (const [key, value] of Object.entries(updates)) {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      }
      replace(`${optimisticPathname}?${params}`, { scroll: false });
    },
    [optimisticPathname, optimisticSearchParams, replace],
  );

  // Merge, not replace: the page only ever loads the range the URL names, and
  // what was scrolled through since stays. A range this component has already
  // taken further than the page's first page is kept as it is.
  const [chunks, setChunks] = useState(initialChunks);
  useEffect(() => {
    setChunks((current) => ({ ...initialChunks, ...current }));
  }, [initialChunks]);
  const chunksRef = useRef(chunks);
  chunksRef.current = chunks;

  // Every range holds only its first page when it arrives. The rest follow one
  // page at a time, each shown as it lands.
  const continuingRef = useRef(new Set<string>());
  useEffect(() => {
    for (const [key, chunk] of Object.entries(chunks)) {
      if (!chunk.next || continuingRef.current.has(key)) continue;
      continuingRef.current.add(key);
      (async () => {
        let cursor: string | undefined = chunk.next;
        try {
          while (cursor) {
            const page = await fetchNextMeetingsAction(cursor);
            if (!page) break;
            cursor = page.next;
            setChunks((current) => ({
              ...current,
              [key]: {
                ...current[key],
                items: [...current[key].items, ...page.items],
                next: cursor,
              },
            }));
          }
        } catch {
          // The range keeps its cursor, and the next change to the chunks
          // tries again from it.
        } finally {
          continuingRef.current.delete(key);
        }
      })();
    }
  }, [chunks]);

  const requestedRef = useRef(new Set<string>());
  const ensureMonths = useCallback(
    (months: number[]) => {
      for (const month of months) {
        const range = monthRange(month);
        const key = rangeKey(range);
        if (key in chunksRef.current || requestedRef.current.has(key)) continue;
        requestedRef.current.add(key);
        fetchMeetingsAction(enhet, range.from, range.to).then(
          (meetings) =>
            setChunks((current) => ({ ...current, [key]: meetings })),
          // Left unrequested, so the month's next edge crossing tries again.
          () => requestedRef.current.delete(key),
        );
      }
    },
    [enhet],
  );

  const byDay = useMemo(
    () => groupByDay(Object.values(chunks).flatMap((chunk) => chunk.items)),
    [chunks],
  );
  // Meetings arrive in date order, so a range with pages to come is final up to
  // the day of the last meeting loaded: that day and the ones after it may still
  // gain meetings.
  const settledRanges = useMemo(
    () =>
      Object.entries(chunks).map(([key, chunk]) => {
        const [from, to] = key.split(':');
        const last = chunk.items.at(-1)?.moetedato;
        const pendingFrom = chunk.next
          ? last
            ? getNorwegianDate(last)
            : from
          : undefined;
        return { from, to, pendingFrom };
      }),
    [chunks],
  );
  const isPending = useCallback(
    (date: string) =>
      !settledRanges.some(
        ({ from, to, pendingFrom }) =>
          date >= from &&
          date <= to &&
          (pendingFrom === undefined || date < pendingFrom),
      ),
    [settledRanges],
  );

  // The month view is positioned by remounting it at a new anchor: a jump lands
  // on its first paint instead of scrolling there afterwards. The nonce is what
  // lets "today" jump again to a date the URL already holds.
  const [anchor, setAnchor] = useState({ date: selectedDate, nonce: 0 });
  const [visibleMonth, setVisibleMonth] = useState(monthOf(selectedDate));
  const goTo = useCallback(
    (date: string, updates: Record<string, string> = {}) => {
      setAnchor((current) => ({ date, nonce: current.nonce + 1 }));
      setVisibleMonth(monthOf(date));
      setParams({ [DATE_KEY]: date, ...updates });
    },
    [setParams],
  );

  // The list is new, so the page's old scroll position means nothing in it: the
  // month it opens on is at the top. The month view then adds the months above,
  // keeping what is in view still.
  useLayoutEffect(() => {
    if (anchor.nonce > 0) window.scrollTo(0, 0);
  }, [anchor.nonce]);

  // A date that arrives from the URL (back/forward), not from `goTo`.
  const previousDateRef = useRef(selectedDate);
  useEffect(() => {
    if (previousDateRef.current === selectedDate) return;
    previousDateRef.current = selectedDate;
    setAnchor((current) =>
      current.date === selectedDate
        ? current
        : { date: selectedDate, nonce: current.nonce + 1 },
    );
    setVisibleMonth(monthOf(selectedDate));
  }, [selectedDate]);

  // The date to keep when something other than the date changes: the month in
  // view, which is not always the one first opened.
  const dateInView =
    view === 'month' && visibleMonth !== monthOf(selectedDate)
      ? monthStart(visibleMonth)
      : selectedDate;

  const step = (direction: -1 | 1) => {
    if (view === 'month') {
      goTo(monthStart(visibleMonth + direction));
    } else {
      goTo(addDays(selectedDate, direction * (view === 'week' ? 7 : 1)));
    }
  };

  const selectView = (next: CalendarView) => {
    goTo(dateInView, { [VIEW_KEY]: next });
  };

  const [dialogDate, setDialogDate] = useState<string>();

  const stickyRef = useRef<HTMLDivElement>(null);

  const days =
    view === 'day' ? [selectedDate] : weekDays(selectedDate, weekends);
  const weekdays =
    view === 'day'
      ? [weekdayOf(selectedDate)]
      : Array.from({ length: weekends ? 7 : 5 }, (_, i) => i + 1);

  return (
    <div className={cn('container-wrapper main-content', styles.calendar)}>
      <div className="container-pre collapsible" />
      <div className={cn('container', styles.content)}>
        <div ref={stickyRef} className={styles.sticky}>
          <CalendarHeader
            view={view}
            selectedDate={selectedDate}
            visibleMonth={visibleMonth}
            weekends={weekends}
            onToday={() => goTo(today)}
            onStep={step}
            onSelectDate={(date) => goTo(date)}
            onSelectView={selectView}
            onToggleWeekends={() =>
              setParams({ [WEEKENDS_KEY]: String(!weekends) })
            }
          />
          <div
            className={cn(styles.weekdays, {
              [styles.singleColumn]: view === 'day',
              [styles.noWeekends]: view !== 'day' && !weekends,
            })}
          >
            {weekdays.map((weekday) => (
              <div key={weekday} className={styles.weekdayCell}>
                {capitalize(t(`date.weekdays.${weekday}`))}
              </div>
            ))}
          </div>
        </div>

        {view === 'month' ? (
          <MonthView
            key={anchor.nonce}
            startMonth={monthOf(anchor.date)}
            weekends={weekends}
            today={today}
            byDay={byDay}
            stickyRef={stickyRef}
            isPending={isPending}
            ensureMonths={ensureMonths}
            onVisibleMonthChange={setVisibleMonth}
            onShowAll={setDialogDate}
          />
        ) : (
          <DaysView
            days={days}
            today={today}
            byDay={byDay}
            isPending={isPending}
            onShowAll={setDialogDate}
          />
        )}
      </div>
      <div className="container-post collapsible" />

      {dialogDate && (
        <DayDialog
          date={dialogDate}
          meetings={byDay.get(dialogDate) ?? []}
          onClose={() => setDialogDate(undefined)}
        />
      )}
    </div>
  );
}
