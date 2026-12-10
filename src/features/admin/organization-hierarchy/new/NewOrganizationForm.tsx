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
import { addOrganizationAction } from '../organization.actions';
import { type EditableEnhetstype, TYPE_FIELDS } from '../organizationFields';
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
  const [type, setType] = useState<EditableEnhetstype | ''>('');
  const [state, formAction, isPending] = useActionState(
    addOrganizationAction.bind(null, parentId),
    {},
  );
  // Until a type is chosen, only what every type has is asked for
  const fields = type ? TYPE_FIELDS[type] : undefined;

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
    name: Exclude<FieldName, 'enhetstype'>,
    {
      type = 'text',
      description,
      inputMode,
      required = true,
    }: {
      required?: boolean;
      type?: 'text' | 'email' | 'tel';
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

  const types = (Object.keys(TYPE_FIELDS) as EditableEnhetstype[])
    .map((value) => ({ value, label: t(`search.enhetstype.${value}`) }))
    .sort((a, b) => a.label.localeCompare(b.label, 'no'));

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
            <Field>
              <Label>
                <FieldLabel label={labels.enhetstype} required />
              </Label>
              <Select
                id={fieldId('enhetstype')}
                name="enhetstype"
                required
                value={type}
                onChange={(event) =>
                  setType(event.target.value as EditableEnhetstype | '')
                }
              >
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
              required: false,
              inputMode: 'numeric',
              description: t('admin.organization.orgnummerHint'),
            })}
            {fields?.enhetskode && input('enhetskode')}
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
            {fields?.contact && (
              <>
                {input('kontaktpunktTelefon', { type: 'tel' })}
                {input('kontaktpunktAdresse')}
              </>
            )}
            {input('innsynskravEpost', { type: 'email' })}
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
        <EinButton type="submit" disabled={isPending}>
          {t('admin.organization.create')}
        </EinButton>
        <EinButton asChild variant="secondary">
          <EinLink unstyled href={overviewHref}>
            {t('common.cancel')}
          </EinLink>
        </EinButton>
      </div>
    </form>
  );
}
