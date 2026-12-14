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
  const complete = { ...names, ...contact, enhetskode: 'OPPV' };

  test('needs the names, contact point and unit code', () => {
    assert.deepStrictEqual(parseOrganizationForm(form({})).errors, {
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
      'names',
    );

    assert.strictEqual(data.navn, 'Oppvekst');
    assert.deepStrictEqual(errors, { navnEngelsk: 'required' });
  });

  test('checks the e-mail addresses and the phone number', () => {
    const { errors } = parseOrganizationForm(
      form({
        ...complete,
        kontaktpunktEpost: 'ikke-en-epost',
        kontaktpunktTelefon: 'ring meg',
        innsynskravEpost: 'feil',
      }),
    );

    assert.deepStrictEqual(errors, {
      kontaktpunktEpost: 'email',
      kontaktpunktTelefon: 'phone',
      innsynskravEpost: 'email',
    });
  });

  test('without eFormidling, nothing about access requests is required', () => {
    const { data, errors } = parseOrganizationForm(form({}), 'innsynskrav');

    assert.deepStrictEqual(errors, {});
    assert.deepStrictEqual(data, { eFormidling: false, innsynskravEpost: '' });
  });

  test('with eFormidling, needs an organisation number and an e-mail', () => {
    const { errors } = parseOrganizationForm(
      form({ eFormidling: 'on' }),
      'innsynskrav',
    );

    assert.deepStrictEqual(errors, {
      innsynskravEpost: 'required',
      orgnummer: 'required',
    });
  });

  test('only sends an end date when there is one', () => {
    assert.strictEqual(
      'avsluttetDato' in parseOrganizationForm(form(complete)).data,
      false,
    );
    assert.strictEqual(
      parseOrganizationForm(form({ ...complete, avsluttetDato: '2026-12-31' }))
        .data.avsluttetDato,
      '2026-12-31',
    );
  });

  test('with a section, reads and checks only its fields', () => {
    const namesOnly = parseOrganizationForm(form(names), 'names');
    assert.deepStrictEqual(namesOnly.errors, {});
    assert.deepStrictEqual(Object.keys(namesOnly.data), Object.keys(names));

    // Saving another section must not turn off what it doesn't show
    const other = parseOrganizationForm(form({ enhetskode: 'OPPV' }), 'other');
    assert.deepStrictEqual(other.data, { enhetskode: 'OPPV' });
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

  test('asks for the type along with the other fields', () => {
    const { errors } = parseNewOrganizationForm(
      form({ ...unit, enhetstype: '', navn: '' }),
    );

    assert.deepStrictEqual(errors, {
      navn: 'required',
      enhetstype: 'required',
    });
  });

  test('asks for the same whatever the type', () => {
    const { errors } = parseNewOrganizationForm(
      form({ enhetstype: 'ADMINISTRATIVENHET' }),
    );

    assert.deepStrictEqual(Object.keys(errors), [
      ...Object.keys(names),
      ...Object.keys(contact),
      'enhetskode',
    ]);
  });

  test('with eFormidling, needs an organisation number and an e-mail', () => {
    const { errors } = parseNewOrganizationForm(
      form({
        ...unit,
        orgnummer: '',
        innsynskravEpost: '',
        eFormidling: 'on',
      }),
    );

    assert.deepStrictEqual(errors, {
      innsynskravEpost: 'required',
      orgnummer: 'required',
    });
  });

  test('without eFormidling, both can be left out, and are not sent', () => {
    const { data, errors } = parseNewOrganizationForm(
      form({ ...unit, orgnummer: '', innsynskravEpost: '' }),
    );

    assert.deepStrictEqual(errors, {});
    assert.strictEqual('orgnummer' in data, false);
    assert.strictEqual('innsynskravEpost' in data, false);
  });

  test('sends the eFormidling settings only with eFormidling', () => {
    const settings = { orderXmlVersjon: '2', skalKonvertereId: 'on' };
    const on = parseNewOrganizationForm(
      form({ ...unit, ...settings, eFormidling: 'on' }),
    ).data;
    const off = parseNewOrganizationForm(form({ ...unit, ...settings })).data;

    assert.strictEqual(on.eFormidling, true);
    assert.strictEqual(on.orderXmlVersjon, 2);
    assert.strictEqual(on.skalKonvertereId, true);
    assert.strictEqual(on.skalMottaKvittering, false);
    assert.strictEqual(off.eFormidling, false);
    assert.strictEqual('orderXmlVersjon' in off, false);
    assert.strictEqual('skalKonvertereId' in off, false);
  });

  test('needs an organisation number of nine digits', () => {
    const { errors } = parseNewOrganizationForm(
      form({ ...unit, orgnummer: '12345' }),
    );

    assert.deepStrictEqual(errors, { orgnummer: 'orgnummer' });
  });
});
