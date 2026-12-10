import { notFound } from 'next/navigation';
import { NewOrganization } from '~/features/admin';
import { cachedApiClient } from '~/lib/api/api.server';
import { cachedAuthInfo } from '~/lib/auth/auth.server';
import { logger } from '~/lib/utils/logger';
import { translatedTitleMetadata } from '~/lib/utils/translatedTitleMetadata.server';

export const generateMetadata = translatedTitleMetadata(
  'admin.organization.newSubUnit',
);

export default async function NewOrganizationPage({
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

  const parent = await apiClient.enhet.get(organizationId).catch((error) => {
    logger.warn('Failed to fetch organization', error);
    notFound();
  });
  // Dummy units only structure the tree, and nothing is added to them
  if (parent.enhetstype === 'DUMMYENHET') {
    notFound();
  }

  return <NewOrganization parent={parent} adminEnhetId={enhetId} />;
}
