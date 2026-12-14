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
        | 'eFormidling'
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

/** The nodes whose name matches, with all below them, and the paths there. */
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
    if (getName(node.enhet, languageCode).toLowerCase().includes(search)) {
      return [node];
    }
    const children = filterTree(node.children, search, languageCode);
    return children.length > 0 ? [{ ...node, children }] : [];
  });
}

/** The node with the id, anywhere in the tree. */
export function findNode(
  node: OrganizationNode,
  id: string,
): OrganizationNode | undefined {
  if (node.enhet.id === id) {
    return node;
  }
  for (const child of node.children) {
    const found = findNode(child, id);
    if (found) {
      return found;
    }
  }
  return undefined;
}

/** The node right above the one with the id, anywhere in the tree. */
export function findParent(
  node: OrganizationNode,
  id: string,
): OrganizationNode | undefined {
  for (const child of node.children) {
    if (child.enhet.id === id) {
      return node;
    }
    const found = findParent(child, id);
    if (found) {
      return found;
    }
  }
  return undefined;
}
