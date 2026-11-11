import type { TrimmedEnhet } from '~/lib/enhet/enhet';

/**
 * A meeting as the calendar shows it. The API's meeting carries about twenty
 * fields and, expanded, two enhets with another twenty each; the calendar reads
 * these few, so only these reach the browser.
 */
export type CalendarMeeting = {
  id: string;
  slug?: string;
  moetedato: string;
  offentligTittel?: string;
  /** The utvalg holding the meeting, with its parent one level up. */
  utvalgObjekt: TrimmedEnhet | string;
};

/** A page of meetings, `next` leading to the rest. */
export type MeetingPage = {
  items: CalendarMeeting[];
  next?: string;
};
