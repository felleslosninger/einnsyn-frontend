'use client';

import {
  Alert,
  Details,
  DetailsContent,
  DetailsSummary,
  Field,
  Fieldset,
  Label,
  Paragraph,
  Select,
} from '@digdir/designsystemet-react';
import type { Enhet } from '@digdir/einnsyn-sdk';
import { useRouter } from 'next/navigation';
import { startTransition, useActionState, useEffect, useRef } from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import { EinCheckbox } from '~/components/EinCheckbox/EinCheckbox';
import { EinInput } from '~/components/EinInput/EinInput';
import { EinLink } from '~/components/EinLink/EinLink';
import { useTranslation } from '~/hooks/useTranslation';
import styles from './EditOrganizationForm.module.scss';
import { updateOrganizationAction } from './organization.actions';
import { type EditableEnhetstype, TYPE_FIELDS } from './organizationFields';

/** The form for changing a unit, on a page of its own. */
export default function EditOrganizationForm({
  enhet,
  type,
  backHref,
}: {
  enhet: Enhet;
  type: EditableEnhetstype;
  /** Where cancelling, or being done, leads. */
  backHref: string;
}) {
  const t = useTranslation();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    updateOrganizationAction.bind(null, enhet.id),
    {},
  );
  const fields = TYPE_FIELDS[type];

  useEffect(() => {
    if (state.success) {
      router.refresh();
    } else if (state.errors) {
      formRef.current
        ?.querySelector<HTMLInputElement>('[aria-invalid="true"]')
        ?.focus();
    }
  }, [state, router]);

  // Not `<form action>`, which would reset the fields when validation fails
  const submit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };

  const input = (
    name:
      | 'navn'
      | 'navnNynorsk'
      | 'navnEngelsk'
      | 'navnSami'
      | 'enhetskode'
      | 'kontaktpunktAdresse'
      | 'kontaktpunktEpost'
      | 'kontaktpunktTelefon'
      | 'innsynskravEpost',
    label: string,
    {
      type = 'text',
      required = true,
    }: { type?: 'text' | 'email' | 'tel'; required?: boolean } = {},
  ) => {
    const error = state.errors?.[name];
    return (
      <EinInput
        name={name}
        type={type}
        label={label}
        required={required}
        defaultValue={enhet[name] ?? ''}
        errorMessage={error && t(`admin.organization.errors.${error}`)}
      />
    );
  };

  return (
    <form noValidate ref={formRef} className={styles.form} onSubmit={submit}>
      {state.success && (
        <Alert data-color="success" role="status">
          {t('admin.organization.saved')}
        </Alert>
      )}

      {state.apiError !== undefined && (
        <Alert data-color="danger">
          <Paragraph>{t('admin.organization.saveError')}</Paragraph>
          {state.apiError}
        </Alert>
      )}

      {/* What can't be changed is read, so it isn't a field */}
      <dl className={styles.facts}>
        <div>
          <dt>{t('admin.organization.type')}</dt>
          <dd>{t(`search.enhetstype.${type}`)}</dd>
        </div>
        {enhet.orgnummer && (
          <div>
            <dt>{t('admin.organization.orgnummer')}</dt>
            <dd>{enhet.orgnummer}</dd>
          </div>
        )}
      </dl>

      <Fieldset className={styles.group}>
        <Fieldset.Legend className={styles.legend}>
          {t('admin.organization.name')}
        </Fieldset.Legend>
        <div className={styles.grid}>
          {input('navn', t('admin.organization.navn'))}
          {input('navnNynorsk', t('admin.organization.navnNynorsk'))}
          {input('navnEngelsk', t('admin.organization.navnEngelsk'))}
          {input('navnSami', t('admin.organization.navnSami'))}
        </div>
      </Fieldset>

      {fields.contact && (
        <Fieldset className={styles.group}>
          <Fieldset.Legend className={styles.legend}>
            {t('admin.organization.contact')}
          </Fieldset.Legend>
          <div className={styles.grid}>
            {input('kontaktpunktEpost', t('common.email'), { type: 'email' })}
            {input('kontaktpunktTelefon', t('common.phone'), { type: 'tel' })}
            <div className={styles.wide}>
              {input('kontaktpunktAdresse', t('common.address'))}
            </div>
            {fields.innsynskravEpost && (
              <div className={styles.wide}>
                {input(
                  'innsynskravEpost',
                  t('admin.organization.innsynskravEpost'),
                  {
                    type: 'email',
                    required: fields.innsynskravEpost === 'required',
                  },
                )}
              </div>
            )}
          </div>
        </Fieldset>
      )}

      <div className={styles.grid}>
        {fields.enhetskode &&
          input('enhetskode', t('admin.organization.enhetskode'))}
        <EinInput
          name="avsluttetDato"
          type="date"
          label={t('admin.organization.avsluttetDato')}
          tooltip={t('admin.organization.avsluttetDatoHint')}
          defaultValue={enhet.avsluttetDato ?? ''}
        />
      </div>

      {(fields.orderSettings || fields.teknisk) && (
        <Details>
          <DetailsSummary>{t('admin.organization.advanced')}</DetailsSummary>
          <DetailsContent className={styles.group}>
            {fields.orderSettings && (
              <>
                <Field>
                  <Label>{t('admin.organization.orderXmlVersjon')}</Label>
                  <Select
                    name="orderXmlVersjon"
                    defaultValue={enhet.orderXmlVersjon ?? ''}
                  >
                    <Select.Option value="">
                      {t('admin.organization.notSet')}
                    </Select.Option>
                    <Select.Option value="1">1</Select.Option>
                    <Select.Option value="2">2</Select.Option>
                  </Select>
                </Field>
                <EinCheckbox
                  name="skalKonvertereId"
                  label={t('admin.organization.skalKonvertereId')}
                  defaultChecked={enhet.skalKonvertereId}
                />
                <EinCheckbox
                  name="skalMottaKvittering"
                  label={t('admin.organization.skalMottaKvittering')}
                  defaultChecked={enhet.skalMottaKvittering}
                />
              </>
            )}
            {fields.teknisk && (
              <EinCheckbox
                name="teknisk"
                label={t('admin.organization.teknisk')}
                defaultChecked={enhet.teknisk}
              />
            )}
          </DetailsContent>
        </Details>
      )}

      <div className={styles.buttons}>
        <EinButton type="submit" disabled={isPending}>
          {t('admin.organization.save')}
        </EinButton>
        <EinButton asChild variant="secondary">
          <EinLink unstyled href={backHref}>
            {state.success ? t('common.close') : t('common.cancel')}
          </EinLink>
        </EinButton>
      </div>
    </form>
  );
}
