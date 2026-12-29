import { Moetemappe } from '~/features/entities';
import { SORT_PARAM } from '~/features/entities/common/registreringSort';
import { matchPath } from '~/lib/routing/pathname';
import {
  getRequestPathname,
  getRequestSearchParams,
} from '~/lib/routing/requestPath.server';

// The moetemappe page is rendered from a layout rather than a page so that
// MoetesakList stays a single mounted instance across the index <-> detail
// navigation.
export default async function MoetemappeLayout({
  params,
  children,
}: {
  params: Promise<{ moetemappe: string }>;
  children: React.ReactNode;
}) {
  // A layout receives neither params nor searchParams, so the moetesak the
  // request is scoped to, and the list's order, are recovered from the request
  // URL.
  const [{ moetemappe = '' }, pathname, searchParams] = await Promise.all([
    params,
    getRequestPathname(),
    getRequestSearchParams(),
  ]);
  const moetesakIdentifier = matchPath(
    pathname,
    '/[enhet]/moetemappe/[moetemappe]/[moetesak]',
  )?.[2];

  return (
    <Moetemappe
      moetemappeId={moetemappe}
      activeMoetesak={moetesakIdentifier}
      sort={searchParams.get(SORT_PARAM)}
    >
      {children}
    </Moetemappe>
  );
}
