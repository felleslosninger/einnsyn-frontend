'use client';

import type { Dokumentbeskrivelse, Dokumentobjekt } from '@digdir/einnsyn-sdk';
import { ExternalLinkIcon } from '@navikt/aksel-icons';
import { EinButton } from '~/components/EinButton/EinButton';
import type { EntityMetaItem } from '~/features/entities/common/EntityHeader';
import type { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import cn from '~/lib/utils/className';
import { dateFormat } from '~/lib/utils/dateFormat';
import { useFileURLGenerator } from '~/lib/utils/urlGenerators';
import styles from './RegistreringContent.module.scss';

/** The expanded documents of a `dokumentbeskrivelse` array, split by role. */
export function splitDocuments(
  dokumentbeskrivelse: readonly (Dokumentbeskrivelse | string)[] = [],
) {
  const documents = dokumentbeskrivelse.filter(
    (db): db is Dokumentbeskrivelse => typeof db !== 'string',
  );
  return {
    documents,
    mainDocument: documents.find((db) =>
      db.tilknyttetRegistreringSom.endsWith('hoveddokument'),
    ),
    attachments: documents.filter((db) =>
      db.tilknyttetRegistreringSom.endsWith('vedlegg'),
    ),
  };
}

/** "Published", and "Updated" when that is a different time. */
export function publishedFields(
  registrering: { publisertDato?: string; oppdatertDato?: string },
  t: ReturnType<typeof useTranslation>,
  languageCode: ReturnType<typeof useLanguageCode>,
): EntityMetaItem[] {
  const { publisertDato, oppdatertDato } = registrering;
  const fields: EntityMetaItem[] = [];
  if (publisertDato) {
    fields.push({
      label: t('common.publishedAt'),
      value: dateFormat(publisertDato, languageCode),
    });
  }
  if (oppdatertDato && oppdatertDato !== publisertDato) {
    fields.push({
      label: t('common.updatedAt'),
      value: dateFormat(oppdatertDato, languageCode),
    });
  }
  return fields;
}

/**
 * The open registrering in a mappe's list: its fields, then its documents.
 * No title, type or number here: this renders inline underneath the list row,
 * which already shows them.
 */
export default function RegistreringContent({
  fields,
  dokumentbeskrivelse,
  orderAccess = false,
}: {
  fields: readonly EntityMetaItem[];
  dokumentbeskrivelse?: readonly (Dokumentbeskrivelse | string)[];
  // Whether a missing file offers "order access"; only journalposts take
  // innsynskrav.
  orderAccess?: boolean;
}) {
  const t = useTranslation();
  const { documents, mainDocument, attachments } =
    splitDocuments(dokumentbeskrivelse);

  // Nothing to download — either there are no document descriptions at all, or
  // at least one has no expanded dokumentobjekt (no file). The user must request
  // access instead.
  const hasUndownloadableDocument =
    documents.length === 0 ||
    documents.some(
      (db) =>
        (db.dokumentobjekt ?? []).filter((dob) => typeof dob !== 'string')
          .length === 0,
    );

  return (
    <article className={styles.content} data-size="sm">
      <dl className={styles.fields}>
        {fields.map(({ label, value }) => (
          <div key={label} className={styles.field}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {orderAccess && hasUndownloadableDocument && (
        // TODO: wire up the "order access" flow.
        <div className={styles.orderAccess}>
          <EinButton style="secondary">
            {t('journalpost.orderAccess')}
          </EinButton>
        </div>
      )}

      {mainDocument && (
        <section className={styles.documentSection}>
          <h3 className={styles.documentSectionHeading}>
            {t('journalpost.mainDocument')}
          </h3>
          <ul className={styles.documentList}>
            <DocumentItem document={mainDocument} />
          </ul>
        </section>
      )}

      {attachments.length > 0 && (
        <section className={styles.documentSection}>
          <h3 className={styles.documentSectionHeading}>
            {`${t('journalpost.attachmentPlural')} (${attachments.length})`}
          </h3>
          <ul className={styles.documentList}>
            {attachments.map((attachment) => (
              <DocumentItem key={attachment.id} document={attachment} />
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

/** The open row's state when its registrering failed to load. */
export function RegistreringNotFound({
  label,
  message,
}: {
  label: string;
  message: string;
}) {
  return (
    <>
      <div>{label}</div>
      <h2 className="ds-heading">{message}</h2>
    </>
  );
}

function DocumentItem({ document }: { document: Dokumentbeskrivelse }) {
  return (
    <li className={styles.documentItem}>
      <DocumentLink document={document} />
    </li>
  );
}

/**
 * A document as a link to its file, or as plain text when it has none.
 * `label` stands in for the document's own title.
 */
export function DocumentLink({
  document,
  label = document.tittel,
}: {
  document: Dokumentbeskrivelse;
  label?: string;
}) {
  const generateFileURL = useFileURLGenerator();
  const primary = (document.dokumentobjekt ?? []).find(
    (dob): dob is Dokumentobjekt => typeof dob !== 'string',
  );

  return primary ? (
    // Cross-origin download, so a plain anchor rather than EinLink.
    <a
      href={generateFileURL(primary)}
      className={cn('ds-link', styles.documentLink)}
    >
      {label}
      {/* Word joiner in a nowrap span: the icon never wraps onto a line alone. */}
      <span className={styles.documentLinkIcon}>
        {'\u2060'}
        <ExternalLinkIcon aria-hidden="true" />
      </span>
    </a>
  ) : (
    <span className={styles.documentItemTitle}>{label}</span>
  );
}
