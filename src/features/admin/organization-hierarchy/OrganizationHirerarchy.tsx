'use client';

import {
  Details,
  DetailsContent,
  DetailsSummary,
  Paragraph,
  Search,
  Tag,
} from '@digdir/designsystemet-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { getName } from '~/lib/enhet/enhet';
import styles from './OrganizationHierarchy.module.scss';
import {
  filterTree,
  type OrganizationNode,
  sortTree,
} from './organizationTree';

// A shorter filter matches too much to be worth expanding the whole tree for.
const EXPAND_FILTER_LENGTH = 4;

export default function OrganizationHierarchy({
  root,
}: {
  root: OrganizationNode;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
  const [filter, setFilter] = useState('');
  const deferredFilter = useDeferredValue(filter);

  const sorted = useMemo(
    () => sortTree(root.children, languageCode),
    [root, languageCode],
  );
  const nodes = filterTree(sorted, deferredFilter, languageCode);
  const expandAll = deferredFilter.trim().length >= EXPAND_FILTER_LENGTH;

  return (
    <div className="container-wrapper main-content">
      <div className="container-pre collapsible" />
      <div className="container">
        <h1 className="ds-heading" data-size="lg">
          {t('admin.organization.heading', getName(root.enhet, languageCode))}
        </h1>

        <Search className={styles.filter}>
          <Search.Input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label={t('admin.organization.filter')}
            placeholder={t('admin.organization.filter')}
          />
          <Search.Clear aria-label={t('search.clear')} />
        </Search>

        {nodes.length > 0 ? (
          // Remounted when `expandAll` flips, to reset which nodes are open.
          <OrganizationList
            key={String(expandAll)}
            nodes={nodes}
            expandAll={expandAll}
          />
        ) : (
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
  );
}

function OrganizationList({
  nodes,
  expandAll,
}: {
  nodes: OrganizationNode[];
  expandAll: boolean;
}) {
  return (
    <ul className={styles.list}>
      {nodes.map((node) => (
        <li key={node.enhet.id}>
          {node.children.length > 0 ? (
            <Details defaultOpen={expandAll}>
              <DetailsSummary>
                <OrganizationName enhet={node.enhet} />
              </DetailsSummary>
              <DetailsContent>
                <OrganizationList nodes={node.children} expandAll={expandAll} />
              </DetailsContent>
            </Details>
          ) : (
            <div className={styles.leaf}>
              <OrganizationName enhet={node.enhet} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function OrganizationName({ enhet }: { enhet: OrganizationNode['enhet'] }) {
  const t = useTranslation();
  const languageCode = useLanguageCode();

  return (
    <span className={styles.name}>
      {getName(enhet, languageCode)}
      {enhet.skjult && (
        <Tag data-color="neutral" data-size="sm">
          {t('admin.organization.hidden')}
        </Tag>
      )}
    </span>
  );
}
