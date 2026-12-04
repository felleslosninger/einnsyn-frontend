'use client';

import {
  Breadcrumbs,
  Heading,
  Paragraph,
  Search,
  ToggleGroup,
} from '@digdir/designsystemet-react';
import {
  ArrowRightIcon,
  Buildings3Icon,
  ChevronDownIcon,
  EyeIcon,
  EyeSlashIcon,
  PencilIcon,
  PlusCircleIcon,
  TrashIcon,
} from '@navikt/aksel-icons';
import { useDeferredValue, useId, useMemo, useState } from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import { EinExpandable } from '~/components/EinExpandable/EinExpandable';
import EntityHeader from '~/features/entities/common/EntityHeader';
import kindStyles from '~/features/entities/common/EntityKind.module.scss';
import EntityPageLayout from '~/features/entities/common/EntityPageLayout';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { getName } from '~/lib/enhet/enhet';
import cn from '~/lib/utils/className';
import EditOrganizationModal from './EditOrganizationModal';
import OrganizationDetails, {
  useOrganizationFields,
} from './OrganizationDetails';
import styles from './OrganizationHierarchy.module.scss';
import OrganizationMeta from './OrganizationMeta';
import OrganizationTable from './OrganizationTable';
import {
  filterTree,
  type OrganizationNode,
  sortTree,
} from './organizationTree';

type ListNode = OrganizationNode & { subUnits?: number };

export default function OrganizationHierarchy({
  root,
}: {
  root: OrganizationNode;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
  const [filter, setFilter] = useState('');
  const [editingId, setEditingId] = useState<string>();
  const [openId, setOpenId] = useState<string>();
  const deferredFilter = useDeferredValue(filter);
  // TEMPORARY: for comparing the layouts
  const [view, setView] = useState('inline');
  const [selectedId, setSelectedId] = useState(root.enhet.id);
  const inCase = view === 'case';
  const inPanel = view === 'panel' || inCase;
  const [currentId, setCurrentId] = useState(root.enhet.id);

  const sorted = useMemo(
    () => sortTree(root.children, languageCode),
    [root, languageCode],
  );
  const nodes = filterTree(sorted, deferredFilter, languageCode);
  const selected = findNode(root, selectedId) ?? root;
  const sortedRoot = { ...root, children: nodes };
  const path = findPath(sortedRoot, currentId) ?? [sortedRoot];
  const current = path[path.length - 1];
  // One level at a time: the current unit and the units directly below it
  const drillRoot = {
    ...current,
    children: current.children.map((child) => ({
      ...child,
      children: [],
      subUnits: child.children.length,
    })),
  };
  const inDrill = view === 'drill';
  const toggleOpen = (id: string) =>
    setOpenId((open) => (open === id ? undefined : id));

  const tree = (
    <div className={styles.tree}>
      <OrganizationList
        nodes={[inDrill ? drillRoot : sortedRoot]}
        openId={inPanel ? selected.enhet.id : openId}
        inPanel={inPanel}
        onToggle={inPanel ? setSelectedId : toggleOpen}
        onEdit={setEditingId}
        onDrill={setCurrentId}
      />
    </div>
  );

  return (
    <>
      <div className="container-wrapper main-content">
        <div className="container-pre collapsible" />
        <div className="container">
          <h1 className="ds-heading" data-size="lg">
            {t('admin.organization.labelPlural')}
          </h1>
          <Paragraph className="text-container">
            {t('admin.organization.intro')}
          </Paragraph>

          {/* <Search className={styles.filter}>
          <Search.Input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label={t('admin.organization.filter')}
            placeholder={t('admin.organization.filter')}
          />
          <Search.Clear aria-label={t('search.clear')} />
        </Search> */}

          {/* TEMPORARY: for comparing the layouts */}
          <ToggleGroup
            className={styles.viewSwitch}
            data-size="sm"
            value={view}
            onChange={setView}
          >
            <ToggleGroup.Item value="inline">I listen</ToggleGroup.Item>
            <ToggleGroup.Item value="panel">Sidepanel</ToggleGroup.Item>
            <ToggleGroup.Item value="drill">Nivå for nivå</ToggleGroup.Item>
            <ToggleGroup.Item value="table">Tabell</ToggleGroup.Item>
            <ToggleGroup.Item value="case">Saksmappe</ToggleGroup.Item>
          </ToggleGroup>

          {inDrill && path.length > 1 && (
            <Breadcrumbs className={styles.path} data-size="sm">
              <Breadcrumbs.List>
                {path.map((node, index) => (
                  <Breadcrumbs.Item key={node.enhet.id}>
                    <Breadcrumbs.Link asChild>
                      <button
                        type="button"
                        className={styles.pathButton}
                        aria-current={
                          index === path.length - 1 ? 'page' : undefined
                        }
                        onClick={() => setCurrentId(node.enhet.id)}
                      >
                        {getName(node.enhet, languageCode)}
                      </button>
                    </Breadcrumbs.Link>
                  </Breadcrumbs.Item>
                ))}
              </Breadcrumbs.List>
            </Breadcrumbs>
          )}

          {view === 'table' && (
            <OrganizationTable root={sortedRoot} onEdit={setEditingId} />
          )}
          {view !== 'table' && !inCase && (
            <div className={cn({ [styles.split]: inPanel })}>
              {tree}
              {inPanel && (
                <OrganizationPanel
                  enhet={selected.enhet}
                  onEdit={setEditingId}
                />
              )}
            </div>
          )}

          {nodes.length === 0 && (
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
          kind={<OrganizationKind />}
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

/** The nodes from `node` down to the one with the given id. */
function findPath(
  node: OrganizationNode,
  id: string,
): OrganizationNode[] | undefined {
  if (node.enhet.id === id) {
    return [node];
  }
  for (const child of node.children) {
    const path = findPath(child, id);
    if (path) {
      return [node, ...path];
    }
  }
  return undefined;
}

function OrganizationList({
  nodes,
  openId,
  inPanel,
  onToggle,
  onEdit,
  onDrill,
}: {
  nodes: ListNode[];
  openId: string | undefined;
  inPanel: boolean;
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
  onDrill: (id: string) => void;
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
            open={node.enhet.id === openId}
            inPanel={inPanel}
            onToggle={onToggle}
            onEdit={onEdit}
            subUnits={node.subUnits}
            onDrill={onDrill}
          />
          {node.children.length > 0 && (
            <OrganizationList
              nodes={node.children}
              openId={openId}
              inPanel={inPanel}
              onToggle={onToggle}
              onEdit={onEdit}
              onDrill={onDrill}
            />
          )}
        </li>
      ))}
    </ul>
  );
}

function OrganizationItem({
  enhet,
  open,
  inPanel,
  onToggle,
  onEdit,
  subUnits,
  onDrill,
}: {
  enhet: OrganizationNode['enhet'];
  open: boolean;
  inPanel: boolean;
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
  subUnits?: number;
  onDrill: (id: string) => void;
}) {
  const languageCode = useLanguageCode();
  const titleId = useId();
  const name = getName(enhet, languageCode);
  // Dummy units only structure the tree
  const expandable = enhet.enhetstype !== 'DUMMYENHET';
  const delegateFor = expandable ? titleId : undefined;

  return (
    <div className={cn(styles.item, { [styles.selected]: open })}>
      {/* Designsystemet delegates clicks on the node and the summary to the
          title button, so the whole row toggles it. */}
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
          {expandable ? (
            <button
              type="button"
              id={titleId}
              className={cn('ds-link', styles.itemTitle)}
              aria-expanded={inPanel ? undefined : open}
              aria-current={inPanel && open ? 'true' : undefined}
              onClick={() => onToggle(enhet.id)}
            >
              {name}
            </button>
          ) : (
            <span>{name}</span>
          )}
          {!!subUnits && (
            <button
              type="button"
              className={cn('ds-link', styles.drill)}
              onClick={() => onDrill(enhet.id)}
            >
              Underenheter ({subUnits})
              <ArrowRightIcon aria-hidden="true" />
            </button>
          )}
          {expandable && !inPanel && (
            <ChevronDownIcon className={styles.chevron} aria-hidden="true" />
          )}
        </div>

        {expandable && !inPanel && (
          <EinExpandable
            expanded={open}
            contentClassName={styles.expansionContent}
          >
            <OrganizationDetails enhet={enhet} />
            <OrganizationActions enhet={enhet} onEdit={onEdit} />
          </EinExpandable>
        )}
      </div>
    </div>
  );
}

/** The selected unit, beside the tree. */
function OrganizationPanel({
  enhet,
  onEdit,
}: {
  enhet: OrganizationNode['enhet'];
  onEdit: (id: string) => void;
}) {
  const languageCode = useLanguageCode();
  const headingId = useId();

  return (
    <section className={styles.panel} aria-labelledby={headingId}>
      <div className={styles.panelHeader}>
        <OrganizationMeta enhet={enhet} />
        <Heading level={2} data-size="xs" id={headingId}>
          {getName(enhet, languageCode)}
        </Heading>
      </div>
      {enhet.enhetstype !== 'DUMMYENHET' && (
        <>
          <OrganizationDetails enhet={enhet} />
          <OrganizationActions enhet={enhet} onEdit={onEdit} />
        </>
      )}
    </section>
  );
}

function OrganizationKind() {
  const t = useTranslation();

  return (
    <div className={cn(kindStyles.kind, styles.kind)}>
      <span className={kindStyles.kindIcon} aria-hidden="true">
        <Buildings3Icon />
      </span>
      <span className={kindStyles.kindLabel}>
        {t('admin.organization.label')}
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
  const fields = useOrganizationFields(enhet);
  const editable = enhet.enhetstype !== 'DUMMYENHET';

  return (
    <div className={styles.sidebar}>
      <OrganizationMeta enhet={enhet} />
      <EntityHeader
        title={getName(enhet, languageCode)}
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
