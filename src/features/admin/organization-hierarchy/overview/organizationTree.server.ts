import 'server-only';

import type { Enhet } from '@digdir/einnsyn-sdk';
import { cachedApiClient } from '~/lib/api/api.server';
import { toTrimmedEnhet } from '~/lib/enhet/enhet';
import type { OrganizationNode } from './organizationTree';

/**
 * The enhet and everything below it, read straight from the API so that changes
 * show up at once. Only enhets that have sub-units cost a request.
 */
export async function getOrganizationTree(
  enhet: Enhet,
): Promise<OrganizationNode> {
  const underenhets: Enhet[] = [];
  if (enhet.underenhet?.length) {
    const apiClient = await cachedApiClient();
    const page = await apiClient.enhet.listUnderenhet(enhet.id);
    for await (const underenhet of apiClient.iterate(page)) {
      underenhets.push(underenhet);
    }
  }

  return {
    enhet: {
      ...toTrimmedEnhet(enhet),
      skjult: enhet.skjult,
      avsluttetDato: enhet.avsluttetDato,
      enhetskode: enhet.enhetskode,
      eFormidling: enhet.eFormidling,
      innsynskravEpost: enhet.innsynskravEpost,
      kontaktpunktEpost: enhet.kontaktpunktEpost,
      kontaktpunktTelefon: enhet.kontaktpunktTelefon,
      kontaktpunktAdresse: enhet.kontaktpunktAdresse,
    },
    children: await Promise.all(underenhets.map(getOrganizationTree)),
  };
}
