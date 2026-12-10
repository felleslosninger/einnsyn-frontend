import { Heading, Paragraph } from '@digdir/designsystemet-react';
import type { Enhet } from '@digdir/einnsyn-sdk';
import { ArrowLeftIcon } from '@navikt/aksel-icons';
import { EinLink } from '~/components/EinLink/EinLink';
import { getName } from '~/lib/enhet/enhet';
import { getSettings } from '~/lib/settings/settings.server';
import { getTranslator } from '~/lib/translation/translation.server';
import { adminHref } from '../adminRoutes';
import styles from './EditOrganization.module.scss';
import EditOrganizationForm from './EditOrganizationForm';
import type { EditableEnhetstype } from './organizationFields';

/**
 * The page for changing a unit: a way back, what is being changed, and the
 * form.
 */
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
  // Back to the overview, with the unit that was being changed selected
  const backHref = `${adminHref(adminEnhetId, 'organization-hierarchy')}?selected=${enhet.id}`;

  return (
    <div className="container-wrapper main-content">
      <div className="container-pre collapsible" />
      <div className="container">
        <div className={styles.header}>
          <EinLink href={backHref} className={styles.back}>
            <ArrowLeftIcon aria-hidden="true" focusable="false" />
            {t('admin.organization.labelPlural')}
          </EinLink>
          <Heading level={1} data-size="md">
            {t('admin.organization.editTitle')}
          </Heading>
          <Paragraph>{getName(enhet, languageCode)}</Paragraph>
        </div>
        <EditOrganizationForm enhet={enhet} type={type} backHref={backHref} />
      </div>
      <div className="container-post" />
    </div>
  );
}
