import { Paragraph } from '@digdir/designsystemet-react';
import {
  Buildings3Icon,
  EnvelopeClosedIcon,
  ExternalLinkIcon,
  MagnifyingGlassIcon,
  PhoneIcon,
} from '@navikt/aksel-icons';
import { EinLink } from '~/components/EinLink/EinLink';
import { getTranslator } from '~/lib/translation/translation.server';
import { Highlight, Highlights, Section, StaticPage } from './StaticPage';
import styles from './StaticPage.module.scss';

const SUPPORT_EMAIL = 'kontakt@einnsyn.no';
const SERVICEDESK_EMAIL = 'servicedesk@digdir.no';
const GET_STARTED_URL =
  'https://samarbeid.digdir.no/einnsyn/ta-i-bruk-einnsyn/99';

export default async function AboutPage() {
  const t = await getTranslator();

  return (
    <StaticPage lead={t('about.lead')}>
      <Highlights>
        <Highlight
          icon={<MagnifyingGlassIcon aria-hidden="true" />}
          title={t('about.search.title')}
          text={t('about.search.text')}
        />
        <Highlight
          icon={<EnvelopeClosedIcon aria-hidden="true" />}
          title={t('about.order.title')}
          text={t('about.order.text')}
        />
        <Highlight
          icon={<Buildings3Icon aria-hidden="true" />}
          title={t('about.shared.title')}
          text={t('about.shared.text')}
        />
      </Highlights>

      <Section title={t('about.contact.title')}>
        <Paragraph>{t('about.contact.text')}</Paragraph>
        <address className={styles.links}>
          <span className={styles.link}>
            <EnvelopeClosedIcon aria-hidden="true" />
            <span className="ds-sr-only">{t('common.email')}: </span>
            <EinLink href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</EinLink>
          </span>
          <span className={styles.link}>
            <PhoneIcon aria-hidden="true" />
            <span className="ds-sr-only">{t('common.phone')}: </span>
            {/* Toll-free numbers group 3-2-3, not in formatPhoneNumber's pairs. */}
            <EinLink href="tel:+4780030613">800 30 613</EinLink>
          </span>
        </address>
        <Paragraph data-size="sm" className={styles.note}>
          {t('about.contact.caseQuestions')}
        </Paragraph>
      </Section>

      <Section title={t('about.organizations.title')}>
        <Paragraph>{t('about.organizations.text')}</Paragraph>
        <ul className={styles.links}>
          <li className={styles.link}>
            <ExternalLinkIcon aria-hidden="true" />
            <EinLink href={GET_STARTED_URL}>
              {t('about.organizations.getStarted')}
            </EinLink>
          </li>
          <li className={styles.link}>
            <EnvelopeClosedIcon aria-hidden="true" />
            <span className="ds-sr-only">{t('common.email')}: </span>
            <EinLink href={`mailto:${SERVICEDESK_EMAIL}`}>
              {SERVICEDESK_EMAIL}
            </EinLink>
          </li>
        </ul>
      </Section>
    </StaticPage>
  );
}
