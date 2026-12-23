'use server';

import type { Journalpost, PaginatedList } from '@digdir/einnsyn-sdk';
import {
  JOURNALPOST_SORTS,
  parseSort,
} from '~/features/entities/common/registreringSort';
import { getJournalpostWindow } from './journalpost.server';

/** For a change of order, which the layout holding the list doesn't re-render for. */
export async function getJournalpostWindowAction(
  saksmappeId: string,
  journalpostId: string | undefined,
  sort: string,
): Promise<PaginatedList<Journalpost>> {
  return getJournalpostWindow(
    saksmappeId,
    journalpostId,
    parseSort(JOURNALPOST_SORTS, sort),
  );
}
