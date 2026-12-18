'use client';

import { CogIcon, MonitorIcon, MoonIcon, SunIcon } from '@navikt/aksel-icons';
import { cloneElement, type Ref, useRef, useState } from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import EinPopup from '~/components/EinPopup/EinPopup';
import { useSessionData } from '~/components/SessionDataProvider/SessionDataProvider';
import { useTranslation } from '~/hooks/useTranslation';
import type { Settings } from '~/lib/settings/settings';
import cn from '~/lib/utils/className';
import styles from './SettingsMenu.module.scss';

export default function SettingsButton() {
  const { settings } = useSessionData();

  return (
    <Dropdown button={<SettingsMenuButton />}>
      <SettingsMenuContent settings={settings} />
    </Dropdown>
  );
}

type DropdownButtonProps = {
  onClick?: () => void;
  ref?: Ref<HTMLButtonElement>;
};

type DropdownContentProps = {
  settings: Settings;
};

export function SettingsMenuButton({ onClick, ref }: DropdownButtonProps) {
  const t = useTranslation();

  return (
    <EinButton
      ref={ref}
      onClick={onClick}
      variant="tertiary"
      data-color="neutral"
      aria-label={t('site.settings')}
      className={cn(styles.settingsDropdownButton, 'header-button')}
    >
      <CogIcon fontSize="1.5rem" aria-hidden="true" />
    </EinButton>
  );
}

export function SettingsMenuContent({ settings }: DropdownContentProps) {
  const t = useTranslation();
  const { updateSettings } = useSessionData();

  return (
    <div
      className={cn(styles.settingsDropdownContent, 'header-dropdown-content')}
    >
      <div className="header-dropdown-content-section">
        <strong>{t('site.settings')}</strong>
      </div>
      <div className="header-dropdown-content-section">
        <div className={styles.languageContainer}>
          <form action={() => updateSettings({ language: 'nb' })}>
            <EinButton
              type="submit"
              variant="secondary"
              fullWidth
              data-language-selector="nb"
            >
              Bokmål
            </EinButton>
          </form>
          <form action={() => updateSettings({ language: 'nn' })}>
            <EinButton
              type="submit"
              variant="secondary"
              fullWidth
              data-language-selector="nn"
            >
              Nynorsk
            </EinButton>
          </form>
          <form action={() => updateSettings({ language: 'en' })}>
            <EinButton
              type="submit"
              variant="secondary"
              fullWidth
              data-language-selector="en"
            >
              English
            </EinButton>
          </form>
          <form action={() => updateSettings({ language: 'se' })}>
            <EinButton
              type="submit"
              variant="secondary"
              fullWidth
              data-language-selector="se"
            >
              Sámegiella
            </EinButton>
          </form>
        </div>
      </div>

      <div className="header-dropdown-content-section">
        <div className={styles.colorSchemeContainer}>
          <form action={() => updateSettings({ colorScheme: 'light' })}>
            <EinButton
              type="submit"
              variant="secondary"
              data-color-scheme-selector="light"
              aria-label={t('site.colorSchemeLight')}
            >
              <SunIcon fontSize="1.5rem" aria-hidden="true" />
            </EinButton>
          </form>
          <form action={() => updateSettings({ colorScheme: 'dark' })}>
            <EinButton
              type="submit"
              variant="secondary"
              data-color-scheme-selector="dark"
              aria-label={t('site.colorSchemeDark')}
            >
              <MoonIcon fontSize="1.5rem" aria-hidden="true" />
            </EinButton>
          </form>
          <form action={() => updateSettings({ colorScheme: 'auto' })}>
            <EinButton
              type="submit"
              variant="secondary"
              data-color-scheme-selector="auto"
              aria-label={t('site.colorSchemeSystem')}
            >
              <MonitorIcon fontSize="1.5rem" aria-hidden="true" />
            </EinButton>
          </form>
        </div>
      </div>
    </div>
  );
}

export function Dropdown({
  button,
  children,
}: {
  button: React.ReactElement<DropdownButtonProps>;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const toggleDropdown = () => setOpen(!open);

  const buttonWithClickHandler = cloneElement(button, {
    ref: buttonRef,
    onClick: toggleDropdown,
  });

  return (
    <div className="header-dropdown">
      {buttonWithClickHandler}
      <EinPopup
        anchorRef={buttonRef}
        open={open}
        setOpen={setOpen}
        preferredPosition={['aboveRight', 'belowRight']}
      >
        {children}
      </EinPopup>
    </div>
  );
}
