'use client';

import type { Enhet } from '@digdir/einnsyn-sdk';
import { EinLink } from '~/components/EinLink/EinLink';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import {
  getAncestors,
  getEnhetIdentifier,
  getName,
  type TrimmedEnhet,
} from '~/lib/enhet/enhet';
import { toLocalizedPath } from '~/lib/routing/pathname';
import styles from './EnhetChain.module.scss';

/** An enhet and its ancestors, top-down, each linking to its enhet page. */
export default function EnhetChain({ enhet }: { enhet: Enhet }) {
  const languageCode = useLanguageCode();

  const enhetLink = (node: TrimmedEnhet) => (
    <EinLink
      href={toLocalizedPath(languageCode, '/[enhet]', getEnhetIdentifier(node))}
    >
      {getName(node, languageCode)}
    </EinLink>
  );
  const chain = [...getAncestors(enhet), enhet];

  // A lone enhet stays a plain link: a one-item list is screen-reader noise.
  return chain.length > 1 ? (
    <ol className={styles.enhetChain}>
      {chain.map((node) => (
        <li key={node.id}>{enhetLink(node)}</li>
      ))}
    </ol>
  ) : (
    enhetLink(enhet)
  );
}
