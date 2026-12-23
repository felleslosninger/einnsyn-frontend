import { MoetemappeHeaderRow } from '~/features/entities';

export default async function MoetemappeHeaderSlot({
  params,
}: Readonly<{
  params: Promise<{ rest: string[] }>;
}>) {
  const awaitedParams = await params;
  const [moetemappeId] = awaitedParams.rest;

  return <MoetemappeHeaderRow moetemappeId={moetemappeId} />;
}
