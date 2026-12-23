'use client';

import {
  type Dokumentbeskrivelse,
  isMoetedokument,
  type Moetedokument,
  type Moetemappe,
} from '@digdir/einnsyn-sdk';
import {
  DocumentLink,
  splitDocuments,
} from '~/features/entities/common/RegistreringContent';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import styles from './MoetedokumentList.module.scss';

// The labelled types, in meeting order. Any other type (free text in the API,
// e.g. `…/møtedokumentregistreringstype_annet`) is "other" and sorts last.
const TYPE_ORDER = ['innkalling', 'tilleggsinnkalling', 'protokoll'];

/**
 * A moetemappe's own documents, one group per moetedokument labelled by its
 * type: the main document first, then its attachments.
 */
export default function MoetedokumentList({
  moetemappe,
}: {
  moetemappe: Moetemappe;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
  const moetedokumenter = (moetemappe.moetedokument ?? []).filter(
    isMoetedokument,
  );

  if (moetedokumenter.length === 0) {
    return null;
  }

  const collator = new Intl.Collator(languageCode, { numeric: true });
  const groups = moetedokumenter
    .map((moetedokument) => ({
      moetedokument,
      type: typeKey(moetedokument),
      documents: orderDocuments(moetedokument, collator),
    }))
    .sort((a, b) => typeRank(a.type) - typeRank(b.type));

  return (
    <section className={styles.moetedokumentList}>
      <h2 className="ds-heading" data-size="2xs">
        {t('moetemappe.documents')}
      </h2>
      {groups.map(({ moetedokument, type, documents }) => {
        return (
          <section key={moetedokument.id} className={styles.group}>
            <h3 className={styles.groupLabel}>
              {t(
                `moetemappe.documentType.${TYPE_ORDER.includes(type) ? type : 'other'}`,
              )}
            </h3>
            <ul className={styles.list}>
              {documents.length > 0 ? (
                documents.map((document) => (
                  <li key={document.id}>
                    <DocumentLink document={document} />
                  </li>
                ))
              ) : (
                <li>{moetedokument.offentligTittel}</li>
              )}
            </ul>
          </section>
        );
      })}
    </section>
  );
}

/** The last segment of a Noark IRI (`…/arkivstruktur/protokoll`), or the raw value. */
function typeKey(moetedokument: Moetedokument) {
  return (moetedokument.moetedokumenttype.split('/').pop() ?? '').toLowerCase();
}

function typeRank(type: string) {
  const rank = TYPE_ORDER.indexOf(type);
  return rank === -1 ? TYPE_ORDER.length : rank;
}

/** The main document, then the rest by title ("Vedlegg 2" before "Vedlegg 10"). */
function orderDocuments(
  moetedokument: Moetedokument,
  collator: Intl.Collator,
): Dokumentbeskrivelse[] {
  const { documents, mainDocument } = splitDocuments(
    moetedokument.dokumentbeskrivelse,
  );
  const rest = documents
    .filter((document) => document !== mainDocument)
    .sort((a, b) => collator.compare(a.tittel ?? '', b.tittel ?? ''));
  return mainDocument ? [mainDocument, ...rest] : rest;
}
