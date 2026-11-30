'use client';

import { ArrowLeftIcon, MagnifyingGlassIcon } from '@navikt/aksel-icons';
import { useCallback, useRef, useState } from 'react';
import { EinLink } from '~/components/EinLink/EinLink';
import { useNavigation } from '~/components/NavigationProvider/NavigationProvider';
import EnhetSelector from '~/components/SearchField/EnhetSelector';
import useBreakpoint from '~/hooks/useBreakpoint';
import { useTranslation } from '~/hooks/useTranslation';
import { matchPath } from '~/lib/routing/pathname';
import cn from '~/lib/utils/className';
import { serializeParamList } from '~/lib/utils/paramList';
import { EinButton } from '../EinButton/EinButton';
import styles from './SearchField.module.scss';
import { SearchFieldClearButton } from './SearchFieldClearButton';
import { useSearchField } from './SearchFieldProvider';
import { StyledInput } from './StyledInput';

type SearchFieldProps = {
  className?: string;
};

export const SearchField = ({ className }: SearchFieldProps) => {
  const t = useTranslation();
  const containerRef = useRef<HTMLFormElement>(null);
  const {
    searchQuery,
    setSearchQuery,
    pushSearchQuery,
    backToSearchHref,
    searchTarget,
  } = useSearchField();
  const isMobileLayout = useBreakpoint('SM');
  const [activeContainer, setActiveContainer] = useState<string | undefined>(
    undefined,
  );

  const activateSearchQueryContainer = useCallback(() => {
    setActiveContainer('searchQuery');
  }, []);

  const activateEnhetSelectorContainer = useCallback(() => {
    setActiveContainer('enhetSelector');
  }, []);

  const deactivateContainer = useCallback(() => {
    setActiveContainer(undefined);
  }, []);

  const onSubmit = useCallback(
    (event: React.SubmitEvent<HTMLFormElement>) => {
      pushSearchQuery(searchQuery);
      event.preventDefault();
    },
    [searchQuery, pushSearchQuery],
  );

  const handleClear = useCallback(() => {
    setSearchQuery('');
  }, [setSearchQuery]);

  // The calendar is only filtered by enhet, so the enhet selector is all the
  // field holds there.
  const { optimisticPathname, optimisticSearchParams, replace } =
    useNavigation();
  const isCalendar = !!matchPath(optimisticPathname, '/calendar');

  const showClearButton =
    !backToSearchHref &&
    !!searchQuery &&
    (!activeContainer || activeContainer === 'searchQuery');

  // The magnifying glass is decorative, and dropped on mobile for space.
  const searchQueryIcon = !isMobileLayout && (
    <MagnifyingGlassIcon className={cn(styles.searchIcon)} aria-hidden="true" />
  );

  // On a page reached from a search the query is not this page's to show, so
  // the field's contents are the way back to it instead. Everything around them
  // — the pill, the enhet selector, the submit button — is unchanged, and still
  // acts on the remembered search.
  const searchQueryContent = backToSearchHref ? (
    <EinLink
      href={backToSearchHref}
      className={cn(styles.backToSearch)}
      unstyled
    >
      <ArrowLeftIcon
        className={cn(styles.backToSearchIcon)}
        aria-hidden="true"
      />
      <span className={cn(styles.backToSearchLabel)}>
        {t('search.backToResults')}
      </span>
    </EinLink>
  ) : (
    <>
      <StyledInput
        icon={searchQueryIcon}
        value={searchQuery}
        setValue={setSearchQuery}
        onFocus={activateSearchQueryContainer}
        onBlur={deactivateContainer}
        placeholder={t('search.placeholder')}
        name="q"
      />

      {showClearButton && (
        <SearchFieldClearButton
          className={styles.clearButton}
          label={t('search.clear')}
          onClick={handleClear}
        />
      )}
    </>
  );

  // On the calendar the selector filters the calendar, not the search behind it.
  const selectCalendarEnhet = useCallback(
    (next: string[]) => {
      const params = new URLSearchParams(optimisticSearchParams);
      const value = serializeParamList(next);
      if (value) {
        params.set('enhet', value);
      } else {
        params.delete('enhet');
      }
      replace(`${optimisticPathname}?${params}`, { scroll: false });
    },
    [optimisticPathname, optimisticSearchParams, replace],
  );

  const enhetSelector = (
    <EnhetSelector
      active={activeContainer === 'enhetSelector'}
      activate={activateEnhetSelectorContainer}
      close={deactivateContainer}
      onCommit={isCalendar ? selectCalendarEnhet : undefined}
    />
  );

  return (
    <form
      className={cn(styles.searchFieldContainer, className)}
      method="get"
      onSubmit={onSubmit}
      action={searchTarget.pathname}
      ref={containerRef}
    >
      {/* Include current query parameters as hidden inputs. On a detail page
          these come from the remembered search, so a no-JS submit lands back on
          the results rather than on `/oslo/sak/abc?q=…`. `q` travels in the
          textarea, except while the back link stands in for it. */}
      {Array.from(searchTarget.searchParams.entries()).map(
        ([key, value]) =>
          (key !== 'q' || !!backToSearchHref) && (
            <input key={key} type="hidden" name={key} value={value} />
          ),
      )}

      <div
        className={cn(styles.pillRow, {
          [styles.enhetOnly]: isCalendar,
          [styles.hasActiveContainer]:
            isMobileLayout && !isCalendar
              ? activeContainer === 'searchQuery'
              : activeContainer !== undefined,
        })}
      >
        <div
          className={cn(
            styles.searchQueryContainer,
            styles.searchInputContainer,
            styles.searchInputWithIcon,
            { [styles.activeContainer]: activeContainer === 'searchQuery' },
          )}
          inert={isCalendar}
        >
          <div
            className={cn(styles.expandableInputContainer)}
            data-styled-input-expandable="true"
          >
            {searchQueryContent}
          </div>
        </div>

        {(!isMobileLayout || isCalendar) && (
          <div
            className={cn(
              styles.enhetSelectorContainer,
              styles.searchInputContainer,
              { [styles.activeContainer]: activeContainer === 'enhetSelector' },
            )}
            data-enhet-selector-container="true"
          >
            <div className={cn(styles.expandableInputContainer)}>
              {enhetSelector}
            </div>
          </div>
        )}

        <div
          className={cn(styles.actionButtonContainer, {
            [styles.withBorder]: !!searchQuery,
          })}
          inert={isCalendar}
        >
          <EinButton
            variant="primary"
            type="submit"
            className={cn({ [styles.iconOnlySubmit]: isMobileLayout })}
            aria-label={isMobileLayout ? t('search.button') : undefined}
          >
            {isMobileLayout ? (
              <MagnifyingGlassIcon
                className={cn(styles.submitIcon)}
                aria-hidden="true"
              />
            ) : (
              t('search.button')
            )}
          </EinButton>
        </div>
      </div>

      {isMobileLayout && !isCalendar && (
        <div className={styles.enhetSelectorMobileRow}>{enhetSelector}</div>
      )}
    </form>
  );
};
