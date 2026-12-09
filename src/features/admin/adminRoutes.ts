export const adminRoutes = [
  { path: 'api-keys', translationKey: 'admin.apiKey.labelPlural' },
] as const;

export const adminHref = (enhetId: string, path: string) =>
  `/admin/${enhetId}/${path}`;
