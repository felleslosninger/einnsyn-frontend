import 'server-only';

import { type Enhet, isEnhet } from '@digdir/einnsyn-sdk';
import type { Metadata } from 'next';
import { cache } from 'react';
import { cachedApiClient, undefinedOnApiError } from '~/lib/api/api.server';
import { getName } from '~/lib/enhet/enhet';
import { getSettings } from '~/lib/settings/settings.server';
import { getTranslateFunction } from '~/lib/translation/translation';
import { dateFormat } from '~/lib/utils/dateFormat';

export const getSaksmappe = cache(async (id: string) => {
  const apiClient = await cachedApiClient();
  return apiClient.saksmappe.get(id, {
    expand: ['administrativEnhetObjekt.parent.parent.parent.parent'],
  });
});

// "Sak 2026/123 — <enhet> — Journalført <dato>". A journalpost puts its type
// first and "Journalpostnr. 2026/123-4" in place of the saksnummer. Missing
// parts are left out.
export async function caseDescription({
  type,
  saksnummer,
  journalpostnummer,
  enhet,
  journaldato,
}: {
  type?: string;
  saksnummer?: string;
  journalpostnummer?: number;
  enhet?: Enhet | string;
  journaldato?: string;
}) {
  const { language } = await getSettings();
  const t = getTranslateFunction(language);
  return [
    type && t(`journalpost.type.${type}`),
    saksnummer &&
      (journalpostnummer === undefined
        ? `${t('saksmappe.label')} ${saksnummer}`
        : `${t('journalpost.number')} ${saksnummer}-${journalpostnummer}`),
    isEnhet(enhet) && getName(enhet, language).trim(),
    journaldato &&
      `${t('saksmappe.journalfoert')} ${dateFormat(journaldato, language)}`,
  ]
    .filter(Boolean)
    .join(' — ');
}

// offentligTittel, not the sensitive one: indexed metadata would outlive the
// API's 12-month search limit on sensitive titles.
export async function generateSaksmappeMetadata({
  params,
}: {
  params: Promise<{ saksmappe: string }>;
}): Promise<Metadata> {
  const { saksmappe: saksmappeId } = await params;
  const saksmappe = await getSaksmappe(saksmappeId).catch(undefinedOnApiError);
  if (!saksmappe) return {};
  return {
    title: saksmappe.offentligTittel,
    description: await caseDescription({
      saksnummer: saksmappe.saksnummer,
      enhet: saksmappe.administrativEnhetObjekt,
      journaldato: saksmappe.saksdato,
    }),
  };
}
