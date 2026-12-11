import { Heading, Paragraph } from '@digdir/designsystemet-react';
import type { Enhet } from '@digdir/einnsyn-sdk';
import profileStyles from '~/features/bruker/profile/ProfileForms.module.scss';
import HeaderBreadcrumbs from '~/features/header/HeaderBreadcrumbs';
import { getName } from '~/lib/enhet/enhet';
import { getSettings } from '~/lib/settings/settings.server';
import { getTranslator } from '~/lib/translation/translation.server';
import cn from '~/lib/utils/className';
import { adminHref, organizationEditHref } from '../../adminRoutes';
import type { EditableEnhetstype } from '../organizationFields';
import pageStyles from '../organizationPage.module.scss';
import OrganizationSections from './OrganizationSections';

/** The page for changing a unit, laid out like the profile page. */
export default async function EditOrganization({
  enhet,
  type,
  adminEnhetId,
}: {
  enhet: Enhet;
  type: EditableEnhetstype;
  /** The organisation whose pages these are. */
  adminEnhetId: string;
}) {
  const [t, { language: languageCode }] = await Promise.all([
    getTranslator(),
    getSettings(),
  ]);
  const name = getName(enhet, languageCode);
  // Back to the overview, with the unit that was being changed selected
  const backHref = `${adminHref(adminEnhetId, 'organization-hierarchy')}?selected=${enhet.id}`;

  return (
    <div className={cn('container-wrapper main-content', pageStyles.page)}>
      <div className="container-pre collapsible" />
      <div className="container">
        <div className={profileStyles.profileContent}>
          <HeaderBreadcrumbs
            items={[
              { label: t('admin.organization.labelPlural'), href: backHref },
            ]}
            current={{
              label: name,
              href: organizationEditHref(adminEnhetId, enhet.id),
            }}
          />
          <Heading level={2} className="ds-heading" data-size="md">
            {name}
          </Heading>
          <Paragraph>
            {t(`search.enhetstype.${type}`)}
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
