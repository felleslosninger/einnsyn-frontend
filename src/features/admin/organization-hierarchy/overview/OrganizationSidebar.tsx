'use client';

import {
  Buildings3Icon,
  PencilIcon,
  PlusCircleIcon,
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
import DeleteOrganizationButton from './DeleteOrganizationButton';
import HideOrganizationButton from './HideOrganizationButton';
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
export function OrganizationSidebar({
  node: { enhet, children },
  isRoot,
}: {
  node: OrganizationNode;
  isRoot: boolean;
}) {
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
      {editable && (
        <OrganizationActions
          enhet={enhet}
          isRoot={isRoot}
          hasSubUnits={children.length > 0}
        />
      )}
    </div>
  );
}

/** The contact and identification fields that have something to show. */
function useOrganizationFields(enhet: Enhet) {
  const t = useTranslation();
  const missing = t('admin.organization.notRegistered');

  // Required fields are listed even when empty, so that gaps show
  const fields: [label: string, value: string | undefined][] = [
    [
      t('admin.organization.innsynskravEpostShort'),
      enhet.innsynskravEpost || (enhet.eFormidling ? missing : undefined),
    ],
    [t('common.email'), enhet.kontaktpunktEpost],
    [t('common.phone'), enhet.kontaktpunktTelefon],
    [t('common.address'), enhet.kontaktpunktAdresse],
    [t('admin.organization.orgnummerShort'), enhet.orgnummer],
    [t('admin.organization.enhetskode'), enhet.enhetskode || missing],
  ];

  return fields.flatMap(([label, value]) => (value ? [{ label, value }] : []));
}

function OrganizationActions({
  enhet,
  isRoot,
  hasSubUnits,
}: {
  enhet: Enhet;
  isRoot: boolean;
  hasSubUnits: boolean;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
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
      <div className={styles.pair}>
        <HideOrganizationButton
          key={`hide-${enhet.id}`}
          id={enhet.id}
          name={getName(enhet, languageCode)}
          hidden={!!enhet.skjult}
        />
        <DeleteOrganizationButton
          key={enhet.id}
          id={enhet.id}
          name={getName(enhet, languageCode)}
          hasSubUnits={hasSubUnits}
          isRoot={isRoot}
        />
      </div>
    </div>
  );
}
