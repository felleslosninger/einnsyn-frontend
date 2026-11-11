'use client';

import { BarChartIcon, CalendarIcon } from '@navikt/aksel-icons';
import { EinLink } from '~/components/EinLink/EinLink';
import { EntityDot } from '~/components/EntityDot/EntityDot';
import {
  useOptimisticPathname,
  useOptimisticSearchParams,
} from '~/components/NavigationProvider/NavigationProvider';
import { useSearchField } from '~/components/SearchField/SearchFieldProvider';
import { HeaderTab, HeaderTabs } from '~/features/header/HeaderTabs';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useSearchHref } from '~/hooks/useSearchHref';
import { useTranslation } from '~/hooks/useTranslation';
import {
  getPathEnhet,
  matchPath,
  toLocalizedPath,
} from '~/lib/routing/pathname';
import {
  buildQueryString,
  getEnhetSelection,
  type SearchableEntity,
} from '~/lib/routing/searchParams';
import styles from './SearchTabs.module.scss';

const ENTITY_TABS: { entity: SearchableEntity; labelKey: string }[] = [
  { entity: 'Saksmappe', labelKey: 'saksmappe.labelPlural' },
  { entity: 'Journalpost', labelKey: 'journalpost.labelPlural' },
  { entity: 'Moetemappe', labelKey: 'moetemappe.labelPlural' },
  { entity: 'Moetesak', labelKey: 'moetesak.labelPlural' },
];

export default function SearchTabs() {
  const searchParams = useOptimisticSearchParams();
  const searchHref = useSearchHref();
  const { searchTarget } = useSearchField();
  const languageCode = useLanguageCode();
  const t = useTranslation();
  const isCalendar = !!matchPath(useOptimisticPathname(), '/calendar');
  const activeEntity = searchParams?.get('entity') || undefined;
  // The calendar shows the meetings of the enhet the search is scoped to.
  const calendarHref = `${toLocalizedPath(languageCode, '/calendar')}${buildQueryString(
    {
      searchParams: undefined,
      updates: {
        enhet: getEnhetSelection(
          getPathEnhet(searchTarget.pathname),
          searchTarget.searchParams,
        ),
      },
    },
  )}`;

  return (
    <div className={styles.row}>
      <HeaderTabs>
        {/* The "all" tab is the absence of an `entity` param. */}
        <HeaderTab
          href={searchHref({ entity: undefined })}
          active={!isCalendar && activeEntity === undefined}
        >
          {t('common.all')}
        </HeaderTab>
        {ENTITY_TABS.map(({ entity, labelKey }) => (
          <HeaderTab
            key={entity}
            href={searchHref({ entity })}
            active={!isCalendar && activeEntity === entity}
            dot={<EntityDot entity={entity} />}
          >
            {t(labelKey)}
          </HeaderTab>
        ))}
      </HeaderTabs>
      <span className={styles.divider} aria-hidden="true" />
      <HeaderAction
        href={calendarHref}
        label={t('calendar.label')}
        active={isCalendar}
        icon={<CalendarIcon aria-hidden="true" />}
      />
      {/* Temporary: there is no statistics page yet. */}
      <HeaderAction
        href="/statistics"
        label="Statistikk"
        active={false}
        icon={<BarChartIcon aria-hidden="true" />}
      />
    </div>
  );
}

// A link that sits beside the tabs without being one of them: an icon, named by
// its label for assistive tech and as a tooltip.
function HeaderAction({
  href,
  label,
  active,
  icon,
}: {
  href: string;
  label: string;
  active: boolean;
  icon: React.ReactNode;
}) {
  return (
    <EinLink
      unstyled
      href={href}
      className={styles.action}
      aria-label={label}
      title={label}
      aria-current={active ? 'page' : undefined}
    >
      <span className={styles.pill}>{icon}</span>
    </EinLink>
  );
}
