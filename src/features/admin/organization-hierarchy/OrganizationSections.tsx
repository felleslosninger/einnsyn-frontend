'use client';

import {
  Alert,
  Card,
  Fieldset,
  Heading,
  Paragraph,
  Radio,
  Tag,
} from '@digdir/designsystemet-react';
import type { Enhet } from '@digdir/einnsyn-sdk';
import {
  Buildings3Icon,
  CogIcon,
  EnvelopeClosedIcon,
  InformationSquareIcon,
  PencilIcon,
} from '@navikt/aksel-icons';
import { useRouter } from 'next/navigation';
import {
  Fragment,
  type ReactNode,
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import { EinCheckbox } from '~/components/EinCheckbox/EinCheckbox';
import { EinInput } from '~/components/EinInput/EinInput';
import profileStyles from '~/features/bruker/profile/ProfileForms.module.scss';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { dateFormat } from '~/lib/utils/dateFormat';
import styles from './OrganizationSections.module.scss';
import {
  type OrganizationActionState,
  updateOrganizationAction,
} from './organization.actions';
import {
  type EditableEnhetstype,
  type OrganizationSection,
  TYPE_FIELDS,
} from './organizationFields';

type TextField =
  | 'navn'
  | 'navnNynorsk'
  | 'navnEngelsk'
  | 'navnSami'
  | 'enhetskode'
  | 'kontaktpunktAdresse'
  | 'kontaktpunktEpost'
  | 'kontaktpunktTelefon'
  | 'innsynskravEpost';

/**
 * A unit's details, laid out like the profile page: each part shows what is
 * registered, and opens to a form of its own.
 */
export default function OrganizationSections({
  enhet,
  type,
}: {
  enhet: Enhet;
  type: EditableEnhetstype;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
  const fields = TYPE_FIELDS[type];

  const names: TextField[] = ['navn', 'navnNynorsk', 'navnEngelsk', 'navnSami'];
  const contact: TextField[] = [
    ...(fields.contact
      ? ([
          'kontaktpunktEpost',
          'kontaktpunktTelefon',
          'kontaktpunktAdresse',
        ] as const)
      : []),
    ...(fields.innsynskravEpost ? (['innsynskravEpost'] as const) : []),
  ];

  const labels: Record<TextField, string> = {
    navn: t('admin.organization.navn'),
    navnNynorsk: t('admin.organization.navnNynorsk'),
    navnEngelsk: t('admin.organization.navnEngelsk'),
    navnSami: t('admin.organization.navnSami'),
    kontaktpunktEpost: t('common.email'),
    kontaktpunktTelefon: t('common.phone'),
    kontaktpunktAdresse: t('common.address'),
    innsynskravEpost: t('admin.organization.innsynskravEpost'),
    enhetskode: t('admin.organization.enhetskode'),
  };
  const missing = t('admin.organization.notRegistered');
  const yesNo = (value: boolean | undefined) =>
    t(value ? 'common.yes' : 'common.no');
  const registered = (name: TextField): [string, string] => [
    labels[name],
    enhet[name] || missing,
  ];

  // Required and optional fields are mixed, so each one says which it is
  const marked = (label: string, required: boolean) => (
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

  const input = (name: TextField, state: OrganizationActionState) => {
    const error = state.errors?.[name];
    const required =
      name !== 'innsynskravEpost' || fields.innsynskravEpost === 'required';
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
        label={marked(labels[name], required)}
        required={required}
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
    <>
      <Card>
        <Section
          {...section}
          section="names"
          icon={<Buildings3Icon />}
          title={t('admin.organization.name')}
          values={names.map(registered)}
        >
          {(state) => names.map((name) => input(name, state))}
        </Section>

        {contact.length > 0 && (
          <Section
            {...section}
            section="contact"
            icon={<EnvelopeClosedIcon />}
            title={t('admin.organization.contact')}
            values={contact.map(registered)}
          >
            {(state) => contact.map((name) => input(name, state))}
          </Section>
        )}

        <Section
          {...section}
          section="other"
          icon={<InformationSquareIcon />}
          title={t('admin.organization.other')}
          values={[
            ...(fields.enhetskode ? [registered('enhetskode')] : []),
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
              {fields.enhetskode && input('enhetskode', state)}
              <EinInput
                name="avsluttetDato"
                type="date"
                label={marked(t('admin.organization.avsluttetDato'), false)}
                description={t('admin.organization.avsluttetDatoHint')}
                fullWidth
                defaultValue={enhet.avsluttetDato ?? ''}
              />
            </>
          )}
        </Section>
      </Card>

      {(fields.orderSettings || fields.teknisk) && (
        <>
          <Heading level={3} className="ds-heading" data-size="xs">
            {t('admin.organization.advanced')}
          </Heading>
          <Card>
            <Section
              {...section}
              section="advanced"
              icon={<CogIcon />}
              title={t('admin.organization.advanced')}
              values={[
                ...(fields.orderSettings
                  ? ([
                      [
                        t('admin.organization.orderXmlVersjon'),
                        String(
                          enhet.orderXmlVersjon ??
                            t('admin.organization.notSet'),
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
                ...(fields.teknisk
                  ? ([
                      [t('admin.organization.teknisk'), yesNo(enhet.teknisk)],
                    ] as [string, string][])
                  : []),
              ]}
            >
              {() => (
                <>
                  {fields.orderSettings && (
                    <>
                      {/* Few choices, so they are all shown */}
                      <Fieldset>
                        <Fieldset.Legend>
                          {marked(
                            t('admin.organization.orderXmlVersjon'),
                            false,
                          )}
                        </Fieldset.Legend>
                        {['', '1', '2'].map((version) => (
                          <Radio
                            key={version}
                            name="orderXmlVersjon"
                            value={version}
                            label={version || t('admin.organization.notSet')}
                            defaultChecked={
                              version === String(enhet.orderXmlVersjon ?? '')
                            }
                          />
                        ))}
                      </Fieldset>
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
                </>
              )}
            </Section>
          </Card>
        </>
      )}
    </>
  );
}

/** One part of the unit: what is registered, or the form that changes it. */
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
  icon: ReactNode;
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
  const formRef = useRef<HTMLFormElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const hasEditedRef = useRef(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    setShowAlert(true);
    if (state.success) {
      setIsEditing(false);
      router.refresh();
    } else if (state.errors) {
      formRef.current
        ?.querySelector<HTMLInputElement>('[aria-invalid="true"]')
        ?.focus();
    }
  }, [state, router]);

  // Focus follows the swap between the button and the form
  useEffect(() => {
    if (isEditing) {
      hasEditedRef.current = true;
      formRef.current?.querySelector<HTMLInputElement>('input')?.focus();
    } else if (hasEditedRef.current) {
      editButtonRef.current?.focus();
    }
  }, [isEditing]);

  // Not `<form action>`, which would reset the fields when validation fails
  const submit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };

  return (
    <Card.Block className={profileStyles.profileSection}>
      <Heading level={4} className="ds-heading" data-size="2xs">
        <span className={profileStyles.headingWithIcon}>
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
          {title}
        </span>
      </Heading>
      {!isEditing ? (
        <>
          <div className={profileStyles.viewRow}>
            <dl className={styles.values}>
              {values.map(([label, value]) => (
                <Fragment key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </Fragment>
              ))}
            </dl>
            <EinButton
              ref={editButtonRef}
              type="button"
              variant="tertiary"
              data-size="sm"
              aria-label={`${t('common.change')} ${title}`}
              onClick={() => {
                setShowAlert(false);
                setIsEditing(true);
              }}
            >
              <PencilIcon aria-hidden="true" focusable="false" />
              {t('common.change')}
            </EinButton>
          </div>
          {showAlert && state.success && (
            <Alert data-color="success" role="status">
              {t('admin.organization.saved')}
            </Alert>
          )}
        </>
      ) : (
        <form
          noValidate
          // The details are the organisation's, not the user's own
          autoComplete="off"
          ref={formRef}
          className={profileStyles.form}
          onSubmit={submit}
          onChange={() => setShowAlert(false)}
        >
          {children(state)}
          {showAlert && state.apiError !== undefined && (
            <Alert data-color="danger">
              <Paragraph>{t('admin.organization.saveError')}</Paragraph>
              {state.apiError}
            </Alert>
          )}
          <div className={profileStyles.formActions}>
            <EinButton type="submit" disabled={isPending}>
              {t('admin.organization.save')}
            </EinButton>
            <EinButton
              type="button"
              variant="secondary"
              onClick={() => setIsEditing(false)}
            >
              {t('common.cancel')}
            </EinButton>
          </div>
        </form>
      )}
    </Card.Block>
  );
}
