'use client';

import { Paragraph } from '@digdir/designsystemet-react';
import { EyeIcon, EyeSlashIcon } from '@navikt/aksel-icons';
import { useNavigation } from '~/components/NavigationProvider/NavigationProvider';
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
  const navigation = useNavigation();

  return (
    <ConfirmActionButton
      icon={hidden ? EyeIcon : EyeSlashIcon}
      label={t(hidden ? 'admin.organization.show' : 'admin.organization.hide')}
      title={t(
        hidden
          ? 'admin.organization.showTitle'
          : 'admin.organization.hideTitle',
      )}
      errorMessage={t('admin.organization.saveError')}
      confirmation={hidden ? undefined : t('admin.organization.confirmHide')}
      action={() => setOrganizationHiddenAction(id, !hidden)}
      onSuccess={() => navigation.refresh()}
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
