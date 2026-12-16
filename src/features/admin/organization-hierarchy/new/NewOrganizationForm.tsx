'use client';

import {
  Alert,
  Card,
  ErrorSummary,
  Field,
  Fieldset,
  Label,
  Select,
  Switch,
  ValidationMessage,
} from '@digdir/designsystemet-react';
import {
  type ComponentRef,
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import { EinLink } from '~/components/EinLink/EinLink';
import { useTranslation } from '~/hooks/useTranslation';
import { organizationOverviewHref } from '../../adminRoutes';
import FieldLabel, { useFieldLabels } from '../FieldLabel';
import { HandteresAvField, OrderSettingsFields } from '../InnsynskravFields';
import OrganizationInput from '../OrganizationInput';
import { addOrganizationAction } from '../organization.actions';
import {
  CONTACT_FIELDS,
  ENHET_TYPES,
  type FieldName,
  NAME_FIELDS,
} from '../organizationFields';
import styles from './NewOrganizationForm.module.scss';

/** The form for a new sub-unit of `parentId`. */
export default function NewOrganizationForm({
  parentId,
  adminEnhetId,
}: {
  parentId: string;
  /** The organisation whose pages these are. */
  adminEnhetId: string;
}) {
  const t = useTranslation();
  const summaryRef = useRef<ComponentRef<typeof ErrorSummary>>(null);
  const [eFormidling, setEFormidling] = useState(false);
  const [state, formAction, isPending] = useActionState(
    addOrganizationAction.bind(null, parentId),
    {},
  );
  useEffect(() => {
    if (state.id) {
      // A full page load, as the router can fetch the overview without showing it
      window.location.assign(organizationOverviewHref(adminEnhetId, state.id));
    } else if (state.errors) {
      summaryRef.current?.focus();
    }
  }, [state, adminEnhetId]);

  // Not `<form action>`, which would reset the fields when validation fails
  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };

  const labels = useFieldLabels();
  const fieldId = (name: FieldName) => `new-organization-${name}`;
  const errorText = (name: FieldName) => {
    const error = state.errors?.[name];
    return error && t(`admin.organization.errors.${error}`, labels[name]);
  };
  const errors = (Object.keys(labels) as FieldName[]).filter(
    (name) => state.errors?.[name],
  );
  const typeError = errorText('enhetstype');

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
      onSubmit={handleSubmit}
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
              {typeError && <ValidationMessage>{typeError}</ValidationMessage>}
            </Field>
            <OrganizationInput
              id={fieldId('orgnummer')}
              name="orgnummer"
              inputMode="numeric"
              description={t('admin.organization.orgnummerHint')}
              required={eFormidling}
              error={state.errors?.orgnummer}
            />
            <OrganizationInput
              id={fieldId('enhetskode')}
              name="enhetskode"
              error={state.errors?.enhetskode}
            />
          </Fieldset>
        </Card.Block>

        <Card.Block>
          <Fieldset className={styles.group}>
            <Fieldset.Legend className={styles.legend}>
              {t('admin.organization.name')}
            </Fieldset.Legend>
            {NAME_FIELDS.map((name) => (
              <OrganizationInput
                key={name}
                id={fieldId(name)}
                name={name}
                error={state.errors?.[name]}
              />
            ))}
          </Fieldset>
        </Card.Block>

        <Card.Block>
          <Fieldset className={styles.group}>
            <Fieldset.Legend className={styles.legend}>
              {t('admin.organization.contact')}
            </Fieldset.Legend>
            {CONTACT_FIELDS.map((name) => (
              <OrganizationInput
                key={name}
                id={fieldId(name)}
                name={name}
                error={state.errors?.[name]}
              />
            ))}
          </Fieldset>
        </Card.Block>

        <Card.Block>
          <Fieldset className={styles.group}>
            <Fieldset.Legend className={styles.legend}>
              {t('admin.organization.innsynskrav')}
            </Fieldset.Legend>
            <OrganizationInput
              id={fieldId('innsynskravEpost')}
              name="innsynskravEpost"
              required={eFormidling}
              description={
                eFormidling
                  ? t('admin.organization.innsynskravEpostReserveHint')
                  : undefined
              }
              error={state.errors?.innsynskravEpost}
            />
            <HandteresAvField
              id={fieldId('handteresAv')}
              error={state.errors?.handteresAv}
            />
            {eFormidling && <OrderSettingsFields />}
          </Fieldset>
        </Card.Block>

        <Card.Block>
          <Fieldset className={styles.group}>
            <Fieldset.Legend className={styles.legend}>
              {t('admin.organization.other')}
            </Fieldset.Legend>
            <OrganizationInput
              id={fieldId('avsluttetDato')}
              name="avsluttetDato"
              required={false}
              error={state.errors?.avsluttetDato}
            />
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

      {state.failed && (
        <Alert data-color="danger">{t('admin.organization.saveError')}</Alert>
      )}

      {state.id && (
        <Alert data-color="success" role="status">
          {t('admin.organization.createdReturning')}
        </Alert>
      )}

      <div className={styles.buttons}>
        {/* Still disabled once created, while the overview loads */}
        <EinButton type="submit" disabled={isPending || !!state.id}>
          {t('admin.organization.create')}
        </EinButton>
        <EinButton asChild variant="secondary">
          <EinLink
            unstyled
            href={organizationOverviewHref(adminEnhetId, parentId)}
          >
            {t('common.cancel')}
          </EinLink>
        </EinButton>
      </div>
    </form>
  );
}
