'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import cn from '~/lib/utils/className';
import styles from './EntityPageLayout.module.scss';

/**
 * The shared page frame for a single entity — saksmappe, moetemappe, and so on.
 *
 * From `large` up, `kind` and `sidebar` stick beside `children`, which starts
 * level with the sidebar so the kind labels both. Below that, all three stack.
 * Each slot takes a node rather than data, so nothing here knows about any
 * particular entity. `contentAtKind` starts the content level with the kind
 * instead, and `sidebarSide` moves the sidebar to the right of the content.
 * `hideSidebarBelowLarge` leaves the sidebar out where the slots would stack,
 * for pages that show it some other way there.
 */
export default function EntityPageLayout({
  kind,
  sidebar,
  contentAtKind = false,
  sidebarSide = 'left',
  hideSidebarBelowLarge = false,
  children,
}: {
  kind: ReactNode;
  sidebar: ReactNode;
  contentAtKind?: boolean;
  sidebarSide?: 'left' | 'right';
  hideSidebarBelowLarge?: boolean;
  children: ReactNode;
}) {
  const sidebarRef = useRef<HTMLDivElement>(null);

  // The sidebar's sticky offset depends on its own height, which CSS can't read.
  useEffect(() => {
    const element = sidebarRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      element.style.setProperty(
        '--sidebar-height',
        `${element.offsetHeight}px`,
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="container-wrapper">
      <div className="container-pre collapsible" />
      <div className="container">
        <div
          className={cn(styles.body, {
            [styles.sidebarRight]: sidebarSide === 'right',
            [styles.sidebarHidden]: hideSidebarBelowLarge,
          })}
        >
          <div ref={sidebarRef} className={styles.sidebar}>
            <div className={styles.kind}>{kind}</div>
            <div>{sidebar}</div>
          </div>
          <div
            className={cn(styles.content, {
              [styles.contentAtKind]: contentAtKind,
            })}
          >
            {children}
          </div>
        </div>
      </div>
      <div className="container-post" />
    </div>
  );
}
