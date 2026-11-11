'use client';
import { Heading } from '@digdir/designsystemet-react';
import { useOptimisticPathname } from '~/components/NavigationProvider/NavigationProvider';
import HeaderBar from '~/features/header/HeaderBar';
import { HeaderTab, HeaderTabs } from '~/features/header/HeaderTabs';
import styles from './AboutHeader.module.scss';

const aboutRoutes = [
  { href: '/about', label: 'Om oss' },
  { href: '/about/user-guide', label: 'Brukarrettleiing (FAQ)' },
  { href: '/about/regelverk', label: 'Regelverk' },
] as const;

export default function AboutHeader() {
  const pathname = useOptimisticPathname();

  return (
    <>
      <Heading className={styles.heading} data-size="lg">
        Om eInnsyn
      </Heading>
      <HeaderBar>
        <nav aria-label="Om eInnsyn">
          <HeaderTabs>
            {aboutRoutes.map(({ href, label }) => (
              <HeaderTab key={href} href={href} active={pathname === href}>
                {label}
              </HeaderTab>
            ))}
          </HeaderTabs>
        </nav>
      </HeaderBar>
    </>
  );
}
