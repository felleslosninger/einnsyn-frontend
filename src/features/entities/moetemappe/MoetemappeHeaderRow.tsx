import EntityHeaderRow from '~/features/entities/common/EntityHeaderRow';
import { getMoetemappe } from '~/features/entities/moetemappe/moetemappe.server';
import { getSettings } from '~/lib/settings/settings.server';
import { getTranslateFunction } from '~/lib/translation/translation';
import { dateFormat } from '~/lib/utils/dateFormat';
import { generateMoetemappeURL } from '~/lib/utils/urlGenerators';

/**
 * The header's second row on a moetemappe's routes. `getMoetemappe` is
 * React-cached, so this shares the moetemappe layout's fetch.
 */
export default async function MoetemappeHeaderRow({
  moetemappeId,
}: {
  moetemappeId: string;
}) {
  const [moetemappe, { language: languageCode }] = await Promise.all([
    getMoetemappe(moetemappeId),
    getSettings(),
  ]);
  const t = getTranslateFunction(languageCode);

  return (
    <EntityHeaderRow
      enhet={moetemappe.utvalgObjekt}
      current={{
        label: moetemappe.moetedato
          ? `${t('moetemappe.label')} ${dateFormat(moetemappe.moetedato, languageCode)}`
          : t('moetemappe.label'),
        href: generateMoetemappeURL(moetemappe, languageCode),
      }}
      followLabelKey="moetemappe.follow"
      languageCode={languageCode}
    />
  );
}
