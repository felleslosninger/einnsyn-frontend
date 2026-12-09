// TEMPORARY: fake sub-units for trying out the design. Remove before committing.
import type { OrganizationNode } from './organizationTree';

// Every third unit lacks the optional fields, to show how gaps look
const contactInfo = (navn: string) =>
  navn.length % 3 === 0
    ? {}
    : {
        enhetskode: navn.slice(0, 4).toUpperCase(),
        innsynskravEpost: 'innsyn@eksempel.kommune.no',
        kontaktpunktEpost: 'post@eksempel.kommune.no',
        kontaktpunktTelefon: '12 34 56 78',
        kontaktpunktAdresse: 'Rådhusgata 1, 0000 Eksempelby',
      };

const unit = (
  navn: string,
  enhetstype: OrganizationNode['enhet']['enhetstype'],
  children: OrganizationNode[] = [],
  skjult = false,
): OrganizationNode => ({
  enhet: {
    id: `dummy-${navn}`,
    navn,
    orgnummer: '999999999',
    enhetstype,
    skjult,
    ...contactInfo(navn),
    avsluttetDato: navn.startsWith('Nedlagt') ? '2025-06-30' : undefined,
  },
  children,
});

export const dummyOrganizations: OrganizationNode[] = [
  unit('Kommunedirektørens stab', 'AVDELING', [
    unit('HR og organisasjon', 'SEKSJON'),
    unit('Kommunikasjon', 'SEKSJON'),
    unit('Økonomi', 'SEKSJON', [
      unit('Lønn', 'ADMINISTRATIVENHET'),
      unit('Regnskap', 'ADMINISTRATIVENHET'),
    ]),
  ]),
  unit('Oppvekst og utdanning', 'AVDELING', [
    unit('Barnehager', 'SEKSJON', [
      unit('Solbakken barnehage', 'VIRKSOMHET'),
      unit('Tussilago barnehage', 'VIRKSOMHET', [
        unit('Avdeling Småbarn', 'AVDELING', [
          unit('Base Maurtua', 'ADMINISTRATIVENHET'),
          unit('Base Ekornredet', 'ADMINISTRATIVENHET'),
        ]),
        unit('Avdeling Storbarn', 'AVDELING'),
      ]),
    ]),
    unit('Skoler', 'SEKSJON', [
      unit('Fjellheim skole', 'VIRKSOMHET', [
        unit('Barnetrinnet', 'AVDELING', [
          unit('Skolefritidsordningen', 'SEKSJON'),
          unit('Spesialpedagogisk team', 'SEKSJON'),
        ]),
        unit('Mellomtrinnet', 'AVDELING'),
      ]),
      unit('Havneby ungdomsskole', 'VIRKSOMHET'),
      unit('Nedlagt grendeskole', 'VIRKSOMHET', [], true),
    ]),
  ]),
  unit(
    'Samfunnsutvikling, plan, byggesak, landbruk og kommunalteknikk',
    'AVDELING',
    [
      unit('Byggesak', 'SEKSJON'),
      unit('Vann og avløp', 'SEKSJON', [
        unit('Drift og vedlikehold', 'AVDELING', [
          unit('Renseanlegg', 'VIRKSOMHET', [
            unit('Vaktlag renseanlegg', 'ADMINISTRATIVENHET'),
          ]),
          unit('Ledningsnett', 'ADMINISTRATIVENHET'),
        ]),
        unit('Prosjektering', 'AVDELING'),
      ]),
    ],
  ),
  unit('Kommunestyret', 'UTVALG'),
  unit('Formannskapet', 'UTVALG'),
  unit('Utvalg for helse og omsorg', 'UTVALG'),
  unit('Havnevesenet KF', 'ORGAN'),
  unit('Gammelt prosjektkontor', 'ADMINISTRATIVENHET', [], true),
];
