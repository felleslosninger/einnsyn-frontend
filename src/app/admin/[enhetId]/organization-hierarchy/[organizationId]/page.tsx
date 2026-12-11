import { notFound } from 'next/navigation';
import { EditOrganization } from '~/features/admin';
import { cachedApiClient } from '~/lib/api/api.server';
import { cachedAuthInfo } from '~/lib/auth/auth.server';
import { logger } from '~/lib/utils/logger';
import { translatedTitleMetadata } from '~/lib/utils/translatedTitleMetadata.server';

export const generateMetadata = translatedTitleMetadata(
  'admin.organization.editTitle',
);

export default async function EditOrganizationPage({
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

  const enhet = await apiClient.enhet
    .get(organizationId, { expand: ['handteresAv'] })
    .catch((error) => {
      logger.warn('Failed to fetch organization', error);
      notFound();
    });
  // Dummy units only structure the tree, and have nothing to change
  if (enhet.enhetstype === 'DUMMYENHET') {
    notFound();
  }

  return (
    <EditOrganization
      enhet={enhet}
      type={enhet.enhetstype}
      adminEnhetId={enhetId}
    />
  );
}
