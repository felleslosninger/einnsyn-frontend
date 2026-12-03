import EntityHeaderRow from '~/features/entities/common/EntityHeaderRow';
import { getSaksmappe } from '~/features/entities/saksmappe/saksmappe.server';
import { getSettings } from '~/lib/settings/settings.server';
import { getTranslateFunction } from '~/lib/translation/translation';
import { generateSaksmappeURL } from '~/lib/utils/urlGenerators';

/**
 * The header's second row on a saksmappe's routes. `getSaksmappe` is
 * React-cached, so this shares the saksmappe layout's fetch.
 */
export default async function SaksmappeHeaderRow({
  saksmappeId,
}: {
  saksmappeId: string;
}) {
  const [saksmappe, { language: languageCode }] = await Promise.all([
    getSaksmappe(saksmappeId),
    getSettings(),
  ]);
  const t = getTranslateFunction(languageCode);

  return (
    <EntityHeaderRow
      enhet={saksmappe.administrativEnhetObjekt}
      current={{
        label: `${t('saksmappe.label')} ${saksmappe.saksnummer}`,
        href: generateSaksmappeURL(saksmappe, languageCode),
      }}
      followLabelKey="saksmappe.follow"
      languageCode={languageCode}
    />
  );
}
