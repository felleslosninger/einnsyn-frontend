'use client';

import {
  Divider,
  Heading,
  Paragraph,
  Search,
} from '@digdir/designsystemet-react';
import { useDeferredValue, useMemo, useState } from 'react';
import EinModal, {
  EinModalBody,
  EinModalHeader,
} from '~/components/EinModal/EinModal';
import { useNavigation } from '~/components/NavigationProvider/NavigationProvider';
import EntityPageLayout from '~/features/entities/common/EntityPageLayout';
import useBreakpoint from '~/hooks/useBreakpoint';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import pageStyles from '../organizationPage.module.scss';
import styles from './OrganizationHierarchy.module.scss';
import OrganizationList from './OrganizationList';
import { OrganizationKind, OrganizationSidebar } from './OrganizationSidebar';
import {
  filterTree,
  findNode,
  findParent,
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
  const navigation = useNavigation();
  const [filter, setFilter] = useState('');
  const deferredFilter = useDeferredValue(filter);
  const isLarge = useBreakpoint('LG');
  // Where the page is too narrow for the sidebar, the unit opens in a dialog
  const [dialogOpen, setDialogOpen] = useState(false);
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

  const handleDeleted = () => {
    setDialogOpen(false);
    const parent = findParent(root, selected.enhet.id);
    // With the organisation itself gone, its pages have nothing to show
    if (!parent) {
      navigation.push('/');
      return;
    }
    select(parent.enhet.id);
    navigation.refresh();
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
        sidebarSide="right"
        hideSidebarBelowLarge
        kind={<OrganizationKind enhet={selected.enhet} />}
        sidebar={
          <OrganizationSidebar node={selected} onDeleted={handleDeleted} />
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
          onSelect={(id) => {
            select(id);
            setDialogOpen(true);
          }}
        />
      </EntityPageLayout>

      <EinModal open={dialogOpen && !isLarge} setOpen={setDialogOpen}>
        <EinModalHeader title={t('admin.organization.label')} />
        <EinModalBody>
          <OrganizationSidebar node={selected} onDeleted={handleDeleted} />
        </EinModalBody>
      </EinModal>
    </div>
  );
}
