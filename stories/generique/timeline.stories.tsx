import type { Meta, StoryObj } from '@storybook/react-vite';

import { Timeline } from '../../components/timeline/timeline.web';
import specification from '../../components/timeline/timeline.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/Timeline',
  component: Timeline,
  parameters: docsDe(specification),
  decorators: [(Story) => <div className="w-80"><Story /></div>],
  args: {
    steps: [
      { key: 'd', state: 'current', label: 'Dépannage', name: 'du 12 déc.', href: '#', status: 'Ouvert', detail: 'À attribuer', alert: true },
      { key: 'a', state: 'done', label: 'Affaire', name: 'Chantier du harnais', href: '#', status: 'Gagnée', items: [
        { key: 'q', label: 'Devis', name: '20592', href: '#', status: 'Accepté' },
      ] },
      { key: 't', state: 'current', label: 'Travaux', here: true, status: 'En préparation', detail: 'À attribuer', alert: true },
      { key: 'f', state: 'upcoming', label: 'Facture' },
    ],
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Defaut: Story = {};

/** Deux devis pour une affaire : ils font partie d'elle, au même format sous elle (`items`). Le refusé pâlit. */
export const PlusieursDevis: Story = {
  args: {
    steps: [
      { key: 'r', state: 'done', label: 'Demande', name: 'T-2026-0412', href: '#', status: 'Traitée' },
      { key: 'a', state: 'current', label: 'Affaire', here: true, status: 'Ouverte', items: [
        { key: 'q1', label: 'Devis', name: '20476', href: '#', status: 'Refusé', dropped: true },
        { key: 'q2', label: 'Devis', name: '20488', href: '#', status: 'Envoyé', detail: 'Au tour du client' },
      ] },
      { key: 't', state: 'upcoming', label: 'Travaux' },
      { key: 'f', state: 'upcoming', label: 'Facture' },
    ],
  },
};

/** Une suite arrêtée : l'affaire est perdue, rien ne vient après. */
export const Close: Story = {
  args: {
    steps: [
      { key: 'r', state: 'done', label: 'Demande', name: '12', href: '#', status: 'Traitée' },
      { key: 'a', state: 'dropped', label: 'Affaire', here: true, status: 'Perdue', items: [
        { key: 'q', label: 'Devis', name: '20476', href: '#', status: 'Refusé', dropped: true },
      ] },
      { key: 'fin', state: 'end', label: 'Parcours clos : affaire perdue' },
    ],
  },
};
