'use client';

import {
  Field,
  Label,
  Select,
  EXPERIMENTAL_Suggestion as Suggestion,
  ValidationMessage,
} from '@digdir/designsystemet-react';
import type { Enhet } from '@digdir/einnsyn-sdk';
import { useEffect, useState } from 'react';
import { EinCheckbox } from '~/components/EinCheckbox/EinCheckbox';
import { useEnhets } from '~/components/EnhetProvider/EnhetProvider';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { getName } from '~/lib/enhet/enhet';
import FieldLabel, { useFieldLabels } from './FieldLabel';
import type { FieldError } from './organizationFields';

/** There are too many units to list them all at once. */
const MAX_OPTIONS = 20;

/** How access requests are sent, for units that use eFormidling. */
export function OrderSettingsFields({ enhet }: { enhet?: Enhet }) {
  const t = useTranslation();

  return (
    <>
      <Field>
        <Label>
          <FieldLabel
            label={t('admin.organization.orderXmlVersjon')}
            required={false}
          />
        </Label>
        <Select
          name="orderXmlVersjon"
          defaultValue={String(enhet?.orderXmlVersjon ?? '')}
        >
          {['', '1', '2'].map((version) => (
            <Select.Option key={version} value={version}>
              {version || t('admin.organization.notSet')}
            </Select.Option>
          ))}
        </Select>
      </Field>
      <EinCheckbox
        name="skalKonvertereId"
        label={t('admin.organization.skalKonvertereId')}
        defaultChecked={enhet?.skalKonvertereId}
      />
      <EinCheckbox
        name="skalMottaKvittering"
        label={t('admin.organization.skalMottaKvittering')}
        defaultChecked={enhet?.skalMottaKvittering}
      />
    </>
  );
}

/** Which unit handles requests for this one. Any unit can be chosen. */
export function HandteresAvField({
  id,
  current,
  error,
}: {
  id?: string;
  /** The unit registered now. */
  current?: Enhet;
  error?: FieldError;
}) {
  const t = useTranslation();
  const labels = useFieldLabels();
  const languageCode = useLanguageCode();
  const { enhetMap, ensureEnhetListLoaded } = useEnhets();
  const [query, setQuery] = useState('');

  useEffect(() => {
    ensureEnhetListLoaded();
  }, [ensureEnhetListLoaded]);

  const search = query.trim().toLowerCase();
  const options: { value: string; label: string }[] = [];
  // The map has an entry for the slug too, so the same unit comes up twice
  for (const enhet of new Set(enhetMap.values())) {
    if (options.length === MAX_OPTIONS) break;
    const name = getName(enhet, languageCode);
    if (
      enhet.enhetstype === 'DUMMYENHET' ||
      !name.toLowerCase().includes(search)
    ) {
      continue;
    }
    // Many sub-units share a name, so the one above says which it is
    const parent =
      typeof enhet.parent === 'string'
        ? enhetMap.get(enhet.parent)
        : enhet.parent;
    options.push({
      value: enhet.id,
      label:
        parent && parent.enhetstype !== 'DUMMYENHET'
          ? `${name} (${getName(parent, languageCode)})`
          : name,
    });
  }

  return (
    <Field>
      <Label>
        <FieldLabel label={labels.handteresAv} required={false} />
      </Label>
      <Suggestion
        name="handteresAv"
        // Filtered above, before the list is cut short
        filter={false}
        defaultSelected={
          current && {
            value: current.id,
            label: getName(current, languageCode),
          }
        }
      >
        <Suggestion.Input
          id={id}
          onInput={(event) => setQuery(event.currentTarget.value)}
        />
        <Suggestion.Clear />
        <Suggestion.List>
          <Suggestion.Empty>{t('common.noResults')}</Suggestion.Empty>
          {options.map(({ value, label }) => (
            <Suggestion.Option key={value} value={value} label={label}>
              {label}
            </Suggestion.Option>
          ))}
        </Suggestion.List>
      </Suggestion>
      {error && (
        <ValidationMessage>
          {t(`admin.organization.errors.${error}`, labels.handteresAv)}
        </ValidationMessage>
      )}
    </Field>
  );
}
