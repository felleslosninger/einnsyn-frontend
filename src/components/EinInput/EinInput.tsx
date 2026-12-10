import {
  Field,
  Input,
  type InputProps,
  Label,
  ValidationMessage,
} from '@digdir/designsystemet-react';
import {
  CheckmarkIcon,
  FilesIcon,
  QuestionmarkIcon,
} from '@navikt/aksel-icons';
import { useEffect, useRef, useState } from 'react';
import { useMergedRefs } from '~/hooks/useMergedRef';
import { useTranslation } from '~/hooks/useTranslation';
import cn from '~/lib/utils/className';
import { logger } from '~/lib/utils/logger';
import { EinButton } from '../EinButton/EinButton';
import EinTooltip from '../EinTooltip/EinTooltip';
import styles from './EinInput.module.scss';

type EinInputProps = {
  fullWidth?: boolean;
  errorMessage?: string;
  label?: React.ReactNode;
  tooltip?: string;
  /** Help text, shown between the label and the field. */
  description?: string;
  copyToClipboard?: boolean;
  ref?: React.Ref<HTMLInputElement>;
};

export const EinInput = ({
  fullWidth = false,
  errorMessage,
  label,
  tooltip,
  description,
  copyToClipboard = false,
  ref,
  className,
  ...props
}: InputProps & EinInputProps) => {
  const t = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const copyToClipboardHandler = async () => {
    const value = inputRef.current?.value;
    if (value !== undefined) {
      try {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        logger.error('Failed to copy: ', err);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <Field
      className={cn(className, styles.einInput, 'ein-input', {
        [styles.fullWidth]: fullWidth,
      })}
    >
      {label && (
        <Label>
          <span>{label}</span>
          {copyToClipboard && (
            <EinButton
              variant="tertiary"
              className="copy-to-clipboard"
              onClick={copyToClipboardHandler}
              aria-live="polite"
              aria-label={
                copied
                  ? t('common.copiedToClipboard')
                  : t('common.copyToClipboard')
              }
            >
              {copied ? (
                <CheckmarkIcon fontSize="1.5rem" aria-hidden="true" />
              ) : (
                <FilesIcon fontSize="1.5rem" aria-hidden="true" />
              )}
            </EinButton>
          )}
          {tooltip && (
            <EinTooltip content={tooltip}>
              <EinButton variant="tertiary" className="tooltip-trigger">
                <QuestionmarkIcon fontSize="1.5rem" />
              </EinButton>
            </EinTooltip>
          )}
        </Label>
      )}
      {description && <Field.Description>{description}</Field.Description>}
      <Input {...props} ref={mergedRef} />
      {errorMessage && <ValidationMessage>{errorMessage}</ValidationMessage>}
    </Field>
  );
};
