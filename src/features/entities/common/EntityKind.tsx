'use client';

import type {
  Journalpost,
  Moetemappe,
  Moetesak,
  Saksmappe,
} from '@digdir/einnsyn-sdk';
import {
  CalendarIcon,
  FileTextIcon,
  FolderFileIcon,
  TasklistIcon,
} from '@navikt/aksel-icons';
import type { ReactNode } from 'react';
import { useTranslation } from '~/hooks/useTranslation';
import cn from '~/lib/utils/className';
import styles from './EntityKind.module.scss';

type Entity = Journalpost | Moetemappe | Moetesak | Saksmappe;

const kinds: Record<Entity['entity'], { icon: ReactNode; labelKey: string }> = {
  Saksmappe: { icon: <FolderFileIcon />, labelKey: 'saksmappe.label' },
  Journalpost: { icon: <FileTextIcon />, labelKey: 'journalpost.label' },
  Moetemappe: { icon: <CalendarIcon />, labelKey: 'moetemappe.label' },
  Moetesak: { icon: <TasklistIcon />, labelKey: 'moetesak.label' },
};

export default function EntityKind({ entity }: { entity: Entity }) {
  const t = useTranslation();
  const { icon, labelKey } = kinds[entity.entity];

  return (
    <KindLabel
      icon={icon}
      label={t(labelKey)}
      className={styles[`kind-${entity.entity.toLowerCase()}`]}
    />
  );
}

/**
 * The icon and label on their own, for what is not one of the entities above.
 * `className` sets `--ein-kind-color`, the icon's background.
 */
export function KindLabel({
  icon,
  label,
  className,
}: {
  icon: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn(styles.kind, className)}>
      <span className={styles.kindIcon} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.kindLabel}>{label}</span>
    </div>
  );
}
