'use client';

import { Paragraph } from '@digdir/designsystemet-react';
import { TrashIcon } from '@navikt/aksel-icons';
import { useRouter } from 'next/navigation';
import { useTranslation } from '~/hooks/useTranslation';
import { deleteOrganizationAction } from '../organization.actions';
import ConfirmActionButton from './ConfirmActionButton';

/** Deletes a unit, once the user has confirmed. */
export default function DeleteOrganizationButton({
  id,
  name,
  hasSubUnits,
  isRoot,
}: {
  id: string;
  name: string;
  hasSubUnits: boolean;
  /** Whether it is the organisation whose pages these are. */
  isRoot: boolean;
}) {
  const t = useTranslation();
  const router = useRouter();

  return (
    <ConfirmActionButton
      icon={<TrashIcon aria-hidden="true" focusable="false" />}
      label={t('common.delete')}
      color="danger"
      title={t('admin.organization.deleteTitle')}
      pendingLabel={t('common.deleting')}
      errorMessage={t('admin.organization.deleteError')}
      action={() => deleteOrganizationAction(id)}
      onSuccess={() => {
        // With the organisation gone, its own pages have nothing to show
        if (isRoot) router.push('/');
        router.refresh();
      }}
    >
      <Paragraph>{t('admin.organization.deleteMessage', name)}</Paragraph>
      {hasSubUnits && (
        <Paragraph>{t('admin.organization.deleteSubUnits')}</Paragraph>
      )}
    </ConfirmActionButton>
  );
}
