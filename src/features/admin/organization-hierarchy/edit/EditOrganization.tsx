import { Heading, Paragraph } from '@digdir/designsystemet-react';
import type { Enhet } from '@digdir/einnsyn-sdk';
import HeaderBreadcrumbs from '~/features/header/HeaderBreadcrumbs';
import { getName } from '~/lib/enhet/enhet';
import { getSettings } from '~/lib/settings/settings.server';
import { getTranslator } from '~/lib/translation/translation.server';
import cn from '~/lib/utils/className';
import {
  organizationEditHref,
  organizationOverviewHref,
} from '../../adminRoutes';
import pageStyles from '../organizationPage.module.scss';
import OrganizationSections from './OrganizationSections';

/** The page for changing a unit, laid out like the profile page. */
export default async function EditOrganization({
  enhet,
  adminEnhetId,
}: {
  enhet: Enhet;
  /** The organisation whose pages these are. */
  adminEnhetId: string;
}) {
  const [t, { language: languageCode }] = await Promise.all([
    getTranslator(),
    getSettings(),
  ]);
  const name = getName(enhet, languageCode);

  return (
    <div className={cn('container-wrapper main-content', pageStyles.page)}>
      <div className="container-pre collapsible" />
      <div className="container">
        <div className={pageStyles.content}>
          <HeaderBreadcrumbs
            items={[
              {
                label: t('admin.organization.labelPlural'),
                // Back to the overview, with this unit selected
                href: organizationOverviewHref(adminEnhetId, enhet.id),
              },
            ]}
            current={{
              label: name,
              href: organizationEditHref(adminEnhetId, enhet.id),
            }}
          />
          <Heading level={1} className="ds-heading" data-size="md">
            {name}
          </Heading>
          <Paragraph>
            {t(`search.enhetstype.${enhet.enhetstype}`)}
            {enhet.orgnummer &&
              ` · ${t('admin.organization.orgnummer')} ${enhet.orgnummer}`}
          </Paragraph>
          <OrganizationSections enhet={enhet} />
        </div>
      </div>
      <div className="container-post" />
    </div>
  );
}
