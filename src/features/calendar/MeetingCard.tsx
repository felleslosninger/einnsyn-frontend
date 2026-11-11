import { EinLink } from '~/components/EinLink/EinLink';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { getName } from '~/lib/enhet/enhet';
import { timeFormat } from '~/lib/utils/dateFormat';
import { generateMoetemappeURL } from '~/lib/utils/urlGenerators';
import styles from './Calendar.module.scss';
import type { CalendarMeeting } from './calendarMeeting';

export default function MeetingCard({
  meeting,
  variant = 'compact',
}: {
  meeting: CalendarMeeting;
  variant?: 'compact' | 'expanded';
}) {
  const languageCode = useLanguageCode();
  const utvalg =
    typeof meeting.utvalgObjekt === 'object' ? meeting.utvalgObjekt : undefined;
  const parent = typeof utvalg?.parent === 'object' ? utvalg.parent : undefined;
  const name = utvalg ? getName(utvalg, languageCode) : meeting.offentligTittel;
  const parentName = parent ? getName(parent, languageCode) : undefined;

  if (variant === 'expanded') {
    return (
      <EinLink
        unstyled
        href={generateMoetemappeURL(meeting, languageCode)}
        className={styles.cardExpanded}
      >
        <span className={styles.cardTime}>
          {meeting.moetedato && timeFormat(meeting.moetedato, languageCode)}
        </span>
        <span className={styles.cardBody}>
          <span className={styles.cardName}>{name}</span>
          {parentName && (
            <span className={styles.cardParent}>{parentName}</span>
          )}
        </span>
      </EinLink>
    );
  }

  return (
    <EinLink
      unstyled
      href={generateMoetemappeURL(meeting, languageCode)}
      className={styles.card}
    >
      <span className={styles.cardName}>{name}</span>
      {parentName && <span className={styles.cardParent}>{parentName}</span>}
    </EinLink>
  );
}
