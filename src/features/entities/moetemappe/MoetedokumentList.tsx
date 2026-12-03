'use client';

import { isMoetedokument, type Moetemappe } from '@digdir/einnsyn-sdk';
import {
  DocumentLink,
  splitDocuments,
} from '~/features/entities/common/RegistreringContent';
import { useTranslation } from '~/hooks/useTranslation';
import styles from './MoetedokumentList.module.scss';

/**
 * A moetemappe's own documents — the notice, the minutes — each linked by its
 * title, with any attachments under it.
 */
export default function MoetedokumentList({
  moetemappe,
}: {
  moetemappe: Moetemappe;
}) {
  const t = useTranslation();
  const moetedokumenter = (moetemappe.moetedokument ?? []).filter(
    isMoetedokument,
  );

  if (moetedokumenter.length === 0) {
    return null;
  }

  return (
    <section className={styles.moetedokumentList}>
      <h2 className="ds-heading" data-size="2xs">
        {t('moetemappe.documents')}
      </h2>
      <ul className={styles.list}>
        {moetedokumenter.map((moetedokument) => {
          const { documents, mainDocument } = splitDocuments(
            moetedokument.dokumentbeskrivelse,
          );
          // The main document carries the moetedokument's title; any other
          // document is listed below it.
          const primary = mainDocument ?? documents[0];
          const others = documents.filter((document) => document !== primary);

          return (
            <li key={moetedokument.id}>
              {primary ? (
                <DocumentLink
                  document={primary}
                  label={moetedokument.offentligTittel}
                />
              ) : (
                moetedokument.offentligTittel
              )}
              {others.length > 0 && (
                <ul className={styles.attachments}>
                  {others.map((document) => (
                    <li key={document.id}>
                      <DocumentLink document={document} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
