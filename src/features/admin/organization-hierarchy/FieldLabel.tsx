'use client';

import { Tag } from '@digdir/designsystemet-react';
import { useTranslation } from '~/hooks/useTranslation';
import type { TextField } from './organizationFields';

/**
 * A field's label, saying whether it must be filled in. Required and optional
 * fields are mixed in these forms, so each one says which it is.
 */
export default function FieldLabel({
  label,
  required,
}: {
  label: string;
  required: boolean;
}) {
  const t = useTranslation();

  return (
    <>
      {label}{' '}
      <Tag data-color={required ? 'warning' : 'info'} data-size="sm">
        {t(
          required
            ? 'admin.organization.requiredTag'
            : 'admin.organization.optionalTag',
        )}
      </Tag>
    </>
  );
}

/** What each of the unit's fields is called, in the forms and where shown. */
export function useFieldLabels(): Record<TextField, string> {
  const t = useTranslation();

  return {
    navn: t('admin.organization.navn'),
    navnNynorsk: t('admin.organization.navnNynorsk'),
    navnEngelsk: t('admin.organization.navnEngelsk'),
    navnSami: t('admin.organization.navnSami'),
    enhetskode: t('admin.organization.enhetskode'),
    kontaktpunktAdresse: t('common.address'),
    kontaktpunktEpost: t('common.email'),
    kontaktpunktTelefon: t('common.phone'),
    innsynskravEpost: t('admin.organization.innsynskravEpost'),
  };
}
