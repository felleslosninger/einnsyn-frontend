'use client';

import { Paragraph } from '@digdir/designsystemet-react';
import { PadlockLockedIcon } from '@navikt/aksel-icons';
import { useActionState } from 'react';
import { EinEditableSection } from '~/components/EinEditableSection/EinEditableSection';
import { EinInput } from '~/components/EinInput/EinInput';
import { useTranslation } from '~/hooks/useTranslation';
import { type ProfileError, updatePasswordAction } from './profile.actions';

const ERROR_FIELD_MAP: Partial<Record<ProfileError, string>> = {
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
  // With fields missing, the first empty one gets focus
  const errorField =
    state.error && state.error !== 'missingFields'
      ? (ERROR_FIELD_MAP[state.error] ?? 'oldPassword')
      : undefined;

  return (
    <EinEditableSection
      icon={PadlockLockedIcon}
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
    >
      <EinInput
        name="oldPassword"
        type="password"
        label={t('bruker.profilePage.currentPassword')}
        autoComplete="current-password"
        data-color="neutral"
        required
        fullWidth
      />
      <EinInput
        name="newPassword"
        type="password"
        label={t('bruker.profilePage.newPassword')}
        autoComplete="new-password"
        data-color="neutral"
        required
        fullWidth
      />
      <EinInput
        name="confirmPassword"
        type="password"
        label={t('bruker.profilePage.confirmNewPassword')}
        autoComplete="new-password"
        data-color="neutral"
        required
        fullWidth
      />
    </EinEditableSection>
  );
}
