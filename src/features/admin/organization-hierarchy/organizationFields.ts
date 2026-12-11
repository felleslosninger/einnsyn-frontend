import type { Enhet, EnhetRequest } from '@digdir/einnsyn-sdk';

export type EditableEnhetstype = Exclude<Enhet['enhetstype'], 'DUMMYENHET'>;

/** The types a unit can have, apart from the dummy units that only give structure. */
export const ENHET_TYPES = [
  'ADMINISTRATIVENHET',
  'AVDELING',
  'BYDEL',
  'FYLKE',
  'KOMMUNE',
  'ORGAN',
  'SEKSJON',
  'UTVALG',
  'VIRKSOMHET',
] as const satisfies readonly EditableEnhetstype[];

export type FieldError =
  | 'required'
  | 'email'
  | 'phone'
  | 'orgnummer'
  | 'orgnummerTaken'
  | 'cannotRemove';

export type FieldErrors = Partial<Record<keyof EnhetRequest, FieldError>>;

const emailPattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,16}$/i;
const phonePattern = /^\+?(\d| ){3,}$/;

/** The unit's fields that are typed in. */
export type TextField =
  | 'navn'
  | 'navnNynorsk'
  | 'navnEngelsk'
  | 'navnSami'
  | 'enhetskode'
  | 'kontaktpunktAdresse'
  | 'kontaktpunktEpost'
  | 'kontaktpunktTelefon'
  | 'innsynskravEpost';

/** The parts of a unit that are edited, and saved, one at a time. */
export type OrganizationSection = 'names' | 'contact' | 'innsynskrav' | 'other';

/**
 * The update the submitted form describes, and what is wrong with it. With a
 * section, only its fields are read, so the others are left as they are.
 *
 * With eFormidling a unit must have an organisation number and an e-mail
 * address for access requests, and has settings for how requests are sent.
 */
export function parseOrganizationForm(
  formData: FormData,
  section?: OrganizationSection,
): { data: Partial<EnhetRequest>; errors: FieldErrors } {
  const data: Partial<EnhetRequest> = {};
  const errors: FieldErrors = {};
  const has = (part: OrganizationSection) => !section || section === part;
  const read = (name: string) => String(formData.get(name) ?? '').trim();

  const text = (
    name: TextField,
    { required = true, pattern }: { required?: boolean; pattern?: RegExp } = {},
  ) => {
    const value = read(name);
    data[name] = value;
    if (!value) {
      if (required) errors[name] = 'required';
    } else if (pattern && !pattern.test(value)) {
      errors[name] = pattern === phonePattern ? 'phone' : 'email';
    }
  };

  if (has('names')) {
    text('navn');
    text('navnNynorsk');
    text('navnEngelsk');
    text('navnSami');
  }

  if (has('contact')) {
    text('kontaktpunktEpost', { pattern: emailPattern });
    text('kontaktpunktTelefon', { pattern: phonePattern });
    text('kontaktpunktAdresse');
  }

  if (has('innsynskrav')) {
    const eFormidling = formData.has('eFormidling');
    data.eFormidling = eFormidling;
    text('innsynskravEpost', { required: eFormidling, pattern: emailPattern });

    // Often written in groups of three
    const orgnummer = read('orgnummer').replaceAll(' ', '');
    if (orgnummer) {
      data.orgnummer = orgnummer;
      if (!/^\d{9}$/.test(orgnummer)) {
        errors.orgnummer = 'orgnummer';
      }
    } else if (eFormidling) {
      errors.orgnummer = 'required';
    }

    const handteresAv = read('handteresAv');
    if (handteresAv) data.handteresAv = handteresAv;

    if (eFormidling) {
      const version = read('orderXmlVersjon');
      if (version) data.orderXmlVersjon = Number(version);
      data.skalKonvertereId = formData.has('skalKonvertereId');
      data.skalMottaKvittering = formData.has('skalMottaKvittering');
    }
  }

  if (has('other')) {
    text('enhetskode');
    const avsluttetDato = read('avsluttetDato');
    if (avsluttetDato) data.avsluttetDato = avsluttetDato;
  }

  return { data, errors };
}

const isType = (value: string): value is EditableEnhetstype =>
  (ENHET_TYPES as readonly string[]).includes(value);

/** The new unit the submitted form describes, and what is wrong with it. */
export function parseNewOrganizationForm(formData: FormData): {
  data: Partial<EnhetRequest>;
  errors: FieldErrors;
} {
  const type = String(formData.get('enhetstype') ?? '');
  if (!isType(type)) {
    return { data: {}, errors: { enhetstype: 'required' } };
  }

  const { data, errors } = parseOrganizationForm(formData);
  // Nothing to clear on a unit that doesn't exist yet
  if (!data.innsynskravEpost) delete data.innsynskravEpost;

  return { data: { enhetstype: type, ...data }, errors };
}
