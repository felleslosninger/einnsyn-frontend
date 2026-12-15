'use client';

import type { Moetemappe, Moetesak, PaginatedList } from '@digdir/einnsyn-sdk';
import { TasklistIcon } from '@navikt/aksel-icons';
import RegistreringList from '~/features/entities/common/RegistreringList';
import {
  MOETESAK_SORTS,
  type MoetesakSort,
} from '~/features/entities/common/registreringSort';
import MoetesakContainer from '~/features/entities/moetesak/MoetesakContainer';
import { getMoetesakWindowAction } from '~/features/entities/moetesak/moetesak.actions';
import { useTranslation } from '~/hooks/useTranslation';
import { getMoetemappeRoute } from '~/lib/utils/urlGenerators';

const ROUTES = {
  mappe: '/[enhet]/moetemappe/[moetemappe]',
  registrering: '/[enhet]/moetemappe/[moetemappe]/[moetesak]',
} as const;

// Older moetesaker may lack a type despite the SDK's typing, and 'moete'
// would only repeat the row's own label.
const LABELLED_TYPES: ReadonlySet<string> = new Set([
  'politisk',
  'delegert',
  'interpellasjon',
  'godkjenning',
  'orientering',
  'referat',
  'annet',
]);

/** "92/2026", the conventional way to cite a moetesak. */
function moetesaksnummer(moetesak: Moetesak): string | undefined {
  const { moetesakssekvensnummer, moetesaksaar } = moetesak;
  if (moetesakssekvensnummer === undefined) {
    return undefined;
  }
  return moetesaksaar === undefined
    ? String(moetesakssekvensnummer)
    : `${moetesakssekvensnummer}/${moetesaksaar}`;
}

export default function MoetesakList({
  moetesaker,
  sort,
  moetemappe,
  children,
}: {
  moetesaker: PaginatedList<Moetesak>;
  sort: MoetesakSort;
  moetemappe: Moetemappe;
  children?: React.ReactNode;
}) {
  const t = useTranslation();

  return (
    <RegistreringList
      heading={t('moetesak.labelPluralInMeeting')}
      registreringer={moetesaker}
      sort={sort}
      sorts={MOETESAK_SORTS}
      sortLabel={(sort) => t(`moetesak.sortOptions.${sort}`)}
      fetchWindow={(sort, moetesak) =>
        getMoetesakWindowAction(moetemappe.id, moetesak, sort)
      }
      routes={ROUTES}
      mappeRoute={getMoetemappeRoute(moetemappe)}
      row={(moetesak) => {
        const number = moetesaksnummer(moetesak);
        return {
          icon: <TasklistIcon />,
          number: number
            ? `${t('moetesak.label')} ${number}`
            : t('moetesak.label'),
          meta: [
            LABELLED_TYPES.has(moetesak.moetesakstype)
              ? t(`moetesak.type.${moetesak.moetesakstype}`)
              : undefined,
          ],
        };
      }}
      detail={(moetesak) => <MoetesakContainer moetesak={moetesak} />}
    >
      {children}
    </RegistreringList>
  );
}
