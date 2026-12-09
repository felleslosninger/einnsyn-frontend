import styles from './HighlightMatch.module.scss';

/** The text, with the parts that match the search marked. */
export default function HighlightMatch({
  text,
  search,
}: {
  text: string;
  search: string;
}) {
  const term = search.trim();
  if (!term) {
    return text;
  }

  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // The capture group keeps the matches, at every other index
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));

  return (
    // One element, so a flex parent doesn't space the parts apart
    <span>
      {parts.map((part, index) =>
        index % 2 ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: the position is the identity
          <mark key={index} className={styles.match}>
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </span>
  );
}
