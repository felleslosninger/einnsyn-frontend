'use client';

import type { ComponentProps } from 'react';
import { EinInput } from '~/components/EinInput/EinInput';
import { useTranslation } from '~/hooks/useTranslation';
import FieldLabel, { useFieldLabels } from './FieldLabel';
import type { FieldError, FieldName } from './organizationFields';

type InputName = Exclude<FieldName, 'enhetstype' | 'handteresAv'>;

/** The fields that are not typed in as plain text. */
const INPUT_TYPES: Partial<Record<InputName, 'email' | 'tel' | 'date'>> = {
  kontaktpunktEpost: 'email',
  kontaktpunktTelefon: 'tel',
  innsynskravEpost: 'email',
  avsluttetDato: 'date',
};

/** One of the unit's fields, saying whether it must be filled in. */
export default function OrganizationInput({
  name,
  required = true,
  error,
  ...props
}: {
  name: InputName;
  required?: boolean;
  error?: FieldError;
} & Pick<
  ComponentProps<typeof EinInput>,
  'id' | 'defaultValue' | 'description' | 'inputMode'
>) {
  const t = useTranslation();
  const labels = useFieldLabels();

  return (
    <EinInput
      {...props}
      name={name}
      type={INPUT_TYPES[name] ?? 'text'}
      label={<FieldLabel label={labels[name]} required={required} />}
      required={required}
      // The organisation's details, not the user's own
      autoComplete="off"
      fullWidth
      errorMessage={
        error && t(`admin.organization.errors.${error}`, labels[name])
      }
    />
  );
}
