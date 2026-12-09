'use client';

import { Tag } from '@digdir/designsystemet-react';
import { CalendarIcon, EyeSlashIcon } from '@navikt/aksel-icons';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { dateFormat } from '~/lib/utils/dateFormat';
import styles from './OrganizationMeta.module.scss';
import type { OrganizationNode } from './organizationTree';

export default function OrganizationMeta({
  enhet,
  hideType = false,
  asTags = false,
}: {
  enhet: OrganizationNode['enhet'];
  hideType?: boolean;
  /** Each status as a tag of its own, instead of as text in a line. */
  asTags?: boolean;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
  const showType = !hideType && enhet.enhetstype !== 'DUMMYENHET';

  if (!showType && !enhet.skjult && !enhet.avsluttetDato) {
    return null;
  }

  const hidden = enhet.skjult && (
    <span className={styles.withIcon}>
      <EyeSlashIcon aria-hidden="true" focusable="false" />
      {t('admin.organization.hidden')}
    </span>
  );
  const ended = enhet.avsluttetDato && (
    <span className={styles.withIcon}>
      {asTags && <CalendarIcon aria-hidden="true" focusable="false" />}
      {t('admin.organization.avsluttetDato')}{' '}
      {dateFormat(enhet.avsluttetDato, languageCode)}
    </span>
  );

  if (asTags) {
    return (
      <div className={styles.tags}>
        {hidden && (
          <Tag data-color="neutral" data-size="sm">
            {hidden}
          </Tag>
        )}
        {ended && (
          <Tag data-color="neutral" data-size="sm">
            {ended}
          </Tag>
        )}
      </div>
    );
  }

  return (
    <div className={styles.itemMeta}>
      {showType && <span>{t(`search.enhetstype.${enhet.enhetstype}`)}</span>}
      {hidden}
      {ended}
    </div>
  );
}
