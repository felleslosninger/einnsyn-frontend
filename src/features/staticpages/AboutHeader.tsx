import HeaderTitle from '~/features/header/HeaderTitle';
import { getTranslator } from '~/lib/translation/translation.server';

export default async function AboutHeader() {
  const t = await getTranslator();
  return <HeaderTitle>{t('about.title')}</HeaderTitle>;
}
