import 'server-only';

import type { Moetesak, PaginatedList } from '@digdir/einnsyn-sdk';
import { cache } from 'react';
import { getRegistreringWindow } from '~/features/entities/common/registreringWindow.server';
import { cachedApiClient } from '~/lib/api/api.server';

// Everything the open moetesak needs, so a row can open without a fetch.
const EXPAND = ['dokumentbeskrivelse.dokumentobjekt'];

// Wrapped in `cache` so the layout's window fetch and the detail page share
// one request when both run in the same server render (a deep link).
const fetchMoetesakDetail = cache(
  async (moetesakId: string): Promise<Moetesak> => {
    const apiClient = await cachedApiClient();
    return apiClient.moetesak.get(moetesakId, { expand: EXPAND });
  },
);

export async function getMoetesak(moetesakId: string): Promise<Moetesak> {
  return fetchMoetesakDetail(moetesakId);
}

/** A moetemappe's moetesaker in agenda order, centered on `moetesakId`. */
export async function getMoetesakWindow(
  moetemappeId: string,
  moetesakId: string | undefined,
): Promise<PaginatedList<Moetesak>> {
  return getRegistreringWindow<Moetesak>({
    query: {
      moetemappe: [moetemappeId],
      entity: ['Moetesak'],
      // Sorts a moetesak by its moetesakssekvensnummer.
      sortBy: 'sakssekvensnummer',
      sortOrder: 'asc',
      expand: EXPAND,
    },
    activeId: moetesakId,
    fetchActive: fetchMoetesakDetail,
    sortValue: (moetesak) => moetesak.moetesakssekvensnummer,
  });
}
