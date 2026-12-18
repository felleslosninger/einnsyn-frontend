'use client';

import {
  Alert,
  Checkbox,
  Field,
  ValidationMessage,
} from '@digdir/designsystemet-react';
import {
  type ComponentType,
  type ReactNode,
  type SVGProps,
  useState,
  useTransition,
} from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import EinModal, {
  EinModalBody,
  EinModalFooter,
  EinModalHeader,
} from '~/components/EinModal/EinModal';
import { useTranslation } from '~/hooks/useTranslation';
import type { OrganizationActionState } from '../organization.actions';
import styles from './ConfirmActionButton.module.scss';

/** A button for a change that is made once the user has confirmed it. */
export default function ConfirmActionButton({
  icon: Icon,
  label,
  color,
  fullWidth = true,
  title,
  pendingLabel = label,
  errorMessage,
  confirmation,
  action,
  onSuccess,
  children,
}: {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** On the button, and on the one that confirms. */
  label: string;
  color?: 'danger';
  fullWidth?: boolean;
  /** The question the dialog asks. */
  title: string;
  /** On the confirming button while the change is made. */
  pendingLabel?: string;
  errorMessage: string;
  /** Label of a box that must be ticked before the change is made. */
  confirmation?: string;
  action: () => Promise<OrganizationActionState>;
  onSuccess: () => void;
  /** What the change leads to. */
  children: ReactNode;
}) {
  const t = useTranslation();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleOpen = () => {
    setFailed(false);
    setConfirmed(false);
    setUnconfirmed(false);
    setOpen(true);
  };

  const handleConfirm = () => {
    if (confirmation && !confirmed) {
      setUnconfirmed(true);
      return;
    }

    startTransition(async () => {
      const result = await action();
      if (result.success) {
        setOpen(false);
        onSuccess();
      } else {
        setFailed(true);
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
        fullWidth={fullWidth}
        onClick={handleOpen}
      >
        <Icon aria-hidden="true" focusable="false" />
        {label}
      </EinButton>

      <EinModal open={open} setOpen={setOpen}>
        <EinModalHeader title={title} />
        <EinModalBody>
          <div className={styles.content}>
            {children}
            {confirmation && (
              <Field>
                <Checkbox
                  label={confirmation}
                  checked={confirmed}
                  onChange={(event) => {
                    setConfirmed(event.target.checked);
                    setUnconfirmed(false);
                  }}
                />
                {unconfirmed && (
                  <ValidationMessage>
                    {t('admin.organization.confirmRequired')}
                  </ValidationMessage>
                )}
              </Field>
            )}
            {failed && (
              <Alert data-color="danger" role="alert">
                {errorMessage}
              </Alert>
            )}
          </div>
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
