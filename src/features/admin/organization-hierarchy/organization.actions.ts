'use server';

import { EInnsynError, type Enhet } from '@digdir/einnsyn-sdk';
import { cachedApiClient } from '~/lib/api/api.server';
import { logger } from '~/lib/utils/logger';
import { type FieldErrors, parseOrganizationForm } from './organizationFields';

export type OrganizationActionState = {
  success?: boolean;
  errors?: FieldErrors;
  apiError?: string;
};

export async function getOrganizationAction(
  id: string,
): Promise<Enhet | undefined> {
  const apiClient = await cachedApiClient();
  return apiClient.enhet.get(id).catch((error) => {
    logger.warn('Failed to fetch organization', error);
    return undefined;
  });
}

export async function updateOrganizationAction(
  id: string,
  _previousState: OrganizationActionState,
  formData: FormData,
): Promise<OrganizationActionState> {
  const apiClient = await cachedApiClient();

  try {
    // The type decides which fields are required, so it isn't taken from the form
    const { enhetstype } = await apiClient.enhet.get(id);
    if (enhetstype === 'DUMMYENHET') {
      return { apiError: '' };
    }

    const { data, errors } = parseOrganizationForm(formData, enhetstype);
    if (Object.keys(errors).length > 0) {
      return { errors };
    }

    await apiClient.enhet.update(id, data);
    return { success: true };
  } catch (error) {
    logger.warn('Failed to update organization', error);
    return { apiError: error instanceof EInnsynError ? error.message : '' };
  }
}
