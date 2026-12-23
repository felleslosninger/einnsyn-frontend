// Here, not in the layout: a layout's string title drops the root's title
// template for the journalpost pages below it.
export { generateSaksmappeMetadata as generateMetadata } from '~/features/entities/saksmappe/saksmappe.server';

// Index route: no detail open. JournalpostList lives in the layout and renders
// its list-only (closed) state when there are no children.
export default function Saksmappe() {
  return null;
}
