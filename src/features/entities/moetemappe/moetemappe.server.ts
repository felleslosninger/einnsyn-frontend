import 'server-only';

import { cache } from 'react';
import { cachedApiClient } from '~/lib/api/api.server';

export const getMoetemappe = cache(async (id: string) => {
  const apiClient = await cachedApiClient();
  return apiClient.moetemappe.get(id, {
    expand: [
      'utvalgObjekt.parent.parent.parent.parent',
      'moetedokument.dokumentbeskrivelse.dokumentobjekt',
    ],
  });
});
