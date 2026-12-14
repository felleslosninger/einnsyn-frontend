import { Fragment, type ReactNode } from 'react';
import cn from '~/lib/utils/className';
import styles from './EntityHeader.module.scss';

/** One `label: value` pair in an entity's metadata. */
export type EntityMetaItem = {
  label: string;
  value: ReactNode;
};

/**
 * An entity's title and its metadata. Purely presentational: the calling
 * entity component decides which fields to show, in what order, and does its own
 * translating and date formatting.
 */
export default function EntityHeader({
  title,
  headingLevel = 1,
  status,
  meta = [],
}: {
  title: ReactNode;
  /** 2 where the page has a heading of its own above. */
  headingLevel?: 1 | 2;
  /** Shown between the title and the metadata. */
  status?: ReactNode;
  meta?: readonly EntityMetaItem[];
}) {
  const Title = headingLevel === 1 ? 'h1' : 'h2';

  return (
    <header className={styles.entityHeader}>
      <Title className={cn('ds-heading', styles.title)} data-size="sm">
        {title}
      </Title>

      {status}

      {meta.length > 0 && (
        <dl className={styles.meta}>
          {meta.map(({ label, value }) => (
            <Fragment key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </Fragment>
          ))}
        </dl>
      )}
    </header>
  );
}
