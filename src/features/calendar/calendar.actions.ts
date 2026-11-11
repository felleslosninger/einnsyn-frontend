'use server';

import { getMeetingsPage, getNextMeetingsPage } from './calendar.server';
import { isValidDate } from './calendarHelpers';
import type { MeetingPage } from './calendarMeeting';

// A month is the longest stretch the calendar asks for.
const MAX_RANGE_DAYS = 62;

export async function fetchMeetingsAction(
  enhet: string[],
  from: string,
  to: string,
): Promise<MeetingPage> {
  const days = (Date.parse(to) - Date.parse(from)) / (24 * 60 * 60 * 1000);
  if (
    !isValidDate(from) ||
    !isValidDate(to) ||
    days < 0 ||
    days > MAX_RANGE_DAYS
  ) {
    throw new Error('Invalid date range');
  }
  return await getMeetingsPage(enhet, { from, to });
}

export async function fetchNextMeetingsAction(
  cursor: string,
): Promise<MeetingPage> {
  return await getNextMeetingsPage(cursor);
}
