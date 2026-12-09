import { useTranslation } from '~/hooks/useTranslation';
import { type EditableEnhetstype, TYPE_FIELDS } from './organizationFields';
import type { OrganizationNode } from './organizationTree';

/** The unit's contact and identification fields that have something to show. */
export function useOrganizationFields(
  enhet: OrganizationNode['enhet'],
  { shortLabels = false } = {},
) {
  const t = useTranslation();
  const suffix = shortLabels ? 'Short' : '';
  // Dummy units have no type rules
  const typeFields = TYPE_FIELDS[enhet.enhetstype as EditableEnhetstype];
  const missing = t('admin.organization.notRegistered');

  // Fields the type calls for are listed even when empty, so that gaps show
  const fields: [label: string, value: string | undefined][] = [
    [
      t(`admin.organization.innsynskravEpost${suffix}`),
      enhet.innsynskravEpost ||
        (typeFields?.innsynskravEpost ? missing : undefined),
    ],
    [t('common.email'), enhet.kontaktpunktEpost],
    [t('common.phone'), enhet.kontaktpunktTelefon],
    [t('common.address'), enhet.kontaktpunktAdresse],
    [t(`admin.organization.orgnummer${suffix}`), enhet.orgnummer],
    [
      t('admin.organization.enhetskode'),
      enhet.enhetskode || (typeFields?.enhetskode ? missing : undefined),
    ],
  ];

  return fields.flatMap(([label, value]) => (value ? [{ label, value }] : []));
}
