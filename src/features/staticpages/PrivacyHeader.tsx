import HeaderTitle from '~/features/header/HeaderTitle';
import { getTranslator } from '~/lib/translation/translation.server';

export default async function PrivacyHeader() {
  const t = await getTranslator();
  return <HeaderTitle>{t('privacy.title')}</HeaderTitle>;
}
