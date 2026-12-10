'use client';

import { Paragraph } from '@digdir/designsystemet-react';
import { PadlockLockedIcon } from '@navikt/aksel-icons';
import { useActionState, useState } from 'react';
import EinEditableSection from '~/components/EinEditableSection/EinEditableSection';
import { EinInput } from '~/components/EinInput/EinInput';
import { useTranslation } from '~/hooks/useTranslation';
import { updatePasswordAction } from './profile.actions';

const ERROR_FIELD_MAP: Record<string, string> = {
  wrongPassword: 'oldPassword',
  invalidPassword: 'newPassword',
  passwordMismatch: 'confirmPassword',
};

export default function ChangePasswordForm() {
  const t = useTranslation();
  const [state, formAction, isPending] = useActionState(
    updatePasswordAction,
    {},
  );
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const errorField = () => {
    if (state.error === 'missingFields') {
      return oldPassword ? 'newPassword' : 'oldPassword';
    }
    return ERROR_FIELD_MAP[state.error ?? ''] ?? 'oldPassword';
  };

  return (
    <EinEditableSection
      icon={
        <PadlockLockedIcon
          fontSize="1.5rem"
          aria-hidden="true"
          focusable="false"
        />
      }
      title={t('site.password')}
      value={<Paragraph>•••••••••••••</Paragraph>}
      state={state}
      formAction={formAction}
      isPending={isPending}
      saveLabel={t('bruker.profilePage.savePasswordChanges')}
      successMessage={t('bruker.profilePage.changePasswordSuccess')}
      errorMessage={
        state.error && t(`bruker.profilePage.errors.${state.error}`)
      }
      errorField={errorField}
      onEdit={() => {
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }}
    >
      <EinInput
        name="oldPassword"
        type="password"
        label={t('bruker.profilePage.currentPassword')}
        autoComplete="current-password"
        data-color="neutral"
        required
        fullWidth
        value={oldPassword}
        onChange={(e) => setOldPassword(e.target.value)}
      />
      <EinInput
        name="newPassword"
        type="password"
        label={t('bruker.profilePage.newPassword')}
        autoComplete="new-password"
        data-color="neutral"
        required
        fullWidth
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
      />
      <EinInput
        name="confirmPassword"
        type="password"
        label={t('bruker.profilePage.confirmNewPassword')}
        autoComplete="new-password"
        data-color="neutral"
        required
        fullWidth
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />
    </EinEditableSection>
  );
}
