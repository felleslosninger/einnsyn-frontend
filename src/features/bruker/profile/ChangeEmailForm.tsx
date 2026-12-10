'use client';

import { Paragraph } from '@digdir/designsystemet-react';
import { EnvelopeClosedIcon } from '@navikt/aksel-icons';
import { useRouter } from 'next/navigation';
import { useActionState, useState } from 'react';
import EinEditableSection from '~/components/EinEditableSection/EinEditableSection';
import { EinInput } from '~/components/EinInput/EinInput';
import { useTranslation } from '~/hooks/useTranslation';
import { updateEmailAction } from './profile.actions';

type Props = {
  currentEmail: string;
};

export default function ChangeEmailForm({ currentEmail }: Props) {
  const t = useTranslation();
  const [state, formAction, isPending] = useActionState(updateEmailAction, {});
  const router = useRouter();
  const [emailValue, setEmailValue] = useState('');

  return (
    <EinEditableSection
      icon={
        <EnvelopeClosedIcon
          fontSize="1.5rem"
          aria-hidden="true"
          focusable="false"
        />
      }
      title={t('common.email')}
      value={<Paragraph>{currentEmail}</Paragraph>}
      state={state}
      formAction={formAction}
      isPending={isPending}
      saveLabel={t('bruker.profilePage.saveEmailChanges')}
      successMessage={t('bruker.profilePage.changeEmailSuccess')}
      errorMessage={
        state.error && t(`bruker.profilePage.errors.${state.error}`)
      }
      errorField={() => 'email'}
      onEdit={() => setEmailValue('')}
      onSuccess={() => router.refresh()}
    >
      <EinInput
        name="email"
        type="email"
        label={t('bruker.profilePage.newEmail')}
        autoComplete="email"
        data-color="neutral"
        required
        fullWidth
        value={emailValue}
        onChange={(e) => setEmailValue(e.target.value)}
      />
    </EinEditableSection>
  );
}
