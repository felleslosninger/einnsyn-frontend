import type { Enhet } from '@digdir/einnsyn-sdk';
import { getName, type TrimmedEnhetBase } from '~/lib/enhet/enhet';
import type { LanguageCode } from '~/lib/translation/translation';

export type OrganizationNode = {
  enhet: TrimmedEnhetBase &
    Partial<
      Pick<
        Enhet,
        | 'skjult'
        | 'avsluttetDato'
        | 'enhetskode'
        | 'innsynskravEpost'
        | 'kontaktpunktEpost'
        | 'kontaktpunktTelefon'
        | 'kontaktpunktAdresse'
      >
    >;
  children: OrganizationNode[];
};

/** The nodes sorted by name at every level. */
export function sortTree(
  nodes: OrganizationNode[],
  languageCode: LanguageCode,
): OrganizationNode[] {
  return nodes
    .map((node) => ({
      ...node,
      children: sortTree(node.children, languageCode),
    }))
    .sort((a, b) =>
      getName(a.enhet, languageCode).localeCompare(
        getName(b.enhet, languageCode),
        'no',
      ),
    );
}

/** The nodes whose name matches, and the paths leading to a match. */
export function filterTree(
  nodes: OrganizationNode[],
  filter: string,
  languageCode: LanguageCode,
): OrganizationNode[] {
  const search = filter.trim().toLowerCase();
  if (!search) {
    return nodes;
  }

  return nodes.flatMap((node) => {
    const children = filterTree(node.children, search, languageCode);
    const matches = getName(node.enhet, languageCode)
      .toLowerCase()
      .includes(search);
    return matches || children.length > 0 ? [{ ...node, children }] : [];
  });
}
