import 'server-only';

import type { Journalpost, PaginatedList } from '@digdir/einnsyn-sdk';
import { cache } from 'react';
import { getRegistreringWindow } from '~/features/entities/common/registreringWindow.server';
import { cachedApiClient } from '~/lib/api/api.server';

// Everything the open journalpost needs, so a row can open without a fetch.
export const LIST_EXPAND = [
  'skjerming',
  'korrespondansepart',
  'dokumentbeskrivelse.dokumentobjekt',
];
const DETAIL_EXPAND = [
  'administrativEnhetObjekt',
  'saksmappe',
  'dokumentbeskrivelse.dokumentobjekt',
  'korrespondansepart',
  'skjerming',
];

// Resolve a single journalpost with its full detail expand. Wrapped in
// `cache` so the layout's window fetch and the detail page share one request
// when both run in the same server render (a deep link).
const fetchJournalpostDetail = cache(
  async (journalpostId: string): Promise<Journalpost> => {
    const apiClient = await cachedApiClient();
    return apiClient.journalpost.get(journalpostId, { expand: DETAIL_EXPAND });
  },
);

export async function getJournalpost(
  journalpostId: string,
): Promise<Journalpost> {
  return fetchJournalpostDetail(journalpostId);
}

/** A saksmappe's journalposts, newest first, centered on `journalpostId`. */
export async function getJournalpostWindow(
  saksmappeId: string,
  journalpostId: string | undefined,
): Promise<PaginatedList<Journalpost>> {
  return getRegistreringWindow<Journalpost>({
    query: {
      saksmappe: [saksmappeId],
      entity: ['Journalpost'],
      sortBy: 'journalpostnummer',
      sortOrder: 'desc',
      expand: LIST_EXPAND,
    },
    activeId: journalpostId,
    fetchActive: fetchJournalpostDetail,
    sortValue: (journalpost) => journalpost.journalpostnummer,
  });
}
