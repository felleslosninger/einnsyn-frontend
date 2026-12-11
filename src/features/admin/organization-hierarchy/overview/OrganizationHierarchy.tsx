'use client';

import {
  Divider,
  Heading,
  Paragraph,
  Search,
} from '@digdir/designsystemet-react';
import { useDeferredValue, useMemo, useState } from 'react';
import EntityPageLayout from '~/features/entities/common/EntityPageLayout';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import pageStyles from '../organizationPage.module.scss';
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
  initialSelectedId,
}: {
  root: OrganizationNode;
  /** The unit selected when the page opens, as when coming back from editing. */
  initialSelectedId?: string;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
  const [filter, setFilter] = useState('');
  const deferredFilter = useDeferredValue(filter);
  const [selectedId, setSelectedId] = useState(
    initialSelectedId ?? root.enhet.id,
  );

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

  // Kept in the address, so that coming back to the page finds the same unit
  const select = (id: string) => {
    setSelectedId(id);
    window.history.replaceState(
      null,
      '',
      id === root.enhet.id ? window.location.pathname : `?selected=${id}`,
    );
  };

  return (
    <div className={pageStyles.page}>
      <div className="container-wrapper main-content">
        <div className="container-pre collapsible" />
        <div className="container">
          <div className={styles.header}>
            <Heading level={1} data-size="md">
              {t('admin.organization.labelPlural')}
            </Heading>
            <Paragraph className={styles.description}>
              {t('admin.organization.intro')}
            </Paragraph>
          </div>
          <Divider />
        </div>
        <div className="container-post" />
      </div>

      <EntityPageLayout
        contentAtKind
        kind={<OrganizationKind enhet={selected.enhet} />}
        sidebar={
          <OrganizationSidebar
            node={selected}
            isRoot={selected.enhet.id === root.enhet.id}
          />
        }
      >
        <Search className={styles.filter} data-size="sm">
          <Search.Input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label={t('admin.organization.filter')}
            placeholder={t('admin.organization.filter')}
          />
          <Search.Clear aria-label={t('search.clear')} />
        </Search>

        {root.children.length === 0 && (
          <Paragraph>{t('admin.organization.empty')}</Paragraph>
        )}

        <OrganizationList
          nodes={[visibleRoot]}
          search={deferredFilter}
          selectedId={selected.enhet.id}
          onSelect={select}
        />
      </EntityPageLayout>
    </div>
  );
}
