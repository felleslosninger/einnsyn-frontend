import { notFound } from 'next/navigation';
import { OrganizationHierarchy } from '~/features/admin';
import { getOrganizationTree } from '~/features/admin/organization-hierarchy/overview/organizationTree.server';
import { cachedApiClient } from '~/lib/api/api.server';
import { cachedAuthInfo } from '~/lib/auth/auth.server';
import { logger } from '~/lib/utils/logger';
import { translatedTitleMetadata } from '~/lib/utils/translatedTitleMetadata.server';

export const generateMetadata = translatedTitleMetadata(
  'admin.organization.labelPlural',
);

export default async function OrganizationHierarchyPage({
  params,
  searchParams,
}: {
  params: Promise<{ enhetId: string }>;
  searchParams: Promise<{ selected?: string }>;
}) {
  const authInfo = await cachedAuthInfo();
  if (authInfo?.type !== 'Enhet') {
    notFound();
  }

  const { enhetId } = await params;
  const { selected } = await searchParams;
  const apiClient = await cachedApiClient();

  const root = await apiClient.enhet
    .get(enhetId)
    .then(getOrganizationTree)
    .catch((error) => {
      logger.warn('Failed to fetch organization tree', error);
      notFound();
    });

  return <OrganizationHierarchy root={root} initialSelectedId={selected} />;
}
