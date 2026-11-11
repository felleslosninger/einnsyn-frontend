import type { getTranslateFunction } from '~/lib/translation/translation';
import { getNorwegianDate } from '~/lib/utils/dateFormat';
import { capitalize } from '~/lib/utils/stringutils';
import type { CalendarMeeting } from './calendarMeeting';

type Translate = ReturnType<typeof getTranslateFunction>;

export const VIEW_KEY = 'view';
export const DATE_KEY = 'date';
export const WEEKENDS_KEY = 'weekends';

export const CALENDAR_VIEWS = ['month', 'week', 'day'] as const;
export type CalendarView = (typeof CALENDAR_VIEWS)[number];

export type DateRange = { from: string; to: string };

// A day is a `YYYY-MM-DD` string, the way the API and the URL spell it. The
// arithmetic below goes through UTC, so no time zone can move a day.
const DAY_MS = 24 * 60 * 60 * 1000;

const parseDate = (date: string): Date => {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

const formatDate = (date: Date): string => date.toISOString().slice(0, 10);

export const isValidDate = (
  value: string | null | undefined,
): value is string =>
  !!value &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  formatDate(parseDate(value)) === value;

export const today = (): string => getNorwegianDate(Date.now());

export const addDays = (date: string, days: number): string =>
  formatDate(new Date(parseDate(date).getTime() + days * DAY_MS));

/** Monday is 1, Sunday 7, as in `date.weekdays`. */
export const weekdayOf = (date: string): number =>
  parseDate(date).getUTCDay() || 7;

export const startOfWeek = (date: string): string =>
  addDays(date, 1 - weekdayOf(date));

export const dayOfMonth = (date: string): number =>
  parseDate(date).getUTCDate();

/** ISO 8601: a week belongs to the year that holds its Thursday. */
export const isoWeekOf = (date: string): number => {
  const thursday = parseDate(addDays(date, 4 - weekdayOf(date)));
  const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  return Math.ceil(((thursday.getTime() - yearStart) / DAY_MS + 1) / 7);
};

// A month by its count since year 0, so the months form a line to step along.
export const monthOf = (date: string): number => {
  const parsed = parseDate(date);
  return parsed.getUTCFullYear() * 12 + parsed.getUTCMonth();
};

export const monthStart = (month: number): string =>
  formatDate(new Date(Date.UTC(Math.floor(month / 12), month % 12, 1)));

export const monthEnd = (month: number): string =>
  addDays(monthStart(month + 1), -1);

/** The 1-based month and the year, for `date.months`. */
export const monthNumberAndYear = (month: number) => ({
  month: (month % 12) + 1,
  year: Math.floor(month / 12),
});

/** "november 2026" */
export function monthLabel(t: Translate, month: number): string {
  const { month: number, year } = monthNumberAndYear(month);
  return capitalize(
    t('date.monthYear', t(`date.months.${number}`), String(year)),
  );
}

export const monthRange = (month: number): DateRange => ({
  from: monthStart(month),
  to: monthEnd(month),
});

export const rangeKey = ({ from, to }: DateRange): string => `${from}:${to}`;

export function getView(params: URLSearchParams): CalendarView {
  const view = params.get(VIEW_KEY);
  return CALENDAR_VIEWS.find((v) => v === view) ?? 'month';
}

export function getDate(params: URLSearchParams): string {
  const date = params.get(DATE_KEY);
  return isValidDate(date) ? date : today();
}

export const getWeekends = (params: URLSearchParams): boolean =>
  params.get(WEEKENDS_KEY) === 'true';

/**
 * What the page loads for the month view: the month in view. The ones after it
 * are fetched by the browser, so the first response stays small.
 */
export const INITIAL_MONTHS = 1;

/** What the page loads for the first paint of a view. */
export function getInitialRanges(
  view: CalendarView,
  date: string,
): DateRange[] {
  switch (view) {
    case 'month': {
      const month = monthOf(date);
      return Array.from({ length: INITIAL_MONTHS }, (_, i) =>
        monthRange(month + i),
      );
    }
    case 'week': {
      const from = startOfWeek(date);
      return [{ from, to: addDays(from, 6) }];
    }
    case 'day':
      return [{ from: date, to: date }];
  }
}

export type DayCell = { date: string; inMonth: boolean };

/**
 * The rows of a month, Monday first. A day outside the month stays in its row,
 * blank, so the month's first and last weeks line up with the weekdays.
 */
export function monthWeeks(month: number, weekends: boolean): DayCell[][] {
  const first = monthStart(month);
  const last = monthEnd(month);
  const columns = weekends ? 7 : 5;
  const weeks: DayCell[][] = [];
  for (
    let start = startOfWeek(first);
    start <= last;
    start = addDays(start, 7)
  ) {
    const cells = Array.from({ length: columns }, (_, i) => {
      const date = addDays(start, i);
      return { date, inMonth: date >= first && date <= last };
    });
    // A weekend-only stretch of the month leaves a row with nothing in it.
    if (cells.some((cell) => cell.inMonth)) {
      weeks.push(cells);
    }
  }
  return weeks;
}

/** The days of the week the date is in. */
export function weekDays(date: string, weekends: boolean): string[] {
  const start = startOfWeek(date);
  return Array.from({ length: weekends ? 7 : 5 }, (_, i) => addDays(start, i));
}

/** The meetings by the Norwegian day they are held, earliest first. */
export function groupByDay(
  meetings: CalendarMeeting[],
): Map<string, CalendarMeeting[]> {
  const unique = new Map(meetings.map((meeting) => [meeting.id, meeting]));
  const byDay = new Map<string, CalendarMeeting[]>();
  for (const meeting of [...unique.values()].sort(
    (a, b) => Date.parse(a.moetedato ?? '') - Date.parse(b.moetedato ?? ''),
  )) {
    if (!meeting.moetedato) continue;
    const day = getNorwegianDate(meeting.moetedato);
    byDay.set(day, [...(byDay.get(day) ?? []), meeting]);
  }
  return byDay;
}
