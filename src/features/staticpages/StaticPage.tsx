import { Heading, Paragraph } from '@digdir/designsystemet-react';
import styles from './StaticPage.module.scss';

/** Sections start at h2 because HeaderTitle renders the h1 in the @header slot. */
export function StaticPage({
  lead,
  children,
}: {
  lead: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-wrapper main-content">
      <div className="container-pre collapsible" />
      <div className="container">
        <div className={styles.page}>
          <div className={styles.grid}>
            <Paragraph data-size="lg" className={styles.lead}>
              {lead}
            </Paragraph>
            {children}
          </div>
        </div>
      </div>
      <div className="container-post collapsible" />
    </div>
  );
}

export function Highlights({ children }: { children: React.ReactNode }) {
  return <ul className={styles.highlights}>{children}</ul>;
}

export function Highlight({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <li className={styles.highlight}>
      <span className={styles.highlightIcon}>{icon}</span>
      <Heading level={2} data-size="xs">
        {title}
      </Heading>
      <Paragraph data-size="sm">{text}</Paragraph>
    </li>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.section}>
      <Heading level={2} data-size="sm">
        {title}
      </Heading>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}
