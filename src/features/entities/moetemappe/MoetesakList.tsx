'use client';

import type { Moetemappe, Moetesak, PaginatedList } from '@digdir/einnsyn-sdk';
import { TasklistIcon } from '@navikt/aksel-icons';
import RegistreringList from '~/features/entities/common/RegistreringList';
import MoetesakContainer from '~/features/entities/moetesak/MoetesakContainer';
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
  moetemappe,
  children,
}: {
  moetesaker: PaginatedList<Moetesak>;
  moetemappe: Moetemappe;
  children?: React.ReactNode;
}) {
  const t = useTranslation();

  return (
    <RegistreringList
      heading={t('moetesak.labelPluralInMeeting')}
      registreringer={moetesaker}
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
