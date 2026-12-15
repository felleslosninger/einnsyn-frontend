'use client';

import { ArrowsUpDownIcon } from '@navikt/aksel-icons';
import { EinDropdown } from '~/components/EinDropdown';
import { useOptimisticSearchParams } from '~/components/NavigationProvider/NavigationProvider';
import SortOptionLink from '~/components/SortOptionLink/SortOptionLink';
import { useSearchHref } from '~/hooks/useSearchHref';
import { useTranslation } from '~/hooks/useTranslation';
import {
  DEFAULT_SORT,
  isSortOption,
  SORT_OPTIONS,
  type SortOption,
} from '~/lib/routing/searchParams';
import styles from './SearchSortDropdown.module.scss';

export default function SearchSortDropdown({
  className,
}: {
  className?: string;
}) {
  const t = useTranslation();
  const searchParams = useOptimisticSearchParams();
  const searchHref = useSearchHref();

  const sortParam = searchParams?.get('sort');
  const currentSort = isSortOption(sortParam) ? sortParam : DEFAULT_SORT;
  const getSortUrl = (sortKey: SortOption) => searchHref({ sort: sortKey });

  return (
    <EinDropdown
      trigger={
        <span className={styles.sortTrigger}>
          <ArrowsUpDownIcon
            aria-hidden="true"
            focusable="false"
            className={styles.sortIcon}
          />
          {t('searchFilters.sorting')}
        </span>
      }
      preferredPosition={[
        'belowRight',
        'belowLeft',
        'rightTop',
        'leftTop',
        'right',
        'left',
        'below',
        'above',
      ]}
      className={className}
    >
      {SORT_OPTIONS.map((key) => (
        <SortOptionLink
          key={key}
          href={getSortUrl(key)}
          current={key === currentSort}
        >
          {t(`searchFilters.sortOptions.${key}`)}
        </SortOptionLink>
      ))}
    </EinDropdown>
  );
}
