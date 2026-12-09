'use client';

import { Paragraph, Search, ToggleGroup } from '@digdir/designsystemet-react';
import {
  Buildings3Icon,
  EyeIcon,
  EyeSlashIcon,
  PencilIcon,
  PlusCircleIcon,
  TrashIcon,
} from '@navikt/aksel-icons';
import { useDeferredValue, useId, useMemo, useState } from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import EntityHeader from '~/features/entities/common/EntityHeader';
import kindStyles from '~/features/entities/common/EntityKind.module.scss';
import EntityPageLayout from '~/features/entities/common/EntityPageLayout';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { getName } from '~/lib/enhet/enhet';
import cn from '~/lib/utils/className';
import EditOrganizationModal from './EditOrganizationModal';
import HighlightMatch from './HighlightMatch';
import styles from './OrganizationHierarchy.module.scss';
import OrganizationMeta from './OrganizationMeta';
import OrganizationTable from './OrganizationTable';
import {
  filterTree,
  type OrganizationNode,
  sortTree,
} from './organizationTree';
import { useOrganizationFields } from './useOrganizationFields';

export default function OrganizationHierarchy({
  root,
}: {
  root: OrganizationNode;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
  const [filter, setFilter] = useState('');
  const [editingId, setEditingId] = useState<string>();
  const deferredFilter = useDeferredValue(filter);
  // TEMPORARY: for comparing the layouts
  const [view, setView] = useState<'table' | 'case'>('table');
  const [selectedId, setSelectedId] = useState(root.enhet.id);
  const inCase = view === 'case';

  const sorted = useMemo(
    () => sortTree(root.children, languageCode),
    [root, languageCode],
  );
  const selected = findNode(root, selectedId) ?? root;
  // The organisation itself stays, even when nothing matches
  const [sortedRoot = { ...root, children: [] }] = filterTree(
    [{ ...root, children: sorted }],
    deferredFilter,
    languageCode,
  );

  const tree = (
    <div className={styles.tree}>
      <OrganizationList
        nodes={[sortedRoot]}
        search={deferredFilter}
        selectedId={selected.enhet.id}
        onSelect={setSelectedId}
      />
    </div>
  );

  return (
    <>
      <div className="container-wrapper main-content">
        <div className="container-pre collapsible" />
        <div className="container">
          {/* TEMPORARY: for comparing the layouts */}
          <ToggleGroup
            className={styles.viewSwitch}
            data-size="sm"
            value={view}
            onChange={(value) => setView(value as typeof view)}
          >
            <ToggleGroup.Item value="table">Tabell</ToggleGroup.Item>
            <ToggleGroup.Item value="case">Saksmappe</ToggleGroup.Item>
          </ToggleGroup>
          <h1 className="ds-heading" data-size="lg">
            {t('admin.organization.labelPlural')}
          </h1>
          <Paragraph className="text-container">
            {t('admin.organization.intro')}
          </Paragraph>

          <Search className={styles.filter}>
            <Search.Input
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label={t('admin.organization.filter')}
              placeholder={t('admin.organization.filter')}
            />
            <Search.Clear aria-label={t('search.clear')} />
          </Search>

          {view === 'table' && (
            <div className={styles.tableLayout}>
              <OrganizationTable
                root={sortedRoot}
                search={deferredFilter}
                expandAll={!!deferredFilter.trim()}
                selectedId={selected.enhet.id}
                onSelect={setSelectedId}
              />
              <aside
                className={styles.infoBox}
                aria-label={getName(selected.enhet, languageCode)}
              >
                <OrganizationKind enhet={selected.enhet} />
                <OrganizationSidebar
                  enhet={selected.enhet}
                  onEdit={setEditingId}
                />
              </aside>
            </div>
          )}

          {sortedRoot.children.length === 0 && (
            <Paragraph>
              {t(
                root.children.length > 0
                  ? 'admin.organization.noMatches'
                  : 'admin.organization.empty',
              )}
            </Paragraph>
          )}
        </div>
        <div className="container-post" />
      </div>
      {inCase && (
        <EntityPageLayout
          kind={<OrganizationKind enhet={selected.enhet} />}
          sidebar={
            <OrganizationSidebar enhet={selected.enhet} onEdit={setEditingId} />
          }
        >
          {tree}
        </EntityPageLayout>
      )}
      <EditOrganizationModal
        organizationId={editingId}
        onClose={() => setEditingId(undefined)}
      />
    </>
  );
}

function findNode(
  node: OrganizationNode,
  id: string,
): OrganizationNode | undefined {
  if (node.enhet.id === id) {
    return node;
  }
  for (const child of node.children) {
    const found = findNode(child, id);
    if (found) {
      return found;
    }
  }
  return undefined;
}

function OrganizationList({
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
          <OrganizationItem
            enhet={node.enhet}
            search={search}
            selected={node.enhet.id === selectedId}
            onSelect={onSelect}
          />
          {node.children.length > 0 && (
            <OrganizationList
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

function OrganizationItem({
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
  const name = getName(enhet, languageCode);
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
              className={cn('ds-link', styles.itemTitle)}
              aria-current={selected ? 'true' : undefined}
              onClick={() => onSelect(enhet.id)}
            >
              <HighlightMatch text={name} search={search} />
            </button>
          ) : (
            <span>
              <HighlightMatch text={name} search={search} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** The selected unit's type, as the label above its sidebar. */
function OrganizationKind({ enhet }: { enhet: OrganizationNode['enhet'] }) {
  const t = useTranslation();

  return (
    <div className={cn(kindStyles.kind, styles.kind)}>
      <span className={kindStyles.kindIcon} aria-hidden="true">
        <Buildings3Icon />
      </span>
      <span className={kindStyles.kindLabel}>
        {enhet.enhetstype === 'DUMMYENHET'
          ? t('admin.organization.label')
          : t(`search.enhetstype.${enhet.enhetstype}`)}
      </span>
    </div>
  );
}

/** The selected unit, in the sidebar a saksmappe has its header in. */
function OrganizationSidebar({
  enhet,
  onEdit,
}: {
  enhet: OrganizationNode['enhet'];
  onEdit: (id: string) => void;
}) {
  const languageCode = useLanguageCode();
  // The sidebar is narrow
  const fields = useOrganizationFields(enhet, { shortLabels: true });
  const editable = enhet.enhetstype !== 'DUMMYENHET';

  return (
    <div className={styles.sidebar}>
      <EntityHeader
        title={getName(enhet, languageCode)}
        status={<OrganizationMeta enhet={enhet} hideType asTags />}
        meta={editable ? fields : []}
      />
      {editable && <OrganizationActions enhet={enhet} onEdit={onEdit} />}
    </div>
  );
}

function OrganizationActions({
  enhet,
  onEdit,
}: {
  enhet: OrganizationNode['enhet'];
  onEdit: (id: string) => void;
}) {
  const t = useTranslation();

  return (
    <div className={styles.actions}>
      <EinButton type="button" data-size="sm" onClick={() => onEdit(enhet.id)}>
        <PencilIcon aria-hidden="true" focusable="false" />
        {t('common.change')}
      </EinButton>
      {/* TODO: wire up new sub-unit, hide/show and delete */}
      <EinButton type="button" style="secondary" data-size="sm" disabled>
        <PlusCircleIcon aria-hidden="true" focusable="false" />
        {t('admin.organization.newSubUnit')}
      </EinButton>
      <EinButton type="button" style="secondary" data-size="sm" disabled>
        {enhet.skjult ? (
          <EyeIcon aria-hidden="true" focusable="false" />
        ) : (
          <EyeSlashIcon aria-hidden="true" focusable="false" />
        )}
        {t(
          enhet.skjult ? 'admin.organization.show' : 'admin.organization.hide',
        )}
      </EinButton>
      <EinButton
        type="button"
        style="secondary"
        data-color="danger"
        data-size="sm"
        disabled
      >
        <TrashIcon aria-hidden="true" focusable="false" />
        {t('common.delete')}
      </EinButton>
    </div>
  );
}
