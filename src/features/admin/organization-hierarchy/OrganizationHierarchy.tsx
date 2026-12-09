'use client';

import { Paragraph, Search } from '@digdir/designsystemet-react';
import { useDeferredValue, useMemo, useState } from 'react';
import EntityPageLayout from '~/features/entities/common/EntityPageLayout';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import EditOrganizationModal from './EditOrganizationModal';
import styles from './OrganizationHierarchy.module.scss';
import OrganizationList from './OrganizationList';
import { OrganizationKind, OrganizationSidebar } from './OrganizationSidebar';
import {
  filterTree,
  findNode,
  type OrganizationNode,
  sortTree,
} from './organizationTree';

export default function OrganizationHierarchy({
  root,
}: {
  root: OrganizationNode;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
  const [filter, setFilter] = useState('');
  const deferredFilter = useDeferredValue(filter);
  const [selectedId, setSelectedId] = useState(root.enhet.id);
  const [editingId, setEditingId] = useState<string>();

  const [sortedRoot] = useMemo(
    () => sortTree([root], languageCode),
    [root, languageCode],
  );
  // The organisation itself stays, even when nothing matches
  const [visibleRoot = { ...sortedRoot, children: [] }] = filterTree(
    [sortedRoot],
    deferredFilter,
    languageCode,
  );
  // Looked up in the whole tree, so that a filter doesn't take it away
  const selected = findNode(root, selectedId) ?? root;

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

          <Search className={styles.filter}>
            <Search.Input
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label={t('admin.organization.filter')}
              placeholder={t('admin.organization.filter')}
            />
            <Search.Clear aria-label={t('search.clear')} />
          </Search>

          {visibleRoot.children.length === 0 && (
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

      <EntityPageLayout
        kind={<OrganizationKind enhet={selected.enhet} />}
        sidebar={
          <OrganizationSidebar enhet={selected.enhet} onEdit={setEditingId} />
        }
      >
        <OrganizationList
          root={visibleRoot}
          search={deferredFilter}
          selectedId={selected.enhet.id}
          onSelect={setSelectedId}
        />
      </EntityPageLayout>

      <EditOrganizationModal
        organizationId={editingId}
        onClose={() => setEditingId(undefined)}
      />
    </>
  );
}
