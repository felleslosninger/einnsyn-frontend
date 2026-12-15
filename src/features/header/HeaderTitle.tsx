import styles from './HeaderTitle.module.scss';

/** Use in the header's second row on pages without tabs or breadcrumbs. */
export default function HeaderTitle({
  children,
}: {
  children: React.ReactNode;
}) {
  return <h1 className={styles.title}>{children}</h1>;
}
