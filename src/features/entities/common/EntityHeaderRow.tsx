import { type Enhet, isEnhet } from '@digdir/einnsyn-sdk';
import FollowLink from '~/features/entities/common/FollowLink';
import HeaderBar from '~/features/header/HeaderBar';
import HeaderBreadcrumbs, {
  type BreadcrumbItem,
} from '~/features/header/HeaderBreadcrumbs';
import { getAncestors, getEnhetIdentifier, getName } from '~/lib/enhet/enhet';
import { toLocalizedPath } from '~/lib/routing/pathname';
import type { LanguageCode } from '~/lib/translation/translation';

/**
 * The header's second row on a mappe's routes: the enhet trail down to the
 * mappe, plus the follow action pinned beside it.
 *
 * The trail ends at the mappe on a registrering's route too: a registrering
 * opens inline in the mappe's list, not as a page of its own.
 */
export default function EntityHeaderRow({
  enhet,
  current,
  followLabelKey,
  languageCode,
}: {
  enhet: Enhet | string | undefined;
  current: BreadcrumbItem;
  followLabelKey: string;
  languageCode: LanguageCode;
}) {
  const items: BreadcrumbItem[] = isEnhet(enhet)
    ? [...getAncestors(enhet), enhet].map((node) => ({
        label: getName(node, languageCode),
        href: toLocalizedPath(
          languageCode,
          '/[enhet]',
          getEnhetIdentifier(node),
        ),
      }))
    : [];

  return (
    <HeaderBar end={<FollowLink labelKey={followLabelKey} />}>
      <HeaderBreadcrumbs items={items} current={current} />
    </HeaderBar>
  );
}
