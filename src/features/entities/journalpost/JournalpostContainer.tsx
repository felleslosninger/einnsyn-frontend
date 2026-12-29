'use client';

import {
  isSaksmappe,
  isSkjerming,
  type Journalpost,
} from '@digdir/einnsyn-sdk';
import type { EntityMetaItem } from '~/features/entities/common/EntityHeader';
import RegistreringContent, {
  publishedFields,
  RegistreringNotFound,
} from '~/features/entities/common/RegistreringContent';
import { getParties } from '~/features/entities/journalpost/Korrespondansepart';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { dateFormat } from '~/lib/utils/dateFormat';
import { PartyList } from './PartyList';

export default function JournalpostContainer({
  journalpost,
}: {
  journalpost: Journalpost | null;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();

  if (journalpost === null) {
    return (
      <RegistreringNotFound
        label={t('journalpost.label')}
        message={t('journalpost.notFound')}
      />
    );
  }

  const senders = getParties(journalpost, 'avsender');
  const receivers = getParties(journalpost, 'mottaker');
  const saksnummer = isSaksmappe(journalpost.saksmappe)
    ? journalpost.saksmappe.saksnummer
    : undefined;

  const fields: EntityMetaItem[] = [];
  if (senders.length > 0) {
    fields.push({
      label: t('journalpost.from'),
      value: <PartyList parties={senders} type="avsender" />,
    });
  }
  if (receivers.length > 0) {
    fields.push({
      label: t('journalpost.to'),
      value: <PartyList parties={receivers} type="mottaker" />,
    });
  }
  if (journalpost.dokumentetsDato) {
    fields.push({
      label: t('journalpost.docDate'),
      value: dateFormat(journalpost.dokumentetsDato, languageCode),
    });
  }
  if (journalpost.journaldato) {
    fields.push({
      label: t('saksmappe.journalfoert'),
      value: dateFormat(journalpost.journaldato, languageCode),
    });
  }
  fields.push(...publishedFields(journalpost, t, languageCode));
  if (saksnummer) {
    fields.push({
      label: t('journalpost.number'),
      value: `${saksnummer}-${journalpost.journalpostnummer}`,
    });
  }
  if (
    isSkjerming(journalpost.skjerming) &&
    journalpost.skjerming.skjermingshjemmel
  ) {
    fields.push({
      label: t('journalpost.legalBasis'),
      value: journalpost.skjerming.skjermingshjemmel,
    });
  }

  return (
    <RegistreringContent
      fields={fields}
      dokumentbeskrivelse={journalpost.dokumentbeskrivelse}
      orderAccess
    />
  );
}
