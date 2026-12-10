import type { Enhet, EnhetRequest } from '@digdir/einnsyn-sdk';

export type EditableEnhetstype = Exclude<Enhet['enhetstype'], 'DUMMYENHET'>;

type TypeFields = {
  contact: boolean;
  innsynskravEpost: 'required' | 'optional' | false;
  enhetskode: boolean;
  orderSettings: boolean;
  teknisk: boolean;
};

const mainUnit: TypeFields = {
  contact: true,
  innsynskravEpost: 'required',
  enhetskode: false,
  orderSettings: true,
  teknisk: false,
};

const subUnit: TypeFields = {
  contact: true,
  innsynskravEpost: 'optional',
  enhetskode: true,
  orderSettings: false,
  teknisk: true,
};

/** Which fields the form has for each type. A hidden field is never sent. */
export const TYPE_FIELDS: Record<EditableEnhetstype, TypeFields> = {
  ADMINISTRATIVENHET: {
    ...subUnit,
    contact: false,
    innsynskravEpost: false,
  },
  AVDELING: subUnit,
  BYDEL: mainUnit,
  FYLKE: { ...mainUnit, teknisk: true },
  KOMMUNE: { ...mainUnit, teknisk: true },
  ORGAN: mainUnit,
  SEKSJON: subUnit,
  UTVALG: subUnit,
  VIRKSOMHET: { ...mainUnit, teknisk: true },
};

export type FieldError = 'required' | 'email' | 'phone';

export type FieldErrors = Partial<Record<keyof EnhetRequest, FieldError>>;

const emailPattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,16}$/i;
const phonePattern = /^\+?(\d| ){3,}$/;

/** The parts of a unit that are edited, and saved, one at a time. */
export type OrganizationSection = 'names' | 'contact' | 'other' | 'advanced';

/**
 * The update the submitted form describes, and what is wrong with it. With a
 * section, only its fields are read, so the others are left as they are.
 */
export function parseOrganizationForm(
  formData: FormData,
  type: EditableEnhetstype,
  section?: OrganizationSection,
): { data: Partial<EnhetRequest>; errors: FieldErrors } {
  const fields = TYPE_FIELDS[type];
  const data: Partial<EnhetRequest> = {};
  const errors: FieldErrors = {};
  const has = (part: OrganizationSection) => !section || section === part;

  const text = (
    name:
      | 'navn'
      | 'navnNynorsk'
      | 'navnEngelsk'
      | 'navnSami'
      | 'enhetskode'
      | 'kontaktpunktAdresse'
      | 'kontaktpunktEpost'
      | 'kontaktpunktTelefon'
      | 'innsynskravEpost',
    { required = true, pattern }: { required?: boolean; pattern?: RegExp } = {},
  ) => {
    const value = String(formData.get(name) ?? '').trim();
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
    if (fields.contact) {
      text('kontaktpunktEpost', { pattern: emailPattern });
      text('kontaktpunktTelefon', { pattern: phonePattern });
      text('kontaktpunktAdresse');
    }
    if (fields.innsynskravEpost) {
      text('innsynskravEpost', {
        required: fields.innsynskravEpost === 'required',
        pattern: emailPattern,
      });
    }
  }

  if (has('other')) {
    if (fields.enhetskode) {
      text('enhetskode');
    }
    const avsluttetDato = formData.get('avsluttetDato');
    if (typeof avsluttetDato === 'string' && avsluttetDato) {
      data.avsluttetDato = avsluttetDato;
    }
  }

  if (has('advanced')) {
    if (fields.orderSettings) {
      const version = formData.get('orderXmlVersjon');
      if (version) data.orderXmlVersjon = Number(version);
      data.skalKonvertereId = formData.has('skalKonvertereId');
      data.skalMottaKvittering = formData.has('skalMottaKvittering');
    }
    if (fields.teknisk) {
      data.teknisk = formData.has('teknisk');
    }
  }

  return { data, errors };
}
