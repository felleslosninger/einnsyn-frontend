import { notFound } from 'next/navigation';
import { OrganizationLinks } from '~/features/admin';
import { cachedApiClient } from '~/lib/api/api.server';
import { cachedAuthInfo } from '~/lib/auth/auth.server';
import { logger } from '~/lib/utils/logger';
import { translatedTitleMetadata } from '~/lib/utils/translatedTitleMetadata.server';

export const generateMetadata = translatedTitleMetadata(
  'admin.organization.labelPlural',
);

export default async function OrganizationLinksPage({
  params,
}: {
  params: Promise<{ enhetId: string; organizationId: string }>;
}) {
  const authInfo = await cachedAuthInfo();
  if (authInfo?.type !== 'Enhet') {
    notFound();
  }

  const { enhetId, organizationId } = await params;
  const apiClient = await cachedApiClient();

  const enhet = await apiClient.enhet.get(organizationId).catch((error) => {
    logger.warn('Failed to fetch organization', error);
    notFound();
  });
  // Dummy units only structure the tree, and have no links
  if (enhet.enhetstype === 'DUMMYENHET') {
    notFound();
  }

  return <OrganizationLinks enhet={enhet} adminEnhetId={enhetId} />;
}
