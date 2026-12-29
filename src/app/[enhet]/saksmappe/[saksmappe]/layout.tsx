import { Saksmappe } from '~/features/entities';
import { SORT_PARAM } from '~/features/entities/common/registreringSort';
import { matchPath } from '~/lib/routing/pathname';
import {
  getRequestPathname,
  getRequestSearchParams,
} from '~/lib/routing/requestPath.server';

// The saksmappe page is rendered from a layout rather than a page so that
// JournalpostList stays a single mounted instance across the index <-> detail
// navigation.
export default async function SaksmappeLayout({
  params,
  children,
}: {
  params: Promise<{ saksmappe: string }>;
  children: React.ReactNode;
}) {
  // A layout receives neither params nor searchParams, so the journalpost the
  // request is scoped to, and the list's order, are recovered from the request
  // URL.
  const [{ saksmappe = '' }, pathname, searchParams] = await Promise.all([
    params,
    getRequestPathname(),
    getRequestSearchParams(),
  ]);
  const journalpostIdentifier = matchPath(
    pathname,
    '/[enhet]/saksmappe/[saksmappe]/[journalpost]',
  )?.[2];

  return (
    <Saksmappe
      saksmappeId={saksmappe}
      activeJournalpost={journalpostIdentifier}
      sort={searchParams.get(SORT_PARAM)}
    >
      {children}
    </Saksmappe>
  );
}
