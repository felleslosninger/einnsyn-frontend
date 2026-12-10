import assert from 'node:assert';
import { describe, test } from 'node:test';
import {
  parseNewOrganizationForm,
  parseOrganizationForm,
} from './organizationFields';

const form = (fields: Record<string, string>) => {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }
  return formData;
};

const names = {
  navn: 'Oppvekst',
  navnNynorsk: 'Oppvekst',
  navnEngelsk: 'Education',
  navnSami: 'Oahpahus',
};

const contact = {
  kontaktpunktEpost: 'post@eksempel.no',
  kontaktpunktTelefon: '+47 123 45 678',
  kontaktpunktAdresse: 'Rådhusgata 1',
};

describe('parseOrganizationForm', () => {
  test('a sub-unit needs its names, contact point and unit code', () => {
    const { data, errors } = parseOrganizationForm(
      form({ ...names, ...contact, enhetskode: 'OPPV' }),
      'AVDELING',
    );

    assert.deepStrictEqual(errors, {});
    assert.strictEqual(data.navn, 'Oppvekst');
    assert.strictEqual(data.enhetskode, 'OPPV');
    assert.strictEqual(data.kontaktpunktEpost, 'post@eksempel.no');
  });

  test('reports each missing required field', () => {
    const { errors } = parseOrganizationForm(form({}), 'AVDELING');

    assert.deepStrictEqual(errors, {
      navn: 'required',
      navnNynorsk: 'required',
      navnEngelsk: 'required',
      navnSami: 'required',
      kontaktpunktEpost: 'required',
      kontaktpunktTelefon: 'required',
      kontaktpunktAdresse: 'required',
      enhetskode: 'required',
    });
  });

  test('trims what was typed, so spaces alone count as missing', () => {
    const { data, errors } = parseOrganizationForm(
      form({ ...names, navn: '  Oppvekst  ', navnEngelsk: '   ' }),
      'ADMINISTRATIVENHET',
    );

    assert.strictEqual(data.navn, 'Oppvekst');
    assert.strictEqual(errors.navnEngelsk, 'required');
  });

  test('checks the e-mail address and the phone number', () => {
    const { errors } = parseOrganizationForm(
      form({
        ...names,
        ...contact,
        enhetskode: 'OPPV',
        kontaktpunktEpost: 'ikke-en-epost',
        kontaktpunktTelefon: 'ring meg',
      }),
      'AVDELING',
    );

    assert.deepStrictEqual(errors, {
      kontaktpunktEpost: 'email',
      kontaktpunktTelefon: 'phone',
    });
  });

  test('the e-mail for access requests is optional on a sub-unit, but checked', () => {
    const base = { ...names, ...contact, enhetskode: 'OPPV' };

    assert.deepStrictEqual(
      parseOrganizationForm(form(base), 'SEKSJON').errors,
      {},
    );
    assert.deepStrictEqual(
      parseOrganizationForm(
        form({ ...base, innsynskravEpost: 'feil' }),
        'SEKSJON',
      ).errors,
      { innsynskravEpost: 'email' },
    );
  });

  test('a main unit must have an e-mail for access requests, and no unit code', () => {
    const base = { ...names, ...contact, enhetskode: 'IKKE-SENDT' };
    const { data, errors } = parseOrganizationForm(form(base), 'KOMMUNE');

    assert.deepStrictEqual(errors, { innsynskravEpost: 'required' });
    assert.strictEqual('enhetskode' in data, false);
  });

  test('a main unit sends its order settings', () => {
    const { data, errors } = parseOrganizationForm(
      form({
        ...names,
        ...contact,
        innsynskravEpost: 'innsyn@eksempel.no',
        orderXmlVersjon: '2',
        skalKonvertereId: 'on',
      }),
      'KOMMUNE',
    );

    assert.deepStrictEqual(errors, {});
    assert.strictEqual(data.orderXmlVersjon, 2);
    assert.strictEqual(data.skalKonvertereId, true);
    // An unchecked box is not in the form, and means false
    assert.strictEqual(data.skalMottaKvittering, false);
  });

  test('leaves out the fields the type does not have', () => {
    const { data, errors } = parseOrganizationForm(
      form({
        ...names,
        ...contact,
        enhetskode: 'OPPV',
        innsynskravEpost: 'innsyn@eksempel.no',
      }),
      'ADMINISTRATIVENHET',
    );

    assert.deepStrictEqual(errors, {});
    assert.strictEqual('kontaktpunktEpost' in data, false);
    assert.strictEqual('innsynskravEpost' in data, false);
    assert.strictEqual(data.enhetskode, 'OPPV');
  });

  test('only sends an end date when there is one', () => {
    const base = { ...names, ...contact, enhetskode: 'OPPV' };

    assert.strictEqual(
      'avsluttetDato' in parseOrganizationForm(form(base), 'AVDELING').data,
      false,
    );
    assert.strictEqual(
      parseOrganizationForm(
        form({ ...base, avsluttetDato: '2026-12-31' }),
        'AVDELING',
      ).data.avsluttetDato,
      '2026-12-31',
    );
  });

  test('with a section, reads and checks only its fields', () => {
    const names_ = parseOrganizationForm(form(names), 'KOMMUNE', 'names');
    assert.deepStrictEqual(names_.errors, {});
    assert.deepStrictEqual(Object.keys(names_.data), Object.keys(names));

    // Saving another section must not untick the boxes it doesn't show
    const other = parseOrganizationForm(
      form({ avsluttetDato: '2026-12-31' }),
      'KOMMUNE',
      'other',
    );
    assert.deepStrictEqual(other.data, { avsluttetDato: '2026-12-31' });
  });
});

describe('parseNewOrganizationForm', () => {
  const unit = {
    ...names,
    ...contact,
    enhetstype: 'AVDELING',
    enhetskode: 'OPPV',
    innsynskravEpost: 'innsyn@eksempel.no',
    orgnummer: '999 999 999',
  };

  test('describes the new unit', () => {
    const { data, errors } = parseNewOrganizationForm(form(unit));

    assert.deepStrictEqual(errors, {});
    assert.strictEqual(data.enhetstype, 'AVDELING');
    assert.strictEqual(data.orgnummer, '999999999');
  });

  test('asks for a type first', () => {
    assert.deepStrictEqual(parseNewOrganizationForm(form({})).errors, {
      enhetstype: 'required',
    });
  });

  test('needs both e-mail addresses, even where editing does not', () => {
    const { errors } = parseNewOrganizationForm(
      form({
        ...names,
        enhetstype: 'ADMINISTRATIVENHET',
        enhetskode: 'OPPV',
        orgnummer: '999999999',
      }),
    );

    assert.deepStrictEqual(errors, {
      kontaktpunktEpost: 'required',
      innsynskravEpost: 'required',
    });
  });

  test('needs an organisation number of nine digits', () => {
    const { errors } = parseNewOrganizationForm(
      form({ ...unit, orgnummer: '12345' }),
    );

    assert.deepStrictEqual(errors, { orgnummer: 'orgnummer' });
  });

  test('the organisation number can be left out, and is then not sent', () => {
    const { data, errors } = parseNewOrganizationForm(
      form({ ...unit, orgnummer: '' }),
    );

    assert.deepStrictEqual(errors, {});
    assert.strictEqual('orgnummer' in data, false);
  });
});
