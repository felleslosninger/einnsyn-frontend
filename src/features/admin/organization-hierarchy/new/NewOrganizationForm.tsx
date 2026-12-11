'use client';

import {
  Alert,
  Card,
  ErrorSummary,
  Field,
  Fieldset,
  Label,
  Paragraph,
  Select,
  Switch,
  ValidationMessage,
} from '@digdir/designsystemet-react';
import { useRouter } from 'next/navigation';
import {
  type ComponentRef,
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import { EinInput } from '~/components/EinInput/EinInput';
import { EinLink } from '~/components/EinLink/EinLink';
import { useTranslation } from '~/hooks/useTranslation';
import FieldLabel, { useFieldLabels } from '../FieldLabel';
import { HandteresAvField, OrderSettingsFields } from '../InnsynskravFields';
import { addOrganizationAction } from '../organization.actions';
import { ENHET_TYPES } from '../organizationFields';
import styles from './NewOrganizationForm.module.scss';

/** The form for a new sub-unit of `parentId`. */
export default function NewOrganizationForm({
  parentId,
  overviewHref,
}: {
  parentId: string;
  /** Where cancelling leads, and creating, with the new unit selected. */
  overviewHref: string;
}) {
  const t = useTranslation();
  const router = useRouter();
  const summaryRef = useRef<ComponentRef<typeof ErrorSummary>>(null);
  const [eFormidling, setEFormidling] = useState(false);
  const [state, formAction, isPending] = useActionState(
    addOrganizationAction.bind(null, parentId),
    {},
  );
  useEffect(() => {
    if (state.id) {
      router.push(`${overviewHref}?selected=${state.id}`);
      router.refresh();
    } else if (state.errors) {
      summaryRef.current?.focus();
    }
  }, [state, router, overviewHref]);

  // Not `<form action>`, which would reset the fields when validation fails
  const submit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };

  const fieldLabels = useFieldLabels();
  // In the order they stand on the page, which the error summary follows
  const labels = {
    enhetstype: t('admin.organization.type'),
    orgnummer: t('admin.organization.orgnummer'),
    enhetskode: fieldLabels.enhetskode,
    navn: fieldLabels.navn,
    navnNynorsk: fieldLabels.navnNynorsk,
    navnEngelsk: fieldLabels.navnEngelsk,
    navnSami: fieldLabels.navnSami,
    kontaktpunktEpost: fieldLabels.kontaktpunktEpost,
    kontaktpunktTelefon: fieldLabels.kontaktpunktTelefon,
    kontaktpunktAdresse: fieldLabels.kontaktpunktAdresse,
    innsynskravEpost: fieldLabels.innsynskravEpost,
    handteresAv: t('admin.organization.handteresAv'),
    avsluttetDato: t('admin.organization.avsluttetDato'),
  };
  type FieldName = keyof typeof labels;

  const fieldId = (name: FieldName) => `new-organization-${name}`;
  const errorText = (name: FieldName) => {
    const error = state.errors?.[name];
    return error && t(`admin.organization.errors.${error}`, labels[name]);
  };
  const errors = (Object.keys(labels) as FieldName[]).filter(
    (name) => state.errors?.[name],
  );

  const input = (
    name: Exclude<FieldName, 'enhetstype' | 'handteresAv'>,
    {
      type = 'text',
      description,
      inputMode,
      required = true,
    }: {
      required?: boolean;
      type?: 'text' | 'email' | 'tel' | 'date';
      description?: string;
      inputMode?: 'numeric';
    } = {},
  ) => (
    <EinInput
      id={fieldId(name)}
      name={name}
      type={type}
      inputMode={inputMode}
      description={description}
      label={<FieldLabel label={labels[name]} required={required} />}
      required={required}
      fullWidth
      errorMessage={errorText(name)}
    />
  );

  const types = ENHET_TYPES.map((value) => ({
    value,
    label: t(`search.enhetstype.${value}`),
  })).sort((a, b) => a.label.localeCompare(b.label, 'no'));

  return (
    // The details are the organisation's, not the user's own
    <form
      noValidate
      autoComplete="off"
      className={styles.form}
      onSubmit={submit}
    >
      <Card>
        <Card.Block>
          <Fieldset className={styles.group}>
            <Fieldset.Legend className={styles.legend}>
              {t('admin.organization.unit')}
            </Fieldset.Legend>
            {/* First, as it decides what the rest of the form asks for */}
            <Switch
              name="eFormidling"
              label={t('admin.organization.eFormidling')}
              checked={eFormidling}
              onChange={(event) => setEFormidling(event.target.checked)}
            />
            <Field>
              <Label>
                <FieldLabel label={labels.enhetstype} required />
              </Label>
              <Select id={fieldId('enhetstype')} name="enhetstype" required>
                <Select.Option value="">
                  {t('admin.organization.chooseType')}
                </Select.Option>
                {types.map(({ value, label }) => (
                  <Select.Option key={value} value={value}>
                    {label}
                  </Select.Option>
                ))}
              </Select>
              {errorText('enhetstype') && (
                <ValidationMessage>{errorText('enhetstype')}</ValidationMessage>
              )}
            </Field>
            {input('orgnummer', {
              required: eFormidling,
              inputMode: 'numeric',
              description: t('admin.organization.orgnummerHint'),
            })}
            {input('enhetskode')}
          </Fieldset>
        </Card.Block>

        <Card.Block>
          <Fieldset className={styles.group}>
            <Fieldset.Legend className={styles.legend}>
              {t('admin.organization.name')}
            </Fieldset.Legend>
            {input('navn')}
            {input('navnNynorsk')}
            {input('navnEngelsk')}
            {input('navnSami')}
          </Fieldset>
        </Card.Block>

        <Card.Block>
          <Fieldset className={styles.group}>
            <Fieldset.Legend className={styles.legend}>
              {t('admin.organization.contact')}
            </Fieldset.Legend>
            {input('kontaktpunktEpost', { type: 'email' })}
            {input('kontaktpunktTelefon', { type: 'tel' })}
            {input('kontaktpunktAdresse')}
          </Fieldset>
        </Card.Block>

        <Card.Block>
          <Fieldset className={styles.group}>
            <Fieldset.Legend className={styles.legend}>
              {t('admin.organization.innsynskrav')}
            </Fieldset.Legend>
            {input('innsynskravEpost', {
              type: 'email',
              required: eFormidling,
              description: eFormidling
                ? t('admin.organization.innsynskravEpostReserveHint')
                : undefined,
            })}
            <HandteresAvField id={fieldId('handteresAv')} />
            {eFormidling && <OrderSettingsFields />}
          </Fieldset>
        </Card.Block>

        <Card.Block>
          <Fieldset className={styles.group}>
            <Fieldset.Legend className={styles.legend}>
              {t('admin.organization.other')}
            </Fieldset.Legend>
            {input('avsluttetDato', { type: 'date', required: false })}
          </Fieldset>
        </Card.Block>
      </Card>

      {errors.length > 0 && (
        <ErrorSummary ref={summaryRef}>
          <ErrorSummary.Heading>
            {t('admin.organization.errorSummary')}
          </ErrorSummary.Heading>
          <ErrorSummary.List>
            {errors.map((name) => (
              <ErrorSummary.Item key={name}>
                <ErrorSummary.Link href={`#${fieldId(name)}`}>
                  {errorText(name)}
                </ErrorSummary.Link>
              </ErrorSummary.Item>
            ))}
          </ErrorSummary.List>
        </ErrorSummary>
      )}

      {state.apiError !== undefined && (
        <Alert data-color="danger">
          <Paragraph>{t('admin.organization.saveError')}</Paragraph>
          {state.apiError}
        </Alert>
      )}

      <div className={styles.buttons}>
        {/* Still disabled once created, while the overview loads */}
        <EinButton type="submit" disabled={isPending || !!state.id}>
          {t('admin.organization.create')}
        </EinButton>
        <EinButton asChild variant="secondary">
          <EinLink unstyled href={`${overviewHref}?selected=${parentId}`}>
            {t('common.cancel')}
          </EinLink>
        </EinButton>
      </div>
    </form>
  );
}
