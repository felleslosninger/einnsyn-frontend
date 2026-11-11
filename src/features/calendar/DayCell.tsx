import { Badge, Skeleton } from '@digdir/designsystemet-react';
import { EinButton } from '~/components/EinButton/EinButton';
import { useTranslation } from '~/hooks/useTranslation';
import cn from '~/lib/utils/className';
import styles from './Calendar.module.scss';
import { dayOfMonth } from './calendarHelpers';
import type { CalendarMeeting } from './calendarMeeting';
import MeetingCard from './MeetingCard';

// What a day shows in the month view before the rest are left to its dialog.
export const MONTH_CELL_LIMIT = 3;

export default function DayCell({
  date,
  isToday,
  meetings,
  pending,
  limit,
  onShowAll,
}: {
  date: string;
  isToday: boolean;
  meetings: CalendarMeeting[];
  // More meetings may still arrive for the day.
  pending: boolean;
  limit?: number;
  onShowAll: (date: string) => void;
}) {
  const t = useTranslation();
  const shown = limit === undefined ? meetings : meetings.slice(0, limit);
  const extra = meetings.length - shown.length;

  return (
    <div className={cn(styles.dayCell, { [styles.today]: isToday })}>
      <div className={styles.dateRow}>
        {isToday ? (
          <Badge className={styles.dateText} count={dayOfMonth(date)} />
        ) : (
          <span className={styles.dateText}>{dayOfMonth(date)}</span>
        )}
      </div>
      <div className={styles.meetingList}>
        {shown.map((meeting) => (
          <MeetingCard key={meeting.id} meeting={meeting} />
        ))}
        {extra > 0 && (
          <EinButton
            className={styles.moreMeetings}
            variant="secondary"
            data-color="neutral"
            data-size="sm"
            fullWidth
            aria-label={t('calendar.moreMeetings', String(extra))}
            onClick={() => onShowAll(date)}
          >
            +{extra}
          </EinButton>
        )}
        {pending && extra === 0 && (
          <>
            <Skeleton variant="rectangle" height="65px" width="100%" />
            {shown.length === 0 && (
              <Skeleton variant="rectangle" height="65px" width="100%" />
            )}
          </>
        )}
      </div>
    </div>
  );
}
