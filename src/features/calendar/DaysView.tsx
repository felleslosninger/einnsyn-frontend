import cn from '~/lib/utils/className';
import styles from './Calendar.module.scss';
import type { CalendarMeeting } from './calendarMeeting';
import DayCell from './DayCell';

/** The week view's row of days, or the day view's one. */
export default function DaysView({
  days,
  today,
  byDay,
  isPending,
  onShowAll,
}: {
  days: string[];
  today: string;
  byDay: Map<string, CalendarMeeting[]>;
  isPending: (date: string) => boolean;
  onShowAll: (date: string) => void;
}) {
  return (
    <div
      className={cn(styles.weekRow, styles.standalone, {
        [styles.singleColumn]: days.length === 1,
        [styles.noWeekends]: days.length === 5,
      })}
    >
      {days.map((date) => (
        <DayCell
          key={date}
          date={date}
          isToday={date === today}
          meetings={byDay.get(date) ?? []}
          pending={isPending(date)}
          onShowAll={onShowAll}
        />
      ))}
    </div>
  );
}
