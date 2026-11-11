import { getEnhetSelection } from '~/lib/routing/searchParams';
import CalendarContainer from './CalendarContainer';
import { getMeetingsPage } from './calendar.server';
import {
  getDate,
  getInitialRanges,
  getView,
  rangeKey,
} from './calendarHelpers';

export async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string }>;
}) {
  const params = new URLSearchParams(await searchParams);
  const enhet = getEnhetSelection(undefined, params);

  // The first paint is the range the URL names, so the page never has to
  // scroll to it once it has loaded.
  const ranges = getInitialRanges(getView(params), getDate(params));
  const initialChunks = Object.fromEntries(
    await Promise.all(
      ranges.map(
        async (range) =>
          [rangeKey(range), await getMeetingsPage(enhet, range)] as const,
      ),
    ),
  );

  // Another filter is another calendar, so none of the old one's meetings stay.
  return (
    <CalendarContainer
      key={enhet.join(',')}
      enhet={enhet}
      initialChunks={initialChunks}
    />
  );
}
