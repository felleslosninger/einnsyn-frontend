'use server';

import { ConflictError, type EnhetRequest } from '@digdir/einnsyn-sdk';
import { cachedApiClient } from '~/lib/api/api.server';
import { logger } from '~/lib/utils/logger';
import {
  type FieldErrors,
  type OrganizationSection,
  parseNewOrganizationForm,
  parseOrganizationForm,
} from './organizationFields';

export type OrganizationActionState = {
  success?: boolean;
  /** The API refused the change, for a reason the fields don't show. */
  failed?: boolean;
  errors?: FieldErrors;
};

/** The fields the API can change, but not remove, by the section they are in. */
const KEPT_FIELDS: Partial<
  Record<OrganizationSection, ('orgnummer' | 'handteresAv' | 'avsluttetDato')[]>
> = {
  innsynskrav: ['orgnummer', 'handteresAv'],
  other: ['avsluttetDato'],
};

export async function updateOrganizationAction(
  id: string,
  section: OrganizationSection,
  _previousState: OrganizationActionState,
  formData: FormData,
): Promise<OrganizationActionState> {
  const apiClient = await cachedApiClient();

  try {
    const current = await apiClient.enhet.get(id);
    if (current.enhetstype === 'DUMMYENHET') {
      return { failed: true };
    }

    const { data, errors } = parseOrganizationForm(formData, section);
    for (const name of KEPT_FIELDS[section] ?? []) {
      if (current[name] && !data[name]) {
        errors[name] ??= 'cannotRemove';
      }
    }
    if (Object.keys(errors).length > 0) {
      return { errors };
    }

    await apiClient.enhet.update(id, data);
    return { success: true };
  } catch (error) {
    logger.error('Failed to update organization', error);
    if (error instanceof ConflictError) {
      return { errors: { orgnummer: 'orgnummerTaken' } };
    }
    return { failed: true };
  }
}

export async function addOrganizationAction(
  parentId: string,
  _previousState: OrganizationActionState & { id?: string },
  formData: FormData,
): Promise<OrganizationActionState & { id?: string }> {
  const { data, errors } = parseNewOrganizationForm(formData);
  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    const apiClient = await cachedApiClient();
    const enhet = await apiClient.enhet.addUnderenhet(
      parentId,
      data as EnhetRequest,
    );
    return { success: true, id: enhet.id };
  } catch (error) {
    logger.error('Failed to add organization', error);
    // The organisation number is the one value that has to be unique
    if (error instanceof ConflictError) {
      return { errors: { orgnummer: 'orgnummerTaken' } };
    }
    return { failed: true };
  }
}

export async function deleteOrganizationAction(
  id: string,
): Promise<OrganizationActionState> {
  try {
    const apiClient = await cachedApiClient();
    await apiClient.enhet.delete(id);
    return { success: true };
  } catch (error) {
    logger.error('Failed to delete organization', error);
    return { failed: true };
  }
}

export async function setOrganizationHiddenAction(
  id: string,
  hidden: boolean,
): Promise<OrganizationActionState> {
  try {
    const apiClient = await cachedApiClient();
    await apiClient.enhet.update(id, { skjult: hidden });
    return { success: true };
  } catch (error) {
    logger.error('Failed to change organization visibility', error);
    return { failed: true };
  }
}
