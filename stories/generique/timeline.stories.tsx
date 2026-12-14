import type { Meta, StoryObj } from '@storybook/react-vite';

import { Timeline } from '../../components/timeline/timeline.web';
import { StatusBadge } from '../../components/status-badge/status-badge.web';
import specification from '../../components/timeline/timeline.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/Timeline',
  component: Timeline,
  parameters: docsDe(specification),
  decorators: [(Story) => <div className="w-80"><Story /></div>],
  args: {
    steps: [
      { key: 'd', state: 'done', label: 'Dépannage', name: 'Vandalisme', here: true },
      { key: 'q', state: 'done', label: 'Devis', name: 'n° 20551', href: '#' },
      { key: 't', state: 'done', label: 'Travaux', name: 'Porte palière', href: '#' },
      { key: 'f', state: 'current', label: 'Facture', detail: 'Personne de désigné', alert: true },
    ],
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Defaut: Story = {};

/** Deux devis pour une affaire : ils font partie d'elle, en petites lignes sous elle (`items`). La facture est à venir. */
export const PlusieursDevis: Story = {
  args: {
    steps: [
      { key: 'a', state: 'done', label: 'Affaire', name: 'Remplacement portes', here: true, items: [
        { key: 'q1', label: 'Devis', name: 'n° 20476', href: '#', note: 'refusé' },
        { key: 'q2', label: 'Devis', name: 'n° 20488', href: '#', note: 'accepté' },
      ] },
      { key: 't', state: 'current', label: 'Travaux', name: 'Semaine 51', href: '#',
        status: <StatusBadge object="quote" status="planifie" />, detail: 'Au tour de Laura Marchand' },
      { key: 'f', state: 'upcoming', label: 'Facture' },
    ],
  },
};

/** Une suite arrêtée : le devis est refusé, rien ne vient après. */
export const Close: Story = {
  args: {
    steps: [
      { key: 'r', state: 'done', label: 'Demande', name: 'n° 12', href: '#' },
      { key: 'q', state: 'dropped', label: 'Devis', name: 'n° 20476', here: true, note: 'refusé' },
      { key: 'fin', state: 'end', label: 'Parcours clos : devis refusé' },
    ],
  },
};
