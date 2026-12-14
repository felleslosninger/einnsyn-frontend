'use client';

import { Card, Switch } from '@digdir/designsystemet-react';
import type { Enhet } from '@digdir/einnsyn-sdk';
import {
  Buildings3Icon,
  EnvelopeClosedIcon,
  InformationSquareIcon,
  PaperplaneIcon,
} from '@navikt/aksel-icons';
import {
  type ComponentProps,
  Fragment,
  type ReactNode,
  useActionState,
  useState,
} from 'react';
import { EinEditableSection } from '~/components/EinEditableSection/EinEditableSection';
import { useNavigation } from '~/components/NavigationProvider/NavigationProvider';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { getName } from '~/lib/enhet/enhet';
import { dateFormat } from '~/lib/utils/dateFormat';
import { useFieldLabels } from '../FieldLabel';
import { HandteresAvField, OrderSettingsFields } from '../InnsynskravFields';
import OrganizationInput from '../OrganizationInput';
import {
  type OrganizationActionState,
  updateOrganizationAction,
} from '../organization.actions';
import {
  CONTACT_FIELDS,
  NAME_FIELDS,
  type OrganizationSection,
  type TextField,
} from '../organizationFields';
import styles from './OrganizationSections.module.scss';

/**
 * A unit's details, laid out like the profile page: each part shows what is
 * registered, and opens to a form of its own.
 */
export default function OrganizationSections({ enhet }: { enhet: Enhet }) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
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

  const innsynskravValues: [string, string][] = [
    [t('admin.organization.eFormidling'), yesNo(enhet.eFormidling)],
    [labels.orgnummer, enhet.orgnummer || missing],
    registered('innsynskravEpost'),
    [
      labels.handteresAv,
      handteresAv ? getName(handteresAv, languageCode) : missing,
    ],
  ];
  // How requests are sent only matters with eFormidling
  if (enhet.eFormidling) {
    innsynskravValues.push(
      [
        t('admin.organization.orderXmlVersjon'),
        String(enhet.orderXmlVersjon ?? t('admin.organization.notSet')),
      ],
      [t('admin.organization.skalKonvertereId'), yesNo(enhet.skalKonvertereId)],
      [
        t('admin.organization.skalMottaKvittering'),
        yesNo(enhet.skalMottaKvittering),
      ],
    );
  }

  return (
    <Card>
      <Section
        id={enhet.id}
        section="names"
        icon={Buildings3Icon}
        title={t('admin.organization.name')}
        values={NAME_FIELDS.map(registered)}
      >
        {(state) =>
          NAME_FIELDS.map((name) => (
            <OrganizationInput
              key={name}
              name={name}
              defaultValue={enhet[name] ?? ''}
              error={state.errors?.[name]}
            />
          ))
        }
      </Section>

      <Section
        id={enhet.id}
        section="contact"
        icon={EnvelopeClosedIcon}
        title={t('admin.organization.contact')}
        values={CONTACT_FIELDS.map(registered)}
      >
        {(state) =>
          CONTACT_FIELDS.map((name) => (
            <OrganizationInput
              key={name}
              name={name}
              defaultValue={enhet[name] ?? ''}
              error={state.errors?.[name]}
            />
          ))
        }
      </Section>

      <Section
        id={enhet.id}
        section="innsynskrav"
        icon={PaperplaneIcon}
        title={t('admin.organization.innsynskrav')}
        values={innsynskravValues}
      >
        {(state) => (
          <InnsynskravSectionFields
            enhet={enhet}
            handteresAv={handteresAv}
            state={state}
          />
        )}
      </Section>

      <Section
        id={enhet.id}
        section="other"
        icon={InformationSquareIcon}
        title={t('admin.organization.other')}
        values={[
          registered('enhetskode'),
          [
            labels.avsluttetDato,
            enhet.avsluttetDato
              ? dateFormat(enhet.avsluttetDato, languageCode)
              : missing,
          ],
        ]}
      >
        {(state) => (
          <>
            <OrganizationInput
              name="enhetskode"
              defaultValue={enhet.enhetskode ?? ''}
              error={state.errors?.enhetskode}
            />
            <OrganizationInput
              name="avsluttetDato"
              required={false}
              description={t('admin.organization.avsluttetDatoHint')}
              defaultValue={enhet.avsluttetDato ?? ''}
              error={state.errors?.avsluttetDato}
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
  handteresAv,
  state,
}: {
  enhet: Enhet;
  handteresAv?: Enhet;
  state: OrganizationActionState;
}) {
  const t = useTranslation();
  const [eFormidling, setEFormidling] = useState(!!enhet.eFormidling);

  return (
    <>
      <Switch
        name="eFormidling"
        label={t('admin.organization.eFormidling')}
        checked={eFormidling}
        onChange={(event) => setEFormidling(event.target.checked)}
      />
      <OrganizationInput
        name="orgnummer"
        inputMode="numeric"
        description={t('admin.organization.orgnummerHint')}
        required={eFormidling}
        defaultValue={enhet.orgnummer ?? ''}
        error={state.errors?.orgnummer}
      />
      <OrganizationInput
        name="innsynskravEpost"
        required={eFormidling}
        description={
          eFormidling
            ? t('admin.organization.innsynskravEpostReserveHint')
            : undefined
        }
        defaultValue={enhet.innsynskravEpost ?? ''}
        error={state.errors?.innsynskravEpost}
      />
      <HandteresAvField
        current={handteresAv}
        error={state.errors?.handteresAv}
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
  const navigation = useNavigation();
  const [state, formAction, isPending] = useActionState(
    updateOrganizationAction.bind(null, id, section),
    {},
  );

  return (
    <EinEditableSection
      icon={icon}
      title={title}
      headingLevel={2}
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
      errorMessage={state.failed && t('admin.organization.saveError')}
      // Field errors are shown at the fields, not in a message
      hasError={!!state.errors}
      onSuccess={() => navigation.refresh()}
    >
      {children(state)}
    </EinEditableSection>
  );
}
