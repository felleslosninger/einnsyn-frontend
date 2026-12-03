import { Moetemappe } from '~/features/entities';
import { matchPath } from '~/lib/routing/pathname';
import { getRequestPathname } from '~/lib/routing/requestPath.server';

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
  // request is scoped to is recovered from the request URL.
  const [{ moetemappe = '' }, pathname] = await Promise.all([
    params,
    getRequestPathname(),
  ]);
  const moetesakIdentifier = matchPath(
    pathname,
    '/[enhet]/moetemappe/[moetemappe]/[moetesak]',
  )?.[2];

  return (
    <Moetemappe moetemappeId={moetemappe} activeMoetesak={moetesakIdentifier}>
      {children}
    </Moetemappe>
  );
}
