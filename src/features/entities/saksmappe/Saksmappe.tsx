import EntityKind from '~/features/entities/common/EntityKind';
import EntityPageLayout from '~/features/entities/common/EntityPageLayout';
import {
  JOURNALPOST_SORTS,
  parseSort,
} from '~/features/entities/common/registreringSort';
import { getJournalpostWindow } from '~/features/entities/journalpost/journalpost.server';
import JournalpostList from '~/features/entities/saksmappe/JournalpostList';
import SaksmappeHeader from '~/features/entities/saksmappe/SaksmappeHeader';
import { getSaksmappe } from '~/features/entities/saksmappe/saksmappe.server';

/**
 * A saksmappe page: its header in the shared entity layout's sidebar, with
 * the journalpost list beside it and the open journalpost (`children`)
 * rendered inside the list.
 *
 * `activeJournalpost` centers the list's first window on a deep-linked
 * journalpost; without one the window starts at the top. `sort` is the URL's
 * order param.
 */
export default async function Saksmappe({
  saksmappeId,
  activeJournalpost,
  sort: sortParam,
  children,
}: {
  saksmappeId: string;
  activeJournalpost?: string;
  sort: string | null;
  children: React.ReactNode;
}) {
  const sort = parseSort(JOURNALPOST_SORTS, sortParam);
  const [saksmappe, journalposts] = await Promise.all([
    getSaksmappe(saksmappeId),
    getJournalpostWindow(saksmappeId, activeJournalpost, sort),
  ]);

  return (
    <EntityPageLayout
      kind={<EntityKind entity={saksmappe} />}
      sidebar={<SaksmappeHeader saksmappe={saksmappe} />}
    >
      <JournalpostList
        journalposts={journalposts}
        sort={sort}
        saksmappe={saksmappe}
      >
        {children}
      </JournalpostList>
    </EntityPageLayout>
  );
}
