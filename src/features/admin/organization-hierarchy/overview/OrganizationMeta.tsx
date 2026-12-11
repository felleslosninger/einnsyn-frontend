'use client';

import { Tag } from '@digdir/designsystemet-react';
import { CalendarIcon, EyeSlashIcon } from '@navikt/aksel-icons';
import { EinMetaRow } from '~/components/EinMetaRow/EinMetaRow';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { dateFormat } from '~/lib/utils/dateFormat';
import styles from './OrganizationMeta.module.scss';
import type { OrganizationNode } from './organizationTree';

/**
 * A unit's type and status. As tags, only the status shows, for where the type
 * is shown already.
 */
export default function OrganizationMeta({
  enhet,
  asTags = false,
}: {
  enhet: OrganizationNode['enhet'];
  asTags?: boolean;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
  // Dummy units only structure the tree, so they have no type to show
  const type =
    !asTags && enhet.enhetstype !== 'DUMMYENHET'
      ? t(`search.enhetstype.${enhet.enhetstype}`)
      : undefined;

  if (!type && !enhet.skjult && !enhet.avsluttetDato) {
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
    <EinMetaRow className={styles.meta}>
      {type}
      {hidden}
      {ended}
    </EinMetaRow>
  );
}
