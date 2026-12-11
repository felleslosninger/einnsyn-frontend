'use client';

import { Card, Paragraph, Switch } from '@digdir/designsystemet-react';
import type { Enhet } from '@digdir/einnsyn-sdk';
import {
  Buildings3Icon,
  EnvelopeClosedIcon,
  InformationSquareIcon,
  PaperplaneIcon,
} from '@navikt/aksel-icons';
import { useRouter } from 'next/navigation';
import {
  type ComponentProps,
  Fragment,
  type ReactNode,
  useActionState,
  useState,
} from 'react';
import { EinEditableSection } from '~/components/EinEditableSection/EinEditableSection';
import { EinInput } from '~/components/EinInput/EinInput';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { getName } from '~/lib/enhet/enhet';
import { dateFormat } from '~/lib/utils/dateFormat';
import FieldLabel, { useFieldLabels } from '../FieldLabel';
import { HandteresAvField, OrderSettingsFields } from '../InnsynskravFields';
import {
  type OrganizationActionState,
  updateOrganizationAction,
} from '../organization.actions';
import type { OrganizationSection, TextField } from '../organizationFields';
import styles from './OrganizationSections.module.scss';

/**
 * A unit's details, laid out like the profile page: each part shows what is
 * registered, and opens to a form of its own.
 */
export default function OrganizationSections({ enhet }: { enhet: Enhet }) {
  const t = useTranslation();
  const languageCode = useLanguageCode();

  const names: TextField[] = ['navn', 'navnNynorsk', 'navnEngelsk', 'navnSami'];
  const contact: TextField[] = [
    'kontaktpunktEpost',
    'kontaktpunktTelefon',
    'kontaktpunktAdresse',
  ];

  const labels = useFieldLabels();
  const missing = t('admin.organization.notRegistered');
  const yesNo = (value: boolean | undefined) =>
    t(value ? 'common.yes' : 'common.no');
  const registered = (name: TextField): [string, string] => [
    labels[name],
    enhet[name] || missing,
  ];
  const handteresAv =
    typeof enhet.handteresAv === 'object' ? enhet.handteresAv : undefined;

  const input = (
    name: TextField,
    state: OrganizationActionState,
    required = true,
  ) => {
    const error = state.errors?.[name];
    return (
      <EinInput
        key={name}
        name={name}
        type={
          name.endsWith('Epost')
            ? 'email'
            : name === 'kontaktpunktTelefon'
              ? 'tel'
              : 'text'
        }
        label={<FieldLabel label={labels[name]} required={required} />}
        required={required}
        // The organisation's details, not the user's own
        autoComplete="off"
        fullWidth
        defaultValue={enhet[name] ?? ''}
        errorMessage={
          error && t(`admin.organization.errors.${error}`, labels[name])
        }
      />
    );
  };

  const section = { id: enhet.id };

  return (
    <Card>
      <Section
        {...section}
        section="names"
        icon={Buildings3Icon}
        title={t('admin.organization.name')}
        values={names.map(registered)}
      >
        {(state) => names.map((name) => input(name, state))}
      </Section>

      <Section
        {...section}
        section="contact"
        icon={EnvelopeClosedIcon}
        title={t('admin.organization.contact')}
        values={contact.map(registered)}
      >
        {(state) => contact.map((name) => input(name, state))}
      </Section>

      <Section
        {...section}
        section="innsynskrav"
        icon={PaperplaneIcon}
        title={t('admin.organization.innsynskrav')}
        values={[
          [t('admin.organization.eFormidling'), yesNo(enhet.eFormidling)],
          [t('admin.organization.orgnummer'), enhet.orgnummer || missing],
          registered('innsynskravEpost'),
          [
            t('admin.organization.handteresAv'),
            handteresAv ? getName(handteresAv, languageCode) : missing,
          ],
          ...(enhet.eFormidling
            ? ([
                [
                  t('admin.organization.orderXmlVersjon'),
                  String(
                    enhet.orderXmlVersjon ?? t('admin.organization.notSet'),
                  ),
                ],
                [
                  t('admin.organization.skalKonvertereId'),
                  yesNo(enhet.skalKonvertereId),
                ],
                [
                  t('admin.organization.skalMottaKvittering'),
                  yesNo(enhet.skalMottaKvittering),
                ],
              ] as [string, string][])
            : []),
        ]}
      >
        {(state) => (
          <InnsynskravSectionFields
            enhet={enhet}
            state={state}
            emailInput={(required) =>
              input('innsynskravEpost', state, required)
            }
          />
        )}
      </Section>

      <Section
        {...section}
        section="other"
        icon={InformationSquareIcon}
        title={t('admin.organization.other')}
        values={[
          registered('enhetskode'),
          [
            t('admin.organization.avsluttetDato'),
            enhet.avsluttetDato
              ? dateFormat(enhet.avsluttetDato, languageCode)
              : missing,
          ],
        ]}
      >
        {(state) => (
          <>
            {input('enhetskode', state)}
            <EinInput
              name="avsluttetDato"
              type="date"
              autoComplete="off"
              label={
                <FieldLabel
                  label={t('admin.organization.avsluttetDato')}
                  required={false}
                />
              }
              description={t('admin.organization.avsluttetDatoHint')}
              fullWidth
              defaultValue={enhet.avsluttetDato ?? ''}
            />
          </>
        )}
      </Section>
    </Card>
  );
}

/** Mounted with the form, so cancelling also resets the switch. */
function InnsynskravSectionFields({
  enhet,
  state,
  emailInput,
}: {
  enhet: Enhet;
  state: OrganizationActionState;
  emailInput: (required: boolean) => ReactNode;
}) {
  const t = useTranslation();
  const [eFormidling, setEFormidling] = useState(!!enhet.eFormidling);
  const errorText = (name: 'orgnummer' | 'handteresAv') => {
    const error = state.errors?.[name];
    return (
      error &&
      t(`admin.organization.errors.${error}`, t(`admin.organization.${name}`))
    );
  };

  return (
    <>
      <Switch
        name="eFormidling"
        label={t('admin.organization.eFormidling')}
        checked={eFormidling}
        onChange={(event) => setEFormidling(event.target.checked)}
      />
      <EinInput
        name="orgnummer"
        inputMode="numeric"
        autoComplete="off"
        label={
          <FieldLabel
            label={t('admin.organization.orgnummer')}
            required={eFormidling}
          />
        }
        description={t('admin.organization.orgnummerHint')}
        required={eFormidling}
        fullWidth
        defaultValue={enhet.orgnummer ?? ''}
        errorMessage={errorText('orgnummer')}
      />
      {emailInput(eFormidling)}
      <HandteresAvField
        current={
          typeof enhet.handteresAv === 'object' ? enhet.handteresAv : undefined
        }
        errorMessage={errorText('handteresAv')}
      />
      {eFormidling && <OrderSettingsFields enhet={enhet} />}
    </>
  );
}

/** One part of the unit, saved by itself. */
function Section({
  id,
  section,
  icon,
  title,
  values,
  children,
}: {
  id: string;
  section: OrganizationSection;
  icon: ComponentProps<typeof EinEditableSection>['icon'];
  title: string;
  values: [label: string, value: string][];
  /** The form's fields. */
  children: (state: OrganizationActionState) => ReactNode;
}) {
  const t = useTranslation();
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    updateOrganizationAction.bind(null, id, section),
    {},
  );

  return (
    <EinEditableSection
      icon={icon}
      title={title}
      headingLevel={3}
      value={
        <dl className={styles.values}>
          {values.map(([label, value]) => (
            <Fragment key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </Fragment>
          ))}
        </dl>
      }
      state={state}
      formAction={formAction}
      isPending={isPending}
      saveLabel={t('admin.organization.save')}
      successMessage={t('admin.organization.saved')}
      errorMessage={
        state.apiError !== undefined && (
          <>
            <Paragraph>{t('admin.organization.saveError')}</Paragraph>
            {state.apiError}
          </>
        )
      }
      // Field errors are shown at the fields, not in a message
      hasError={!!state.errors}
      onSuccess={() => router.refresh()}
    >
      {children(state)}
    </EinEditableSection>
  );
}
