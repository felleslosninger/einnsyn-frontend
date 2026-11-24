import styles from './HeaderTitle.module.scss';

/**
 * A page's title as the header's second row, for pages without tabs or a
 * breadcrumb trail.
 */
export default function HeaderTitle({
  children,
}: {
  children: React.ReactNode;
}) {
  return <h1 className={styles.title}>{children}</h1>;
}
