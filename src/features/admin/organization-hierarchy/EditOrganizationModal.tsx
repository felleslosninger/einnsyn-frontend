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
  Spinner,
} from '@digdir/designsystemet-react';
import type { Enhet } from '@digdir/einnsyn-sdk';
import {
  EyeIcon,
  EyeSlashIcon,
  PlusCircleIcon,
  TrashIcon,
} from '@navikt/aksel-icons';
import { useRouter } from 'next/navigation';
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import { EinCheckbox } from '~/components/EinCheckbox/EinCheckbox';
import { EinInput } from '~/components/EinInput/EinInput';
import EinModal, {
  EinModalBody,
  EinModalHeader,
} from '~/components/EinModal/EinModal';
import { useTranslation } from '~/hooks/useTranslation';
import styles from './EditOrganizationModal.module.scss';
import {
  getOrganizationAction,
  updateOrganizationAction,
} from './organization.actions';
import { type EditableEnhetstype, TYPE_FIELDS } from './organizationFields';

export default function EditOrganizationModal({
  organizationId,
  onClose,
}: {
  organizationId: string | undefined;
  onClose: () => void;
}) {
  const t = useTranslation();

  return (
    <EinModal
      className={styles.modal}
      open={!!organizationId}
      setOpen={(open) => !open && onClose()}
    >
      <EinModalHeader title={t('admin.organization.editTitle')} />
      <EinModalBody>
        {organizationId && (
          <OrganizationLoader
            key={organizationId}
            id={organizationId}
            onClose={onClose}
          />
        )}
      </EinModalBody>
    </EinModal>
  );
}

function OrganizationLoader({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  const t = useTranslation();
  // `null` while loading, `undefined` when it failed
  const [enhet, setEnhet] = useState<Enhet | null | undefined>(null);

  useEffect(() => {
    let isCurrent = true;
    getOrganizationAction(id)
      .catch(() => undefined)
      .then((fetched) => isCurrent && setEnhet(fetched));
    return () => {
      isCurrent = false;
    };
  }, [id]);

  if (enhet === null) {
    return <Spinner aria-label={t('admin.organization.loading')} />;
  }
  if (!enhet || enhet.enhetstype === 'DUMMYENHET') {
    return (
      <Alert data-color="danger">{t('admin.organization.loadError')}</Alert>
    );
  }

  return (
    <OrganizationForm enhet={enhet} type={enhet.enhetstype} onClose={onClose} />
  );
}

function OrganizationForm({
  enhet,
  type,
  onClose,
}: {
  enhet: Enhet;
  type: EditableEnhetstype;
  onClose: () => void;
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

  if (state.success) {
    return (
      <div className={styles.form}>
        <Alert data-color="success" role="status">
          {t('admin.organization.saved')}
        </Alert>
        <EinButton onClick={onClose}>{t('common.close')}</EinButton>
      </div>
    );
  }

  return (
    <form noValidate ref={formRef} className={styles.form} onSubmit={submit}>
      {state.apiError !== undefined && (
        <Alert data-color="danger">
          <Paragraph>{t('admin.organization.saveError')}</Paragraph>
          {state.apiError}
        </Alert>
      )}

      <EinInput
        label={t('admin.organization.type')}
        value={t(`search.enhetstype.${type}`)}
        readOnly
      />
      {enhet.orgnummer && (
        <EinInput
          label={t('admin.organization.orgnummer')}
          value={enhet.orgnummer}
          readOnly
        />
      )}

      {input('navn', t('admin.organization.navn'))}
      {input('navnNynorsk', t('admin.organization.navnNynorsk'))}
      {input('navnEngelsk', t('admin.organization.navnEngelsk'))}
      {input('navnSami', t('admin.organization.navnSami'))}

      {fields.enhetskode &&
        input('enhetskode', t('admin.organization.enhetskode'))}

      {fields.contact && (
        <Fieldset className={styles.form}>
          <Fieldset.Legend>{t('admin.organization.contact')}</Fieldset.Legend>
          {input('kontaktpunktEpost', t('common.email'), { type: 'email' })}
          {input('kontaktpunktTelefon', t('common.phone'), { type: 'tel' })}
          {input('kontaktpunktAdresse', t('common.address'))}
        </Fieldset>
      )}

      {fields.innsynskravEpost &&
        input('innsynskravEpost', t('admin.organization.innsynskravEpost'), {
          type: 'email',
          required: fields.innsynskravEpost === 'required',
        })}

      <EinInput
        name="avsluttetDato"
        type="date"
        label={t('admin.organization.avsluttetDato')}
        tooltip={t('admin.organization.avsluttetDatoHint')}
        defaultValue={enhet.avsluttetDato ?? ''}
      />

      {(fields.orderSettings || fields.teknisk) && (
        <Details>
          <DetailsSummary>{t('admin.organization.advanced')}</DetailsSummary>
          <DetailsContent className={styles.form}>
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

      {/* TODO: wire up new sub-unit, hide/show and delete */}
      <div className={styles.actions}>
        <EinButton type="button" variant="secondary" data-size="sm" disabled>
          <PlusCircleIcon aria-hidden="true" focusable="false" />
          {t('admin.organization.newSubUnit')}
        </EinButton>
        <EinButton type="button" variant="secondary" data-size="sm" disabled>
          {enhet.skjult ? (
            <EyeIcon aria-hidden="true" focusable="false" />
          ) : (
            <EyeSlashIcon aria-hidden="true" focusable="false" />
          )}
          {t(
            enhet.skjult
              ? 'admin.organization.show'
              : 'admin.organization.hide',
          )}
        </EinButton>
        <EinButton
          type="button"
          variant="secondary"
          data-color="danger"
          data-size="sm"
          disabled
        >
          <TrashIcon aria-hidden="true" focusable="false" />
          {t('common.delete')}
        </EinButton>
      </div>

      <div className={styles.buttons}>
        <EinButton
          type="button"
          variant="secondary"
          onClick={onClose}
          disabled={isPending}
        >
          {t('common.cancel')}
        </EinButton>
        <EinButton type="submit" disabled={isPending}>
          {t('admin.organization.save')}
        </EinButton>
      </div>
    </form>
  );
}
