import type { EntityMetaItem } from '~/features/entities/common/EntityHeader';
import type { useTranslation } from '~/hooks/useTranslation';

/**
 * A moetemappe's or moetesak's `videoLink` as a field. Publisher-supplied, so
 * only http(s) becomes a link.
 */
export function videoLinkField(
  videoLink: string | undefined,
  t: ReturnType<typeof useTranslation>,
): EntityMetaItem | undefined {
  if (!videoLink || !/^https?:\/\//i.test(videoLink)) {
    return undefined;
  }
  return {
    label: t('common.videoRecording'),
    value: (
      // External, so a plain anchor rather than EinLink.
      <a href={videoLink} className="ds-link">
        {videoLink}
      </a>
    ),
  };
}
