import {
  ListItem,
  ListUnordered,
  Paragraph,
} from '@digdir/designsystemet-react';
import {
  EnvelopeClosedIcon,
  ExternalLinkIcon,
  EyeSlashIcon,
  PersonCircleIcon,
} from '@navikt/aksel-icons';
import { EinLink } from '~/components/EinLink/EinLink';
import { getTranslator } from '~/lib/translation/translation.server';
import { Highlight, Highlights, Section, StaticPage } from './StaticPage';
import styles from './StaticPage.module.scss';

const PRIVACY_OFFICER_EMAIL = 'personvernombud@digdir.no';
const DATATILSYNET_URL = 'https://www.datatilsynet.no/';

export default async function PrivacyPage() {
  const t = await getTranslator();

  return (
    <StaticPage lead={t('privacy.lead')}>
      <Highlights>
        <Highlight
          icon={<EnvelopeClosedIcon aria-hidden="true" />}
          title={t('privacy.email.title')}
          text={t('privacy.email.text')}
        />
        <Highlight
          icon={<EyeSlashIcon aria-hidden="true" />}
          title={t('privacy.tracking.title')}
          text={t('privacy.tracking.text')}
        />
        <Highlight
          icon={<PersonCircleIcon aria-hidden="true" />}
          title={t('privacy.control.title')}
          text={t('privacy.control.text')}
        />
      </Highlights>

      <Section title={t('privacy.responsible.title')}>
        <Paragraph>{t('privacy.responsible.text')}</Paragraph>
        <Paragraph>{t('privacy.responsible.publishers')}</Paragraph>
      </Section>

      <Section title={t('privacy.order.title')}>
        <Paragraph>{t('privacy.order.text')}</Paragraph>
        <Paragraph>{t('privacy.order.agency')}</Paragraph>
      </Section>

      <Section title={t('privacy.account.title')}>
        <Paragraph>{t('privacy.account.text')}</Paragraph>
        <Paragraph>{t('privacy.account.email')}</Paragraph>
        <Paragraph>{t('privacy.account.delete')}</Paragraph>
      </Section>

      <Section title={t('privacy.cookies.title')}>
        <Paragraph>{t('privacy.cookies.text')}</Paragraph>
        <ListUnordered>
          <ListItem>{t('privacy.cookies.login')}</ListItem>
          <ListItem>{t('privacy.cookies.settings')}</ListItem>
        </ListUnordered>
        <Paragraph>{t('privacy.cookies.noTracking')}</Paragraph>
      </Section>

      <Section title={t('privacy.rights.title')}>
        <Paragraph>{t('privacy.rights.text')}</Paragraph>
        <Paragraph>{t('privacy.rights.complaint')}</Paragraph>
        <ul className={styles.links}>
          <li className={styles.link}>
            <EnvelopeClosedIcon aria-hidden="true" />
            <span className="ds-sr-only">{t('common.email')}: </span>
            <EinLink href={`mailto:${PRIVACY_OFFICER_EMAIL}`}>
              {PRIVACY_OFFICER_EMAIL}
            </EinLink>
          </li>
          <li className={styles.link}>
            <ExternalLinkIcon aria-hidden="true" />
            <EinLink href={DATATILSYNET_URL}>
              {t('privacy.rights.datatilsynet')}
            </EinLink>
          </li>
        </ul>
      </Section>
    </StaticPage>
  );
}
