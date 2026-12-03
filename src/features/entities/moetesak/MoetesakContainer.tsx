'use client';

import type { Moetesak } from '@digdir/einnsyn-sdk';
import RegistreringContent, {
  publishedFields,
  RegistreringNotFound,
} from '~/features/entities/common/RegistreringContent';
import { videoLinkField } from '~/features/entities/moetemappe/videoLinkField';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';

export default function MoetesakContainer({
  moetesak,
}: {
  moetesak: Moetesak | null;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();

  if (moetesak === null) {
    return (
      <RegistreringNotFound
        label={t('moetesak.label')}
        message={t('moetesak.notFound')}
      />
    );
  }

  const video = videoLinkField(moetesak.videoLink, t);
  const fields = [
    ...publishedFields(moetesak, t, languageCode),
    ...(video ? [video] : []),
  ];

  return (
    <RegistreringContent
      fields={fields}
      dokumentbeskrivelse={moetesak.dokumentbeskrivelse}
    />
  );
}
