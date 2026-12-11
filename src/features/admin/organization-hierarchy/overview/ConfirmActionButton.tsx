'use client';

import { Alert, Paragraph } from '@digdir/designsystemet-react';
import { type ReactNode, useState, useTransition } from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import EinModal, {
  EinModalBody,
  EinModalFooter,
  EinModalHeader,
} from '~/components/EinModal/EinModal';
import { useTranslation } from '~/hooks/useTranslation';
import type { OrganizationActionState } from '../organization.actions';

/** A button for a change that is made once the user has confirmed it. */
export default function ConfirmActionButton({
  icon,
  label,
  color,
  title,
  pendingLabel = label,
  errorMessage,
  action,
  onSuccess,
  children,
}: {
  icon: ReactNode;
  /** On the button, and on the one that confirms. */
  label: string;
  color?: 'danger';
  /** The question the dialog asks. */
  title: string;
  /** On the confirming button while the change is made. */
  pendingLabel?: string;
  errorMessage: string;
  action: () => Promise<OrganizationActionState>;
  onSuccess: () => void;
  /** What the change leads to. */
  children: ReactNode;
}) {
  const t = useTranslation();
  const [open, setOpen] = useState(false);
  const [apiError, setApiError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  const handleOpen = () => {
    setApiError(undefined);
    setOpen(true);
  };

  const handleConfirm = () => {
    startTransition(async () => {
      const result = await action();
      if (result.success) {
        setOpen(false);
        onSuccess();
      } else {
        setApiError(result.apiError);
      }
    });
  };

  return (
    <>
      <EinButton
        type="button"
        variant="secondary"
        data-color={color}
        data-size="sm"
        fullWidth
        onClick={handleOpen}
      >
        {icon}
        {label}
      </EinButton>

      <EinModal open={open} setOpen={setOpen}>
        <EinModalHeader title={title} />
        <EinModalBody>
          {children}
          {apiError !== undefined && (
            <Alert data-color="danger" role="alert">
              <Paragraph>{errorMessage}</Paragraph>
              {apiError}
            </Alert>
          )}
        </EinModalBody>
        <EinModalFooter>
          <EinButton
            type="button"
            variant="secondary"
            disabled={isPending}
            onClick={() => setOpen(false)}
          >
            {t('common.cancel')}
          </EinButton>
          <EinButton
            type="button"
            data-color={color}
            disabled={isPending}
            onClick={handleConfirm}
          >
            {isPending ? pendingLabel : label}
          </EinButton>
        </EinModalFooter>
      </EinModal>
    </>
  );
}
