'use client';

import type {
  Journalpost,
  PaginatedList,
  Saksmappe,
} from '@digdir/einnsyn-sdk';
import {
  EnvelopeOpenIcon,
  FileTextIcon,
  PaperplaneIcon,
} from '@navikt/aksel-icons';
import RegistreringList from '~/features/entities/common/RegistreringList';
import {
  JOURNALPOST_SORTS,
  type JournalpostSort,
} from '~/features/entities/common/registreringSort';
import JournalpostContainer from '~/features/entities/journalpost/JournalpostContainer';
import { getJournalpostWindowAction } from '~/features/entities/journalpost/journalpost.actions';
import {
  getCounterpartType,
  getParties,
} from '~/features/entities/journalpost/Korrespondansepart';
import { PartyList } from '~/features/entities/journalpost/PartyList';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { dateFormat } from '~/lib/utils/dateFormat';
import { getSaksmappeRoute } from '~/lib/utils/urlGenerators';

type JournalpostTypeKind =
  | 'inngaaende'
  | 'utgaaende'
  | 'organinternt'
  | 'saksframlegg'
  | 'sakskart'
  | 'moeteprotokoll'
  | 'moetebok';

function journalpostKind(
  type: Journalpost['journalposttype'],
): JournalpostTypeKind | undefined {
  if (type === 'inngaaende_dokument') return 'inngaaende';
  if (type === 'utgaaende_dokument') return 'utgaaende';
  if (type.startsWith('organinternt')) return 'organinternt';
  if (type === 'saksframlegg') return 'saksframlegg';
  if (type === 'sakskart') return 'sakskart';
  if (type === 'moeteprotokoll') return 'moeteprotokoll';
  if (type === 'moetebok') return 'moetebok';
  return undefined;
}

const ROUTES = {
  mappe: '/[enhet]/saksmappe/[saksmappe]',
  registrering: '/[enhet]/saksmappe/[saksmappe]/[journalpost]',
} as const;

function KindIcon({ kind }: { kind: JournalpostTypeKind | undefined }) {
  if (kind === 'inngaaende') {
    return <EnvelopeOpenIcon />;
  }
  if (kind === 'utgaaende') {
    return <PaperplaneIcon />;
  }
  return <FileTextIcon />;
}

export default function JournalpostList({
  journalposts,
  sort,
  saksmappe,
  children,
}: {
  journalposts: PaginatedList<Journalpost>;
  sort: JournalpostSort;
  saksmappe: Saksmappe;
  children?: React.ReactNode;
}) {
  const t = useTranslation();
  const languageCode = useLanguageCode();

  return (
    <RegistreringList
      heading={t('journalpost.labelPluralInCase')}
      registreringer={journalposts}
      sort={sort}
      sorts={JOURNALPOST_SORTS}
      sortLabel={(sort) => t(`journalpost.sortOptions.${sort}`)}
      fetchWindow={(sort, journalpost) =>
        getJournalpostWindowAction(saksmappe.id, journalpost, sort)
      }
      routes={ROUTES}
      mappeRoute={getSaksmappeRoute(saksmappe)}
      row={(journalpost) => {
        const kind = journalpostKind(journalpost.journalposttype);
        const date =
          journalpost.dokumentetsDato ??
          journalpost.journaldato ??
          journalpost.publisertDato;
        // The saksmappe's owner is the other party, so only the counterpart
        // is named.
        const counterpartType = getCounterpartType(journalpost);
        const counterparts = getParties(journalpost, counterpartType);

        return {
          icon: <KindIcon kind={kind} />,
          number: `${t('journalpost.label')} ${journalpost.journalpostnummer}`,
          meta: [
            date && dateFormat(date, languageCode),
            kind && t(`searchFilters.journalpostTypes.${kind}`),
          ],
          footer:
            counterparts.length > 0
              ? {
                  label: t(
                    counterpartType === 'avsender'
                      ? 'journalpost.from'
                      : 'journalpost.to',
                  ),
                  content: (
                    <PartyList
                      parties={counterparts}
                      type={counterpartType}
                      interactive={false}
                    />
                  ),
                }
              : undefined,
        };
      }}
      // The list leaves `saksmappe` unexpanded, and the detail shows its number.
      detail={(journalpost) => (
        <JournalpostContainer journalpost={{ ...journalpost, saksmappe }} />
      )}
    >
      {children}
    </RegistreringList>
  );
}
