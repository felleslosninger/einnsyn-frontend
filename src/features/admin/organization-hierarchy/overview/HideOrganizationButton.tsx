'use client';

import { Paragraph } from '@digdir/designsystemet-react';
import { EyeIcon, EyeSlashIcon } from '@navikt/aksel-icons';
import { useRouter } from 'next/navigation';
import { useTranslation } from '~/hooks/useTranslation';
import { setOrganizationHiddenAction } from '../organization.actions';
import ConfirmActionButton from './ConfirmActionButton';

/** Hides a unit from the public, or shows it again. */
export default function HideOrganizationButton({
  id,
  name,
  hidden,
}: {
  id: string;
  name: string;
  hidden: boolean;
}) {
  const t = useTranslation();
  const router = useRouter();
  const Icon = hidden ? EyeIcon : EyeSlashIcon;

  return (
    <ConfirmActionButton
      icon={<Icon aria-hidden="true" focusable="false" />}
      label={t(hidden ? 'admin.organization.show' : 'admin.organization.hide')}
      title={t(
        hidden
          ? 'admin.organization.showTitle'
          : 'admin.organization.hideTitle',
      )}
      errorMessage={t('admin.organization.saveError')}
      action={() => setOrganizationHiddenAction(id, !hidden)}
      onSuccess={() => router.refresh()}
    >
      <Paragraph>
        {t(
          hidden
            ? 'admin.organization.showMessage'
            : 'admin.organization.hideMessage',
          name,
        )}
      </Paragraph>
    </ConfirmActionButton>
  );
}
