'use client';

import type { ReactNode } from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import { EinLink } from '~/components/EinLink/EinLink';
import cn from '~/lib/utils/className';
import styles from './SortOptionLink.module.scss';

/** An entry in a sort menu: a link to the view in that order. */
export default function SortOptionLink({
  href,
  current,
  scroll,
  onClick,
  children,
}: {
  href: string;
  // The order the view is in.
  current: boolean;
  scroll?: boolean;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <EinButton
      asChild
      variant="tertiary"
      data-color="neutral"
      className={cn(styles.sortOption, { [styles.active]: current })}
    >
      <EinLink
        href={href}
        scroll={scroll}
        onClick={onClick}
        aria-current={current ? 'true' : undefined}
      >
        <span className={styles.sortOptionInner}>
          <span className={styles.radioIndicator} aria-hidden="true" />
          {children}
        </span>
      </EinLink>
    </EinButton>
  );
}
