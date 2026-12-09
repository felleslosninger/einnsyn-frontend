'use client';

import { Table } from '@digdir/designsystemet-react';
import { ChevronRightIcon } from '@navikt/aksel-icons';
import { useState } from 'react';
import { EinExpandable } from '~/components/EinExpandable/EinExpandable';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { getName } from '~/lib/enhet/enhet';
import cn from '~/lib/utils/className';
import HighlightMatch from './HighlightMatch';
import OrganizationMeta from './OrganizationMeta';
import styles from './OrganizationTable.module.scss';
import type { OrganizationNode } from './organizationTree';

type Row = {
  enhet: OrganizationNode['enhet'];
  depth: number;
  isParent: boolean;
  /** False below a closed unit. */
  visible: boolean;
};

/** Every unit as a row. Those below a closed one stay, so they can animate. */
const toRows = (
  node: OrganizationNode,
  isOpen: (id: string) => boolean,
  depth = 0,
  visible = true,
): Row[] => [
  { enhet: node.enhet, depth, isParent: node.children.length > 0, visible },
  ...node.children.flatMap((child) =>
    toRows(child, isOpen, depth + 1, visible && isOpen(node.enhet.id)),
  ),
];

export default function OrganizationTable({
  root,
  search,
  expandAll,
  selectedId,
  onSelect,
}: {
  root: OrganizationNode;
  search: string;
  /** Opens every unit, so that search matches show. */
  expandAll: boolean;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const t = useTranslation();
  // The closed ones are kept, so that every unit starts out open
  const [closedIds, setClosedIds] = useState(() => new Set<string>());
  const isOpen = (id: string) => expandAll || !closedIds.has(id);
  const toggle = (id: string) =>
    setClosedIds((previous) => {
      const next = new Set(previous);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });

  return (
    <div className={styles.table}>
      <Table data-size="sm" hover>
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell>{t('admin.organization.label')}</Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {toRows(root, isOpen).map((row) => (
            <OrganizationRow
              key={row.enhet.id}
              {...row}
              search={search}
              selected={row.enhet.id === selectedId}
              onSelect={onSelect}
              open={isOpen(row.enhet.id)}
              onToggle={expandAll ? undefined : toggle}
            />
          ))}
        </Table.Body>
      </Table>
    </div>
  );
}

function OrganizationRow({
  enhet,
  depth,
  isParent,
  visible,
  search,
  selected,
  onSelect,
  open,
  onToggle,
}: Row & {
  search: string;
  selected: boolean;
  onSelect: (id: string) => void;
  open: boolean;
  /** Left out when units can't be closed. */
  onToggle?: (id: string) => void;
}) {
  const languageCode = useLanguageCode();
  const name = getName(enhet, languageCode);

  return (
    <Table.Row
      className={cn(styles.row, { [styles.selected]: selected })}
      aria-hidden={!visible || undefined}
      // The name is the button for keyboards, and its clicks end up here too
      onClick={() => onSelect(enhet.id)}
      style={{ '--org-depth': depth } as React.CSSProperties}
    >
      <CollapsibleCell visible={visible} guides={depth}>
        <div className={styles.name}>
          {isParent && onToggle ? (
            <button
              type="button"
              className={styles.toggle}
              aria-label={name}
              aria-expanded={open}
              onClick={(event) => {
                // Opening a unit doesn't select it
                event.stopPropagation();
                onToggle(enhet.id);
              }}
            >
              <ChevronRightIcon className={styles.chevron} aria-hidden="true" />
            </button>
          ) : (
            <span className={styles.spacer} />
          )}
          <button
            type="button"
            className={styles.select}
            aria-current={selected ? 'true' : undefined}
          >
            <HighlightMatch text={name} search={search} />
          </button>
          <OrganizationMeta enhet={enhet} hideType />
        </div>
      </CollapsibleCell>
    </Table.Row>
  );
}

function CollapsibleCell({
  visible,
  guides = 0,
  children,
}: {
  visible: boolean;
  /** The number of indentation guides to draw. */
  guides?: number;
  children: React.ReactNode;
}) {
  return (
    <Table.Cell className={styles.cell}>
      {guides > 0 && (
        <span className={styles.guides} aria-hidden="true">
          {Array.from({ length: guides }, (_, level) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the level is the identity
            <span key={level} className={styles.guide} />
          ))}
        </span>
      )}
      <EinExpandable
        expanded={visible}
        className={styles.expandable}
        contentClassName={styles.content}
      >
        {children}
      </EinExpandable>
    </Table.Cell>
  );
}
