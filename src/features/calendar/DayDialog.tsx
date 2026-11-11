import { Dialog, Heading } from '@digdir/designsystemet-react';
import { useTranslation } from '~/hooks/useTranslation';
import { capitalize } from '~/lib/utils/stringutils';
import styles from './Calendar.module.scss';
import {
  dayOfMonth,
  monthNumberAndYear,
  monthOf,
  weekdayOf,
} from './calendarHelpers';
import type { CalendarMeeting } from './calendarMeeting';
import MeetingCard from './MeetingCard';

/** Every meeting of a day, for when its cell has room for only some. */
export default function DayDialog({
  date,
  meetings,
  onClose,
}: {
  date: string;
  meetings: CalendarMeeting[];
  onClose: () => void;
}) {
  const t = useTranslation();
  const { month } = monthNumberAndYear(monthOf(date));

  return (
    <Dialog
      open
      closedby="any"
      closeButton={t('site.closeModal')}
      onClose={onClose}
      className={styles.dialog}
    >
      <Dialog.Block>
        <Heading level={2} data-size="xs">
          {capitalize(
            t(
              'date.weekdayDate',
              t(`date.weekdays.${weekdayOf(date)}`),
              String(dayOfMonth(date)),
              t(`date.months.${month}`),
            ),
          )}
        </Heading>
      </Dialog.Block>
      <Dialog.Block className={styles.dialogBody}>
        {meetings.map((meeting) => (
          <MeetingCard key={meeting.id} meeting={meeting} variant="expanded" />
        ))}
      </Dialog.Block>
    </Dialog>
  );
}
