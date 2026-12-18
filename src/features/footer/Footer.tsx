'use client';

import { ExternalLinkIcon } from '@navikt/aksel-icons';
import { useEffect, useRef } from 'react';
import DigdirIcon from '~/components/DigdirIcon';
import { EinLink } from '~/components/EinLink/EinLink';
import { useNavigation } from '~/components/NavigationProvider/NavigationProvider';
import SettingsMenu from '~/features/header/components/SettingsMenu';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useScrollState } from '~/hooks/useScrollState';
import { useTranslation } from '~/hooks/useTranslation';
import {
  matchExactPath,
  type Route,
  toLocalizedPath,
} from '~/lib/routing/pathname';
import cn from '~/lib/utils/className';

import styles from './Footer.module.scss';

export default function Footer() {
  const t = useTranslation();
  const languageCode = useLanguageCode();
  const { pathname } = useNavigation();
  const footerRef = useRef<HTMLElement>(null);
  // Out of the way while the app scrolls by itself. Reaching the end counts as
  // scrolling up, so results loading in below don't push it out of view.
  const { isScrollingDown, isAtTop } = useScrollState({
    suspendedDirection: 'down',
    upAtBottom: true,
  });
  // Shown until a scroll down, and always at the top
  const revealed = isAtTop || !isScrollingDown;

  // How far it slides to hide. Fractional, or a sliver of border would show.
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const rootStyle = document.documentElement.style;
    const observer = new ResizeObserver(() => {
      rootStyle.setProperty(
        '--ein-footer-height',
        `${footer.getBoundingClientRect().height}px`,
      );
    });
    observer.observe(footer);
    return () => {
      observer.disconnect();
      rootStyle.removeProperty('--ein-footer-height');
    };
  }, []);

  return (
    <footer
      className={cn(styles.footer, { [styles.revealed]: revealed })}
      data-size="sm"
      ref={footerRef}
    >
      <div className="container-wrapper">
        <div className="container">
          <nav aria-label={t('footer.ariaLabel')}>
            <EinLink
              data-color="neutral"
              href={toLocalizedPath(languageCode, '/')}
              className={cn(styles.iconLink, {
                [styles.logoActive]: !!matchExactPath(pathname, '/'),
              })}
            >
              <DigdirIcon aria-hidden="true" className={styles.logoMark} />
              <span>{t('footer.home')}</span>
            </EinLink>
            <FooterLink route="/about">{t('footer.about')}</FooterLink>
            <FooterLink route="/privacy">{t('footer.privacy')}</FooterLink>
            <EinLink
              data-color="neutral"
              target="_blank"
              className={styles.iconLink}
              href="https://uustatus.no/nn/erklaringer/publisert/cb130c88-7d7f-4c55-b3a4-7363518b38cc"
            >
              <span>{t('footer.accessibility')}</span>
              <ExternalLinkIcon aria-hidden="true" />
            </EinLink>
          </nav>
        </div>
        <div className="container-post">
          <SettingsMenu />
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ route, children }: { route: Route; children: string }) {
  const languageCode = useLanguageCode();
  const { pathname } = useNavigation();
  return (
    <EinLink
      data-color="neutral"
      href={toLocalizedPath(languageCode, route)}
      className={cn({ active: !!matchExactPath(pathname, route) })}
    >
      <span className={styles.label} data-label={children}>
        {children}
      </span>
    </EinLink>
  );
}
