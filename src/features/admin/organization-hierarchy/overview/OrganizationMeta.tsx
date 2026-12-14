'use client';

import { Tag } from '@digdir/designsystemet-react';
import { CalendarIcon, EyeSlashIcon } from '@navikt/aksel-icons';
import { EinMetaRow } from '~/components/EinMetaRow/EinMetaRow';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { dateFormat } from '~/lib/utils/dateFormat';
import styles from './OrganizationMeta.module.scss';
import type { OrganizationNode } from './organizationTree';

type Enhet = OrganizationNode['enhet'];

/** A unit's type and status, on one line. */
export default function OrganizationMeta({ enhet }: { enhet: Enhet }) {
  const t = useTranslation();
  // Dummy units only structure the tree, so they have no type to show
  const type =
    enhet.enhetstype !== 'DUMMYENHET'
      ? t(`search.enhetstype.${enhet.enhetstype}`)
      : undefined;

  if (!type && !enhet.skjult && !enhet.avsluttetDato) {
    return null;
  }

  return (
    <EinMetaRow className={styles.meta}>
      {type}
      {enhet.skjult && <Hidden />}
      {enhet.avsluttetDato && <Ended date={enhet.avsluttetDato} />}
    </EinMetaRow>
  );
}

/** A unit's status as tags, for where its type is shown already. */
export function OrganizationStatusTags({ enhet }: { enhet: Enhet }) {
  if (!enhet.skjult && !enhet.avsluttetDato) {
    return null;
  }

  return (
    <div className={styles.tags}>
      {enhet.skjult && (
        <Tag data-color="neutral" data-size="sm">
          <Hidden />
        </Tag>
      )}
      {enhet.avsluttetDato && (
        <Tag data-color="neutral" data-size="sm">
          <Ended date={enhet.avsluttetDato} withIcon />
        </Tag>
      )}
    </div>
  );
}

function Hidden() {
  const t = useTranslation();

  return (
    <span className={styles.withIcon}>
      <EyeSlashIcon aria-hidden="true" focusable="false" />
      {t('admin.organization.hidden')}
    </span>
  );
}

function Ended({
  date,
  withIcon = false,
}: {
  date: string;
  withIcon?: boolean;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();

  return (
    <span className={styles.withIcon}>
      {withIcon && <CalendarIcon aria-hidden="true" focusable="false" />}
      {t('admin.organization.avsluttetDato')} {dateFormat(date, languageCode)}
    </span>
  );
}
