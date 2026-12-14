'use client';

import { Alert, Card, Heading } from '@digdir/designsystemet-react';
import { PencilIcon } from '@navikt/aksel-icons';
import {
  type ComponentType,
  type ReactNode,
  type SVGProps,
  startTransition,
  useEffect,
  useRef,
  useState,
} from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import { useTranslation } from '~/hooks/useTranslation';
import styles from './EinEditableSection.module.scss';

/**
 * A part of a page that shows what is registered, and swaps to a form when the
 * user chooses to change it. Goes inside a `Card`, one block per part.
 *
 * It opens and closes, moves focus with the swap, and shows the messages. The
 * caller owns what is shown, the fields, and the action that saves them.
 */
export function EinEditableSection({
  icon: Icon,
  title,
  headingLevel = 4,
  value,
  state,
  formAction,
  isPending,
  saveLabel,
  successMessage,
  errorMessage,
  hasError = !!errorMessage,
  errorField,
  onSuccess,
  children,
}: {
  /** Shown before the title. */
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  title: string;
  /** The title's level, one below the heading the card sits under. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** What is shown while not editing. */
  value: ReactNode;
  /** The action's state, from `useActionState`. */
  state: { success?: boolean };
  formAction: (formData: FormData) => void;
  isPending: boolean;
  saveLabel: string;
  successMessage: string;
  errorMessage?: ReactNode;
  /** Whether the save failed, if there may be no `errorMessage` to show. */
  hasError?: boolean;
  /**
   * The name of the field to focus when saving fails. Without it, the first
   * invalid field gets focus.
   */
  errorField?: string;
  onSuccess?: () => void;
  /** The form's fields. */
  children: ReactNode;
}) {
  const t = useTranslation();
  const formRef = useRef<HTMLFormElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const hasEditedRef = useRef(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new state is a new answer
  useEffect(() => {
    setShowAlert(true);
    if (state.success) {
      setIsEditing(false);
      onSuccess?.();
    } else if (hasError) {
      // Marked invalid by the caller, or empty or malformed to the browser
      const selector = errorField
        ? `[name="${errorField}"]`
        : '[aria-invalid="true"], input:invalid, select:invalid, textarea:invalid';
      formRef.current?.querySelector<HTMLElement>(selector)?.focus();
    }
  }, [state]);

  useEffect(() => {
    if (isEditing) {
      hasEditedRef.current = true;
      formRef.current
        ?.querySelector<HTMLElement>(
          'input:not([type="hidden"]):enabled, select:enabled, textarea:enabled',
        )
        ?.focus();
    } else if (hasEditedRef.current) {
      editButtonRef.current?.focus();
    }
  }, [isEditing]);

  const startEditing = () => {
    setShowAlert(false);
    setIsEditing(true);
  };

  // Not `<form action>`, which would reset the fields when saving fails
  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };

  return (
    <Card.Block className={styles.section}>
      <Heading level={headingLevel} className="ds-heading" data-size="2xs">
        <span className={styles.heading}>
          <Icon fontSize="1.5rem" aria-hidden="true" focusable="false" />
          {title}
        </span>
      </Heading>
      {!isEditing ? (
        <>
          <div className={styles.viewRow}>
            {value}
            <EinButton
              ref={editButtonRef}
              type="button"
              variant="tertiary"
              data-size="sm"
              aria-label={`${t('common.change')} ${title}`}
              onClick={startEditing}
            >
              <PencilIcon aria-hidden="true" focusable="false" />
              {t('common.change')}
            </EinButton>
          </div>
          {showAlert && state.success && (
            <Alert data-color="success" role="status">
              {successMessage}
            </Alert>
          )}
        </>
      ) : (
        <form
          noValidate
          ref={formRef}
          className={styles.form}
          onSubmit={handleSubmit}
          onChange={() => setShowAlert(false)}
        >
          {children}
          {showAlert && errorMessage && (
            <Alert data-color="danger">{errorMessage}</Alert>
          )}
          <div className={styles.formActions}>
            <EinButton type="submit" disabled={isPending}>
              {saveLabel}
            </EinButton>
            <EinButton
              type="button"
              variant="secondary"
              onClick={() => setIsEditing(false)}
            >
              {t('common.cancel')}
            </EinButton>
          </div>
        </form>
      )}
    </Card.Block>
  );
}
