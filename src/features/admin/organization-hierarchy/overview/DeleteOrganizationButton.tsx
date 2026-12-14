'use client';

import { Paragraph } from '@digdir/designsystemet-react';
import { TrashIcon } from '@navikt/aksel-icons';
import { useTranslation } from '~/hooks/useTranslation';
import { deleteOrganizationAction } from '../organization.actions';
import ConfirmActionButton from './ConfirmActionButton';

/** Deletes a unit, once the user has confirmed. */
export default function DeleteOrganizationButton({
  id,
  name,
  hasSubUnits,
  onDeleted,
}: {
  id: string;
  name: string;
  hasSubUnits: boolean;
  onDeleted: () => void;
}) {
  const t = useTranslation();

  return (
    <ConfirmActionButton
      icon={TrashIcon}
      label={t('common.delete')}
      color="danger"
      title={t('admin.organization.deleteTitle')}
      pendingLabel={t('common.deleting')}
      errorMessage={t('admin.organization.deleteError')}
      confirmation={t('admin.organization.confirmDelete')}
      action={() => deleteOrganizationAction(id)}
      onSuccess={onDeleted}
    >
      <Paragraph>{t('admin.organization.deleteMessage', name)}</Paragraph>
      {hasSubUnits && (
        <Paragraph>{t('admin.organization.deleteSubUnits')}</Paragraph>
      )}
    </ConfirmActionButton>
  );
}
