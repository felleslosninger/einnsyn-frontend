'use client';

import {
  Card,
  Field,
  Heading,
  Label,
  Paragraph,
  EXPERIMENTAL_Suggestion as Suggestion,
  Tag,
} from '@digdir/designsystemet-react';
import {
  ArrowUndoIcon,
  CheckmarkIcon,
  LinkIcon,
  TrashIcon,
  XMarkIcon,
} from '@navikt/aksel-icons';
import { useState } from 'react';
import { EinButton } from '~/components/EinButton/EinButton';
import ConfirmActionButton from '../overview/ConfirmActionButton';
import styles from './LinkedOrganizations.module.scss';

// Dummy data until the API has linkedParent and linkedChild. Nothing is saved.

type Link = {
  id: string;
  name: string;
  status: 'approved' | 'waitingForThem' | 'waitingForUs';
};

const DUMMY_LINKS: Link[] = [
  { id: '1', name: 'Renovasjonen IKS', status: 'waitingForUs' },
  { id: '2', name: 'SIMAS IKS', status: 'approved' },
  { id: '3', name: 'Brannvesenet IKS', status: 'waitingForThem' },
];

const DUMMY_OPTIONS = ['Vassverket IKS', 'Revisjonen IKS', 'Museet IKS'];

export default function LinkedOrganizations() {
  const [links, setLinks] = useState(DUMMY_LINKS);

  const approve = (id: string) =>
    setLinks((current) =>
      current.map((link) =>
        link.id === id ? { ...link, status: 'approved' } : link,
      ),
    );
  const remove = (id: string) =>
    setLinks((current) => current.filter((link) => link.id !== id));
  const add = (name: string) =>
    setLinks((current) => [
      ...current,
      { id: crypto.randomUUID(), name, status: 'waitingForThem' },
    ]);

  return (
    <Card>
      <Card.Block>
        <Heading level={2} data-size="2xs" className={styles.heading}>
          <LinkIcon fontSize="1.5rem" aria-hidden="true" focusable="false" />
          Tilknyttede virksomheter (eksempeldata)
        </Heading>
        <Paragraph data-size="sm">
          Begge virksomhetene må godkjenne en tilknytning. Et søk på deres
          virksomhet gir da også treff på innholdet til de tilknyttede.
        </Paragraph>
      </Card.Block>

      <Card.Block>
        <ul className={styles.list}>
          {links.map((link) => (
            <LinkRow
              key={link.id}
              link={link}
              onApprove={() => approve(link.id)}
              onRemove={() => remove(link.id)}
            />
          ))}
        </ul>
      </Card.Block>

      <Card.Block>
        <AddLink
          label="Legg til tilknyttet virksomhet"
          taken={links.map((link) => link.name)}
          onAdd={add}
        />
      </Card.Block>
    </Card>
  );
}

function LinkRow({
  link: { name, status },
  onApprove,
  onRemove,
}: {
  link: Link;
  onApprove: () => void;
  onRemove: () => void;
}) {
  return (
    <li className={styles.row}>
      <span className={styles.name}>{name}</span>
      <StatusTag name={name} status={status} />
      <div className={styles.actions}>
        {status === 'waitingForUs' && (
          <EinButton type="button" data-size="sm" onClick={onApprove}>
            <CheckmarkIcon aria-hidden="true" focusable="false" />
            Godkjenn
          </EinButton>
        )}
        <RemoveButton name={name} status={status} onRemove={onRemove} />
      </div>
    </li>
  );
}

function StatusTag({ name, status }: Pick<Link, 'name' | 'status'>) {
  return (
    <Tag
      data-color={status === 'approved' ? 'success' : 'warning'}
      data-size="sm"
    >
      {status === 'approved' && 'Godkjent'}
      {status === 'waitingForThem' && `Venter på ${name}`}
      {status === 'waitingForUs' && 'Venter på dere'}
    </Tag>
  );
}

/** Removes, withdraws or rejects, depending on how far the link has come. */
function RemoveButton({
  name,
  status,
  onRemove,
}: Pick<Link, 'name' | 'status'> & { onRemove: () => void }) {
  const { label, icon } = {
    approved: { label: 'Fjern', icon: TrashIcon },
    waitingForThem: { label: 'Trekk tilbake', icon: ArrowUndoIcon },
    waitingForUs: { label: 'Avslå', icon: XMarkIcon },
  }[status];

  return (
    <ConfirmActionButton
      icon={icon}
      label={label}
      fullWidth={false}
      title={`${label}: ${name}?`}
      errorMessage="Kunne ikke lagre endringen."
      action={async () => ({ success: true })}
      onSuccess={onRemove}
    >
      <Paragraph>
        Vil dere {label.toLowerCase()} tilknytningen til {name}?
      </Paragraph>
    </ConfirmActionButton>
  );
}

function AddLink({
  label,
  taken,
  onAdd,
}: {
  label: string;
  taken: string[];
  onAdd: (name: string) => void;
}) {
  return (
    <Field>
      <Label>{label}</Label>
      {/* Remounted after each addition, which empties the field */}
      <Suggestion
        key={taken.length}
        onSelectedChange={(item) => item && onAdd(item.value)}
      >
        <Suggestion.Input placeholder="Søk etter virksomhet" />
        <Suggestion.List>
          <Suggestion.Empty>Ingen treff</Suggestion.Empty>
          {DUMMY_OPTIONS.filter((name) => !taken.includes(name)).map((name) => (
            <Suggestion.Option key={name} value={name} label={name}>
              {name}
            </Suggestion.Option>
          ))}
        </Suggestion.List>
      </Suggestion>
    </Field>
  );
}
