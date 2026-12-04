'use client';

import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { dateFormat } from '~/lib/utils/dateFormat';
import styles from './OrganizationHierarchy.module.scss';
import type { OrganizationNode } from './organizationTree';

export default function OrganizationMeta({
  enhet,
}: {
  enhet: OrganizationNode['enhet'];
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();

  return (
    <div className={styles.itemMeta}>
      {enhet.enhetstype !== 'DUMMYENHET' && (
        <span>{t(`search.enhetstype.${enhet.enhetstype}`)}</span>
      )}
      {enhet.skjult && <span>{t('admin.organization.hidden')}</span>}
      {enhet.avsluttetDato && (
        <span>
          {t('admin.organization.avsluttetDato')}{' '}
          {dateFormat(enhet.avsluttetDato, languageCode)}
        </span>
      )}
    </div>
  );
}
