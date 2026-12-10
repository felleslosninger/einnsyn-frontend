'use client';

import {
  Buildings3Icon,
  EyeIcon,
  EyeSlashIcon,
  PencilIcon,
  PlusCircleIcon,
  TrashIcon,
} from '@navikt/aksel-icons';
import { useParams } from 'next/navigation';
import { EinButton } from '~/components/EinButton/EinButton';
import { EinLink } from '~/components/EinLink/EinLink';
import EntityHeader from '~/features/entities/common/EntityHeader';
import kindStyles from '~/features/entities/common/EntityKind.module.scss';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { getName } from '~/lib/enhet/enhet';
import cn from '~/lib/utils/className';
import { organizationEditHref, organizationNewHref } from '../../adminRoutes';
import { type EditableEnhetstype, TYPE_FIELDS } from '../organizationFields';
import OrganizationMeta from './OrganizationMeta';
import styles from './OrganizationSidebar.module.scss';
import type { OrganizationNode } from './organizationTree';

type Enhet = OrganizationNode['enhet'];

/** The unit's type, as the label above the sidebar. */
export function OrganizationKind({ enhet }: { enhet: Enhet }) {
  const t = useTranslation();

  return (
    <div className={cn(kindStyles.kind, styles.kind)}>
      <span className={kindStyles.kindIcon} aria-hidden="true">
        <Buildings3Icon />
      </span>
      <span className={kindStyles.kindLabel}>
        {enhet.enhetstype === 'DUMMYENHET'
          ? t('admin.organization.label')
          : t(`search.enhetstype.${enhet.enhetstype}`)}
      </span>
    </div>
  );
}

/** The unit's details and what can be done with it. */
export function OrganizationSidebar({ enhet }: { enhet: Enhet }) {
  const languageCode = useLanguageCode();
  const fields = useOrganizationFields(enhet);
  // Dummy units only structure the tree
  const editable = enhet.enhetstype !== 'DUMMYENHET';

  return (
    <div className={styles.sidebar}>
      <EntityHeader
        title={getName(enhet, languageCode)}
        status={<OrganizationMeta enhet={enhet} asTags />}
        meta={editable ? fields : []}
      />
      {editable && <OrganizationActions enhet={enhet} />}
    </div>
  );
}

/** The contact and identification fields that have something to show. */
function useOrganizationFields(enhet: Enhet) {
  const t = useTranslation();
  const typeFields = TYPE_FIELDS[enhet.enhetstype as EditableEnhetstype];
  const missing = t('admin.organization.notRegistered');

  // Fields the type calls for are listed even when empty, so that gaps show
  const fields: [label: string, value: string | undefined][] = [
    [
      t('admin.organization.innsynskravEpostShort'),
      enhet.innsynskravEpost ||
        (typeFields?.innsynskravEpost ? missing : undefined),
    ],
    [t('common.email'), enhet.kontaktpunktEpost],
    [t('common.phone'), enhet.kontaktpunktTelefon],
    [t('common.address'), enhet.kontaktpunktAdresse],
    [t('admin.organization.orgnummerShort'), enhet.orgnummer],
    [
      t('admin.organization.enhetskode'),
      enhet.enhetskode || (typeFields?.enhetskode ? missing : undefined),
    ],
  ];

  return fields.flatMap(([label, value]) => (value ? [{ label, value }] : []));
}

function OrganizationActions({ enhet }: { enhet: Enhet }) {
  const t = useTranslation();
  const { enhetId } = useParams<{ enhetId: string }>() ?? {};

  return (
    <div className={styles.actions}>
      <EinButton asChild data-size="sm" fullWidth>
        <EinLink unstyled href={organizationEditHref(enhetId, enhet.id)}>
          <PencilIcon aria-hidden="true" focusable="false" />
          {t('common.change')}
        </EinLink>
      </EinButton>
      <EinButton asChild variant="secondary" data-size="sm" fullWidth>
        <EinLink unstyled href={organizationNewHref(enhetId, enhet.id)}>
          <PlusCircleIcon aria-hidden="true" focusable="false" />
          {t('admin.organization.newSubUnit')}
        </EinLink>
      </EinButton>
      {/* TODO: wire up hide/show and delete */}
      <div className={styles.pair}>
        <EinButton type="button" variant="secondary" data-size="sm" fullWidth>
          {enhet.skjult ? (
            <EyeIcon aria-hidden="true" focusable="false" />
          ) : (
            <EyeSlashIcon aria-hidden="true" focusable="false" />
          )}
          {t(
            enhet.skjult
              ? 'admin.organization.show'
              : 'admin.organization.hide',
          )}
        </EinButton>
        <EinButton
          type="button"
          variant="secondary"
          data-color="danger"
          data-size="sm"
          fullWidth
        >
          <TrashIcon aria-hidden="true" focusable="false" />
          {t('common.delete')}
        </EinButton>
      </div>
    </div>
  );
}
