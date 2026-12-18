import { MoetesakDetail } from '~/features/entities';

// Detail route: supplies only the detail content. The layout passes it into
// MoetesakList (which owns the list) as children, so the list instance is
// preserved across open/close.
export default async function Moetesak({
  params,
}: {
  params: Promise<{ moetemappe: string; moetesak: string }>;
}) {
  const { moetesak = '' } = await params;

  return <MoetesakDetail moetesakId={moetesak} />;
}
