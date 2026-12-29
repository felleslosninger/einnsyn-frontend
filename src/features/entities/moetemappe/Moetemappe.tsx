import EntityKind from '~/features/entities/common/EntityKind';
import EntityPageLayout from '~/features/entities/common/EntityPageLayout';
import {
  MOETESAK_SORTS,
  parseSort,
} from '~/features/entities/common/registreringSort';
import MoetedokumentList from '~/features/entities/moetemappe/MoetedokumentList';
import MoetemappeHeader from '~/features/entities/moetemappe/MoetemappeHeader';
import MoetesakList from '~/features/entities/moetemappe/MoetesakList';
import { getMoetemappe } from '~/features/entities/moetemappe/moetemappe.server';
import { getMoetesakWindow } from '~/features/entities/moetesak/moetesak.server';

/**
 * A moetemappe page: its header and documents in the shared entity layout's
 * sidebar, with the agenda beside it and the open moetesak (`children`)
 * rendered inside the list.
 *
 * `activeMoetesak` centers the list's first window on a deep-linked moetesak;
 * without one the window starts at the top. `sort` is the URL's order param.
 */
export default async function Moetemappe({
  moetemappeId,
  activeMoetesak,
  sort: sortParam,
  children,
}: {
  moetemappeId: string;
  activeMoetesak?: string;
  sort: string | null;
  children: React.ReactNode;
}) {
  const sort = parseSort(MOETESAK_SORTS, sortParam);
  const [moetemappe, moetesaker] = await Promise.all([
    getMoetemappe(moetemappeId),
    getMoetesakWindow(moetemappeId, activeMoetesak, sort),
  ]);

  return (
    <EntityPageLayout
      kind={<EntityKind entity={moetemappe} />}
      sidebar={
        <>
          <MoetemappeHeader moetemappe={moetemappe} />
          <MoetedokumentList moetemappe={moetemappe} />
        </>
      }
    >
      <MoetesakList moetesaker={moetesaker} sort={sort} moetemappe={moetemappe}>
        {children}
      </MoetesakList>
    </EntityPageLayout>
  );
}
