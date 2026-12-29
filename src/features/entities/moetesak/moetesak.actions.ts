'use server';

import type { Moetesak, PaginatedList } from '@digdir/einnsyn-sdk';
import {
  MOETESAK_SORTS,
  parseSort,
} from '~/features/entities/common/registreringSort';
import { getMoetesakWindow } from './moetesak.server';

/** For a change of order, which the layout holding the list doesn't re-render for. */
export async function getMoetesakWindowAction(
  moetemappeId: string,
  moetesakId: string | undefined,
  sort: string,
): Promise<PaginatedList<Moetesak>> {
  return getMoetesakWindow(
    moetemappeId,
    moetesakId,
    parseSort(MOETESAK_SORTS, sort),
  );
}
