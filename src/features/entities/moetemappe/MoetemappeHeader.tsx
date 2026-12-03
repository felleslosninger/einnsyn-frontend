'use client';

import { isEnhet, type Moetemappe } from '@digdir/einnsyn-sdk';
import EnhetChain from '~/features/entities/common/EnhetChain';
import EntityHeader, {
  type EntityMetaItem,
} from '~/features/entities/common/EntityHeader';
import { videoLinkField } from '~/features/entities/moetemappe/videoLinkField';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { dateFormat, timeFormat } from '~/lib/utils/dateFormat';

/** Which of a moetemappe's fields the shared entity header shows, and in what order. */
export default function MoetemappeHeader({
  moetemappe,
}: {
  moetemappe: Moetemappe;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();

  const meta: EntityMetaItem[] = [];

  if (moetemappe.moetedato) {
    const date = dateFormat(moetemappe.moetedato, languageCode);
    const time = timeFormat(moetemappe.moetedato, languageCode);
    meta.push({
      label: t('moetemappe.moetedato'),
      // Midnight stands for a meeting without a time.
      value: time === '00:00' ? date : `${date}, ${time}`,
    });
  }

  if (moetemappe.moetested) {
    meta.push({
      label: t('moetemappe.moetested'),
      value: moetemappe.moetested,
    });
  }

  if (moetemappe.publisertDato) {
    meta.push({
      label: t('common.publishedAt'),
      value: dateFormat(moetemappe.publisertDato, languageCode),
    });
  }

  const utvalg = moetemappe.utvalgObjekt;
  if (isEnhet(utvalg)) {
    meta.push({
      label: t('saksmappe.publishedBy'),
      value: <EnhetChain enhet={utvalg} />,
    });
  }

  const video = videoLinkField(moetemappe.videoLink, t);
  if (video) {
    meta.push(video);
  }

  return <EntityHeader title={moetemappe.offentligTittel} meta={meta} />;
}
