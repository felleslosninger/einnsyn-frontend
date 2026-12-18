export const adminRoutes = [
  {
    path: 'organization-hierarchy',
    translationKey: 'admin.organization.labelPlural',
  },
  { path: 'api-keys', translationKey: 'admin.apiKey.labelPlural' },
] as const;

export const adminHref = (enhetId: string, path: string) =>
  `/admin/${enhetId}/${path}`;

export const organizationOverviewHref = (
  enhetId: string,
  selectedId?: string,
) => {
  const href = adminHref(enhetId, 'organization-hierarchy');
  return selectedId ? `${href}?selected=${selectedId}` : href;
};

export const organizationEditHref = (enhetId: string, organizationId: string) =>
  adminHref(enhetId, `organization-hierarchy/${organizationId}`);

export const organizationLinksHref = (
  enhetId: string,
  organizationId: string,
) => `${organizationEditHref(enhetId, organizationId)}/links`;

export const organizationNewHref = (enhetId: string, parentId: string) =>
  `${organizationEditHref(enhetId, parentId)}/new`;
