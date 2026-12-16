import 'server-only';

import EInnsynClient, { EInnsynError } from '@digdir/einnsyn-sdk';
import { cache } from 'react';
import { getAuth } from '~/lib/auth/authCookie.server';

// Service key for requests without user credentials. The SDK sends an apiKey
// instead of a jwt, so it must never be combined with a user's token.
const serviceApiKey = process.env.API_KEY || undefined;

export const getApiClient = async () => {
  const auth = await getAuth();
  const hasUserCredentials = !!(auth?.accessToken || auth?.apiKey);

  return new EInnsynClient({
    appInfo: 'eInnsyn frontend',
    baseUrl: process.env.API_URL,
    jwt: auth?.accessToken,
    apiKey: hasUserCredentials ? auth?.apiKey : serviceApiKey,
  });
};

export const cachedApiClient = cache(getApiClient);

// For process-wide caches: a shared cache entry must not carry per-user
// credentials, or it would leak auth across sessions.
export const getPublicApiClient = async () => {
  return new EInnsynClient({
    appInfo: 'eInnsyn frontend',
    baseUrl: process.env.API_URL,
    apiKey: serviceApiKey,
  });
};

export const cachedPublicApiClient = cache(getPublicApiClient);

// For `.catch`: an API error becomes undefined. Next's control-flow errors
// must propagate.
export const undefinedOnApiError = (error: unknown) => {
  if (error instanceof EInnsynError) return undefined;
  throw error;
};
