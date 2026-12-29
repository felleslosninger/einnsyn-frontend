import MoetesakContainer from '~/features/entities/moetesak/MoetesakContainer';
import { getMoetesak } from '~/features/entities/moetesak/moetesak.server';

/**
 * A single moetesak, as shown in a moetemappe's list. One that fails to load
 * becomes the container's not-found state rather than a page error — the list
 * around it is still valid.
 */
export default async function MoetesakDetail({
  moetesakId,
}: {
  moetesakId: string;
}) {
  const moetesak = await getMoetesak(moetesakId).catch(() => null);

  return <MoetesakContainer moetesak={moetesak} />;
}
