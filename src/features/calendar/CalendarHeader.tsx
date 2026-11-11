'use client';

import { Dropdown, Heading, Switch } from '@digdir/designsystemet-react';
import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
} from '@navikt/aksel-icons';
import { useId, useRef } from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import { useTranslation } from '~/hooks/useTranslation';
import { capitalize } from '~/lib/utils/stringutils';
import styles from './Calendar.module.scss';
import {
  CALENDAR_VIEWS,
  type CalendarView,
  dayOfMonth,
  isoWeekOf,
  isValidDate,
  monthLabel,
  monthNumberAndYear,
  monthOf,
  weekdayOf,
} from './calendarHelpers';

export default function CalendarHeader({
  view,
  selectedDate,
  visibleMonth,
  weekends,
  onToday,
  onStep,
  onSelectDate,
  onSelectView,
  onToggleWeekends,
}: {
  view: CalendarView;
  selectedDate: string;
  // What the month view is scrolled to, which is not always the selected date.
  visibleMonth: number;
  weekends: boolean;
  onToday: () => void;
  onStep: (direction: -1 | 1) => void;
  onSelectDate: (date: string) => void;
  onSelectView: (view: CalendarView) => void;
  onToggleWeekends: () => void;
}) {
  const t = useTranslation();
  const viewMenuId = useId();
  const dateInputRef = useRef<HTMLInputElement>(null);

  const heading = (() => {
    switch (view) {
      case 'month':
        return monthLabel(t, visibleMonth);
      case 'week':
        return `${t('calendar.weekNumber', String(isoWeekOf(selectedDate)))}, ${monthLabel(t, monthOf(selectedDate))}`;
      case 'day':
        return capitalize(
          t(
            'date.weekdayDate',
            t(`date.weekdays.${weekdayOf(selectedDate)}`),
            String(dayOfMonth(selectedDate)),
            t(`date.months.${monthNumberAndYear(monthOf(selectedDate)).month}`),
          ),
        );
    }
  })();

  // Months run down the page, weeks and days along it.
  const PreviousIcon = view === 'month' ? ChevronUpIcon : ChevronLeftIcon;
  const NextIcon = view === 'month' ? ChevronDownIcon : ChevronRightIcon;

  return (
    <div className={styles.header}>
      <div className={styles.headerGroup}>
        <EinButton
          variant="tertiary"
          data-color="neutral"
          data-size="sm"
          onClick={onToday}
        >
          {t('common.today')}
        </EinButton>
        <EinButton
          variant="tertiary"
          icon
          data-color="neutral"
          data-size="sm"
          onClick={() => onStep(-1)}
        >
          <PreviousIcon aria-hidden="true" />
        </EinButton>
        <EinButton
          variant="tertiary"
          icon
          data-color="neutral"
          data-size="sm"
          onClick={() => onStep(1)}
        >
          <NextIcon aria-hidden="true" />
        </EinButton>
        <div className={styles.headingPicker}>
          <EinButton
            variant="tertiary"
            data-color="neutral"
            onClick={() => dateInputRef.current?.showPicker()}
          >
            <Heading level={2} data-size="xs" className={styles.heading}>
              {heading}
              <ChevronDownIcon aria-hidden="true" />
            </Heading>
          </EinButton>
          <input
            ref={dateInputRef}
            type="date"
            className={styles.hiddenDateInput}
            value={selectedDate}
            onChange={(event) =>
              isValidDate(event.target.value) &&
              onSelectDate(event.target.value)
            }
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
      </div>
      <div className={styles.headerGroup}>
        <EinButton
          variant="tertiary"
          data-color="neutral"
          data-size="sm"
          popoverTarget={viewMenuId}
          aria-label={t('calendar.viewOptions.selectView')}
        >
          <CalendarIcon aria-hidden="true" />
          {t(`calendar.viewOptions.${view}`)}
          <ChevronDownIcon aria-hidden="true" />
        </EinButton>
        <Dropdown id={viewMenuId} data-color="neutral">
          <Dropdown.List>
            {CALENDAR_VIEWS.map((option) => (
              <Dropdown.Item key={option}>
                <Dropdown.Button onClick={() => onSelectView(option)}>
                  {t(`calendar.viewOptions.${option}`)}
                </Dropdown.Button>
              </Dropdown.Item>
            ))}
          </Dropdown.List>
        </Dropdown>
        {view !== 'day' && (
          <Switch
            data-color="neutral"
            data-size="sm"
            label={t('calendar.viewOptions.displayWeekends')}
            checked={weekends}
            onChange={onToggleWeekends}
          />
        )}
      </div>
    </div>
  );
}
