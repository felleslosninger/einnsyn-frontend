'use client';

import { Buildings3Icon } from '@navikt/aksel-icons';
import { useId } from 'react';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { getName } from '~/lib/enhet/enhet';
import cn from '~/lib/utils/className';
import styles from './OrganizationList.module.scss';
import OrganizationMeta from './OrganizationMeta';
import type { OrganizationNode } from './organizationTree';

/**
 * The organisation and its sub-units, as icon nodes on a rail with a card each,
 * like the journalposts of a saksmappe. Selecting one is up to the caller.
 */
export default function OrganizationList({
  root,
  search,
  selectedId,
  onSelect,
}: {
  root: OrganizationNode;
  /** Marked in the names. */
  search: string;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className={styles.tree}>
      <Branches
        nodes={[root]}
        search={search}
        selectedId={selectedId}
        onSelect={onSelect}
      />
    </div>
  );
}

function Branches({
  nodes,
  search,
  selectedId,
  onSelect,
}: {
  nodes: OrganizationNode[];
  search: string;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <ul className={styles.list}>
      {nodes.map((node) => (
        <li
          key={node.enhet.id}
          className={cn(styles.branch, {
            [styles.parent]: node.children.length > 0,
          })}
        >
          <Item
            enhet={node.enhet}
            search={search}
            selected={node.enhet.id === selectedId}
            onSelect={onSelect}
          />
          {node.children.length > 0 && (
            <Branches
              nodes={node.children}
              search={search}
              selectedId={selectedId}
              onSelect={onSelect}
            />
          )}
        </li>
      ))}
    </ul>
  );
}

function Item({
  enhet,
  search,
  selected,
  onSelect,
}: {
  enhet: OrganizationNode['enhet'];
  search: string;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const languageCode = useLanguageCode();
  const titleId = useId();
  const name = <Marked text={getName(enhet, languageCode)} search={search} />;
  // Dummy units only structure the tree
  const selectable = enhet.enhetstype !== 'DUMMYENHET';
  const delegateFor = selectable ? titleId : undefined;

  return (
    <div className={cn(styles.item, { [styles.selected]: selected })}>
      {/* Designsystemet delegates clicks on the node and the summary to the
          title button, so the whole row selects it. */}
      <span
        className={styles.node}
        aria-hidden="true"
        data-clickdelegatefor={delegateFor}
      >
        <Buildings3Icon />
      </span>
      <div className={styles.card}>
        <div className={styles.summary} data-clickdelegatefor={delegateFor}>
          <OrganizationMeta enhet={enhet} />
          {selectable ? (
            <button
              type="button"
              id={titleId}
              className={cn('ds-link', styles.title)}
              aria-current={selected ? 'true' : undefined}
              onClick={() => onSelect(enhet.id)}
            >
              {name}
            </button>
          ) : (
            <span>{name}</span>
          )}
        </div>
      </div>
    </div>
  );
}

/** The text, with the parts that match the search marked. */
function Marked({ text, search }: { text: string; search: string }) {
  const term = search.trim();
  if (!term) {
    return text;
  }

  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // The capture group keeps the matches, at every other index
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));

  return parts.map((part, index) =>
    index % 2 ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: the position is the identity
      <mark key={index} className={styles.match}>
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
