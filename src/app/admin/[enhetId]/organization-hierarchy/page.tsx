import { notFound } from 'next/navigation';
import { dummyOrganizations } from '~/features/admin/organization-hierarchy/dummyOrganizations';
import OrganizationHierarchy from '~/features/admin/organization-hierarchy/OrganizationHirerarchy';
import { getOrganizationTree } from '~/features/admin/organization-hierarchy/organizationTree.server';
import { cachedApiClient } from '~/lib/api/api.server';
import { cachedAuthInfo } from '~/lib/auth/auth.server';
import { logger } from '~/lib/utils/logger';

export default async function OrganizationHierarchyPage({
  params,
}: {
  params: Promise<{ enhetId: string }>;
}) {
  const authInfo = await cachedAuthInfo();
  if (authInfo?.type !== 'Enhet') {
    notFound();
  }

  const { enhetId } = await params;
  const apiClient = await cachedApiClient();

  const root = await apiClient.enhet
    .get(enhetId)
    .then(getOrganizationTree)
    .catch((error) => {
      logger.warn('Failed to fetch organization tree', error);
      notFound();
    });

  // TEMPORARY: remove together with `dummyOrganizations`
  if (process.env.NODE_ENV === 'development') {
    root.children.push(...dummyOrganizations);
  }

  return <OrganizationHierarchy root={root} />;
}
