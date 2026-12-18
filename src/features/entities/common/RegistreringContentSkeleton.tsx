import { Skeleton } from '@digdir/designsystemet-react';
import { skeletonLength } from '~/lib/utils/skeletonUtils';
import styles from './RegistreringContent.module.scss';

// Mirrors a journalpost's field rows in RegistreringContent, so the
// placeholder has the same shape as the content that replaces it.
const FIELD_ROWS = [
  'correspondence',
  'docDate',
  'recordDate',
  'number',
] as const;

export default function RegistreringContentSkeleton() {
  return (
    <article className={styles.content} aria-busy="true" aria-live="polite">
      <dl className={styles.fields}>
        {FIELD_ROWS.map((row, index) => (
          <div key={row} className={styles.field}>
            <dt>
              <Skeleton
                variant="text"
                width={skeletonLength(index * 2 + 2, 8, 14)}
              />
            </dt>
            <dd>
              <Skeleton
                variant="text"
                width={skeletonLength(index * 2 + 3, 15, 30)}
              />
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
