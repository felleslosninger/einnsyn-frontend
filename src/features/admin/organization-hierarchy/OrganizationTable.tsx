'use client';

import { Table } from '@digdir/designsystemet-react';
import {
  EyeIcon,
  EyeSlashIcon,
  PencilIcon,
  PlusCircleIcon,
  TrashIcon,
} from '@navikt/aksel-icons';
import { EinButton } from '~/components/EinButton/EinButton';
import { useLanguageCode } from '~/hooks/useLanguageCode';
import { useTranslation } from '~/hooks/useTranslation';
import { getName } from '~/lib/enhet/enhet';
import styles from './OrganizationHierarchy.module.scss';
import OrganizationMeta from './OrganizationMeta';
import { type EditableEnhetstype, TYPE_FIELDS } from './organizationFields';
import type { OrganizationNode } from './organizationTree';

type Row = { enhet: OrganizationNode['enhet']; depth: number };

const toRows = (node: OrganizationNode, depth = 0): Row[] => [
  { enhet: node.enhet, depth },
  ...node.children.flatMap((child) => toRows(child, depth + 1)),
];

export default function OrganizationTable({
  root,
  onEdit,
}: {
  root: OrganizationNode;
  onEdit: (id: string) => void;
}) {
  const t = useTranslation();

  return (
    <div className={styles.table}>
      <Table data-size="sm" hover>
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell>{t('admin.organization.label')}</Table.HeaderCell>
            <Table.HeaderCell>
              {t('admin.organization.innsynskravEpost')}
            </Table.HeaderCell>
            <Table.HeaderCell>
              {t('admin.organization.enhetskode')}
            </Table.HeaderCell>
            <Table.HeaderCell aria-label={t('common.change')} />
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {toRows(root).map((row) => (
            <OrganizationRow key={row.enhet.id} {...row} onEdit={onEdit} />
          ))}
        </Table.Body>
      </Table>
    </div>
  );
}

function OrganizationRow({
  enhet,
  depth,
  onEdit,
}: Row & { onEdit: (id: string) => void }) {
  const t = useTranslation();
  const languageCode = useLanguageCode();
  const name = getName(enhet, languageCode);
  // Dummy units only structure the tree
  const editable = enhet.enhetstype !== 'DUMMYENHET';
  const typeFields = TYPE_FIELDS[enhet.enhetstype as EditableEnhetstype];
  const missing = t('admin.organization.notRegistered');
  const label = (action: string) => `${action}: ${name}`;

  return (
    <Table.Row>
      <Table.Cell>
        <div
          className={styles.tableName}
          style={{ '--org-depth': depth } as React.CSSProperties}
        >
          <span>{name}</span>
          <OrganizationMeta enhet={enhet} />
        </div>
      </Table.Cell>
      <Table.Cell>
        {enhet.innsynskravEpost ||
          (typeFields?.innsynskravEpost ? missing : '')}
      </Table.Cell>
      <Table.Cell>
        {enhet.enhetskode || (typeFields?.enhetskode ? missing : '')}
      </Table.Cell>
      <Table.Cell>
        {editable && (
          <div className={styles.tableActions}>
            <EinButton
              type="button"
              variant="tertiary"
              icon
              data-size="sm"
              aria-label={label(t('common.change'))}
              title={t('common.change')}
              onClick={() => onEdit(enhet.id)}
            >
              <PencilIcon aria-hidden="true" />
            </EinButton>
            {/* TODO: wire up new sub-unit, hide/show and delete */}
            <EinButton
              type="button"
              variant="tertiary"
              icon
              data-size="sm"
              aria-label={label(t('admin.organization.newSubUnit'))}
              title={t('admin.organization.newSubUnit')}
              disabled
            >
              <PlusCircleIcon aria-hidden="true" />
            </EinButton>
            <EinButton
              type="button"
              variant="tertiary"
              icon
              data-size="sm"
              aria-label={label(
                t(
                  enhet.skjult
                    ? 'admin.organization.show'
                    : 'admin.organization.hide',
                ),
              )}
              title={t(
                enhet.skjult
                  ? 'admin.organization.show'
                  : 'admin.organization.hide',
              )}
              disabled
            >
              {enhet.skjult ? (
                <EyeIcon aria-hidden="true" />
              ) : (
                <EyeSlashIcon aria-hidden="true" />
              )}
            </EinButton>
            <EinButton
              type="button"
              variant="tertiary"
              icon
              data-color="danger"
              data-size="sm"
              aria-label={label(t('common.delete'))}
              title={t('common.delete')}
              disabled
            >
              <TrashIcon aria-hidden="true" />
            </EinButton>
          </div>
        )}
      </Table.Cell>
    </Table.Row>
  );
}
