import type { SearchParameters } from '@digdir/einnsyn-sdk';

/** The URL param a mappe page's list order is read from. */
export const SORT_PARAM = 'sort';

/** An order of a mappe's registreringer, as /search takes it. */
export type RegistreringSort = Readonly<{
  sortBy: NonNullable<SearchParameters['sortBy']>;
  sortOrder: 'asc' | 'desc';
}>;

/** A list's orders by their URL value, the default first. */
export type RegistreringSorts<S extends string = string> = Readonly<
  Record<S, RegistreringSort>
>;

// Only fields whose /search cursor value can be read off the registrering
// itself: a window opening on a registrering starts from its cursor. Title and
// party name cursors are normalized keywords, so they can't.
export const JOURNALPOST_SORTS = {
  journalpostnummerDesc: { sortBy: 'journalpostnummer', sortOrder: 'desc' },
  journalpostnummerAsc: { sortBy: 'journalpostnummer', sortOrder: 'asc' },
  dokumentetsDatoDesc: { sortBy: 'dokumentetsDato', sortOrder: 'desc' },
  dokumentetsDatoAsc: { sortBy: 'dokumentetsDato', sortOrder: 'asc' },
  journaldatoDesc: { sortBy: 'journaldato', sortOrder: 'desc' },
  journaldatoAsc: { sortBy: 'journaldato', sortOrder: 'asc' },
} as const satisfies RegistreringSorts;
export type JournalpostSort = keyof typeof JOURNALPOST_SORTS;

// Agenda order first. A meeting's moetesaker share its date, so the number is
// the only order worth offering.
export const MOETESAK_SORTS = {
  moetesakssekvensnummerAsc: { sortBy: 'sakssekvensnummer', sortOrder: 'asc' },
  moetesakssekvensnummerDesc: {
    sortBy: 'sakssekvensnummer',
    sortOrder: 'desc',
  },
} as const satisfies RegistreringSorts;
export type MoetesakSort = keyof typeof MOETESAK_SORTS;

export function defaultSort<S extends string>(sorts: RegistreringSorts<S>): S {
  return Object.keys(sorts)[0] as S;
}

/** The order a URL value names, or the default. */
export function parseSort<S extends string>(
  sorts: RegistreringSorts<S>,
  value: unknown,
): S {
  return typeof value === 'string' && Object.hasOwn(sorts, value)
    ? (value as S)
    : defaultSort(sorts);
}
