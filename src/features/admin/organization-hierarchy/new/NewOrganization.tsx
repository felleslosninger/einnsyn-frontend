import { Heading, Paragraph } from '@digdir/designsystemet-react';
import type { Enhet } from '@digdir/einnsyn-sdk';
import profileStyles from '~/features/bruker/profile/ProfileForms.module.scss';
import HeaderBreadcrumbs from '~/features/header/HeaderBreadcrumbs';
import { getName } from '~/lib/enhet/enhet';
import { getSettings } from '~/lib/settings/settings.server';
import { getTranslator } from '~/lib/translation/translation.server';
import { adminHref, organizationNewHref } from '../../adminRoutes';
import NewOrganizationForm from './NewOrganizationForm';

/** The page for adding a sub-unit, laid out like the edit page. */
export default async function NewOrganization({
  parent,
  adminEnhetId,
}: {
  parent: Enhet;
  /** The organisation whose pages these are. */
  adminEnhetId: string;
}) {
  const [t, { language: languageCode }] = await Promise.all([
    getTranslator(),
    getSettings(),
  ]);
  const overviewHref = adminHref(adminEnhetId, 'organization-hierarchy');

  return (
    <div className="container-wrapper main-content">
      <div className="container-pre collapsible" />
      <div className="container">
        <div className={profileStyles.profileContent}>
          <HeaderBreadcrumbs
            items={[
              {
                label: t('admin.organization.labelPlural'),
                href: `${overviewHref}?selected=${parent.id}`,
              },
            ]}
            current={{
              label: t('admin.organization.newSubUnit'),
              href: organizationNewHref(adminEnhetId, parent.id),
            }}
          />
          <Heading level={2} className="ds-heading" data-size="md">
            {t('admin.organization.newSubUnit')}
          </Heading>
          <Paragraph>
            {t(
              'admin.organization.createdUnder',
              getName(parent, languageCode),
            )}
          </Paragraph>
          <NewOrganizationForm
            parentId={parent.id}
            overviewHref={overviewHref}
          />
        </div>
      </div>
      <div className="container-post" />
    </div>
  );
}
