import { Heading } from '@digdir/designsystemet-react';
import type { Enhet } from '@digdir/einnsyn-sdk';
import HeaderBreadcrumbs from '~/features/header/HeaderBreadcrumbs';
import { getName } from '~/lib/enhet/enhet';
import { getSettings } from '~/lib/settings/settings.server';
import { getTranslator } from '~/lib/translation/translation.server';
import cn from '~/lib/utils/className';
import {
  organizationNewHref,
  organizationOverviewHref,
} from '../../adminRoutes';
import pageStyles from '../organizationPage.module.scss';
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

  return (
    <div className={cn('container-wrapper main-content', pageStyles.page)}>
      <div className="container-pre collapsible" />
      <div className="container">
        <div className={pageStyles.content}>
          <HeaderBreadcrumbs
            items={[
              {
                label: t('admin.organization.labelPlural'),
                href: organizationOverviewHref(adminEnhetId),
              },
              {
                label: getName(parent, languageCode),
                href: organizationOverviewHref(adminEnhetId, parent.id),
              },
            ]}
            current={{
              label: t('admin.organization.newSubUnit'),
              href: organizationNewHref(adminEnhetId, parent.id),
            }}
          />
          <Heading level={1} className="ds-heading" data-size="md">
            {t('admin.organization.newSubUnit')}
          </Heading>
          <NewOrganizationForm
            parentId={parent.id}
            adminEnhetId={adminEnhetId}
          />
        </div>
      </div>
      <div className="container-post" />
    </div>
  );
}
