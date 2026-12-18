'use client';

import {
  Buildings3Icon,
  LinkIcon,
  PencilIcon,
  PlusCircleIcon,
} from '@navikt/aksel-icons';
import { useParams } from 'next/navigation';
import { EinButton } from '~/components/EinButton/EinButton';
import { EinLink } from '~/components/EinLink/EinLink';
import EntityHeader from '~/features/entities/common/EntityHeader';
import { KindLabel } from '~/features/entities/common/EntityKind';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { getName } from '~/lib/enhet/enhet';
import {
  organizationEditHref,
  organizationLinksHref,
  organizationNewHref,
} from '../../adminRoutes';
import DeleteOrganizationButton from './DeleteOrganizationButton';
import HideOrganizationButton from './HideOrganizationButton';
import styles from './OrganizationSidebar.module.scss';
import type { OrganizationNode } from './organizationTree';

type Enhet = OrganizationNode['enhet'];

/** The unit's type, as the label above the sidebar. */
export function OrganizationKind({ enhet }: { enhet: Enhet }) {
  const t = useTranslation();

  return (
    <KindLabel
      icon={<Buildings3Icon />}
      label={
        enhet.enhetstype === 'DUMMYENHET'
          ? t('admin.organization.label')
          : t(`search.enhetstype.${enhet.enhetstype}`)
      }
      className={styles.kind}
    />
  );
}

/** The unit's details and what can be done with it. */
export function OrganizationSidebar({
  node: { enhet, children },
  onDeleted,
}: {
  node: OrganizationNode;
  onDeleted: () => void;
}) {
  const languageCode = useLanguageCode();
  const fields = useOrganizationFields(enhet);
  // Dummy units only structure the tree
  const editable = enhet.enhetstype !== 'DUMMYENHET';

  return (
    <div className={styles.sidebar}>
      <EntityHeader
        title={getName(enhet, languageCode)}
        headingLevel={2}
        meta={editable ? fields : []}
      />
      {editable && (
        <OrganizationActions
          enhet={enhet}
          hasSubUnits={children.length > 0}
          onDeleted={onDeleted}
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
  hasSubUnits,
  onDeleted,
}: {
  enhet: Enhet;
  hasSubUnits: boolean;
  onDeleted: () => void;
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
      <EinButton asChild variant="secondary" data-size="sm" fullWidth>
        <EinLink unstyled href={organizationLinksHref(enhetId, enhet.id)}>
          <LinkIcon aria-hidden="true" focusable="false" />
          Tilknytninger
        </EinLink>
      </EinButton>
      <div className={styles.pair}>
        <HideOrganizationButton
          id={enhet.id}
          name={getName(enhet, languageCode)}
          hidden={!!enhet.skjult}
        />
        <DeleteOrganizationButton
          id={enhet.id}
          name={getName(enhet, languageCode)}
          hasSubUnits={hasSubUnits}
          onDeleted={onDeleted}
        />
      </div>
    </div>
  );
}
