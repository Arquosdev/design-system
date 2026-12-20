import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from '../../components/badge/badge.web';
import { EmptyState } from '../../components/empty-state/empty-state.web';
import { SectionTable, type SectionColumn } from '../../components/section-table/section-table.web';
import specification from '../../components/section-table/section-table.spec.md?raw';
import { docsDe } from '../fiche';

type Contrat = {
  id: string;
  numero: string;
  formule: string;
  equipements: number;
  echeance: string;
  montant: string;
  etat: 'Actif' | 'À renouveler' | 'Résilié';
};

const CONTRATS: Contrat[] = [
  { id: '1', numero: 'CT-2024-0147', formule: 'Complet', equipements: 3, echeance: '31/12/2027', montant: '11 520,00 €', etat: 'Actif' },
  { id: '2', numero: 'CT-2022-0088', formule: 'Normal', equipements: 1, echeance: '31/01/2027', montant: '2 160,00 €', etat: 'À renouveler' },
  { id: '3', numero: 'CT-2019-0031', formule: 'Minimal', equipements: 2, echeance: '31/12/2023', montant: '2 980,00 €', etat: 'Résilié' },
];

const ETAT = {
  Actif: 'success',
  'À renouveler': 'warning',
  Résilié: 'muted',
} as const;

const COLONNES: SectionColumn<Contrat>[] = [
  { id: 'formule', header: 'Formule', icon: 'contract', render: (c) => c.formule, value: (c) => c.formule },
  { id: 'equipements', header: 'Équipements', icon: 'equipment', numeric: true, render: (c) => c.equipements, value: (c) => c.equipements },
  { id: 'echeance', header: 'Échéance', icon: 'deadline', render: (c) => c.echeance, value: (c) => c.echeance },
  { id: 'montant', header: 'Montant annuel', icon: 'billing', numeric: true, render: (c) => c.montant, value: (c) => c.montant },
  { id: 'etat', header: 'État', icon: 'pending', render: (c) => <Badge variant={ETAT[c.etat]}>{c.etat}</Badge>, value: (c) => c.etat },
];

const IDENTITE = {
  header: 'Contrat',
  icon: 'contract' as const,
  render: (c: Contrat) => c.numero,
  value: (c: Contrat) => c.numero,
};

const meta = {
  title: 'Composants/Générique/SectionTable',
  component: SectionTable,
  parameters: { ...docsDe(specification), layout: 'fullscreen' },
} satisfies Meta<typeof SectionTable>;

export default meta;
type Story = StoryObj;

/** Les contrats d'un client, en rubrique de sa fiche. */
export const Defaut: Story = {
  render: () => (
    <SectionTable<Contrat>
      title="Contrats"
      rows={CONTRATS}
      rowKey={(c) => c.id}
      identity={IDENTITE}
      columns={COLONNES}
      onOpen={() => {}}
      onAdd={() => {}}
      addLabel="Nouveau contrat"
    />
  ),
};

/** Le tableau seul de son onglet, d'un bord à l'autre. */
export const Secondaire: Story = {
  render: () => (
    <SectionTable<Contrat>
      title="Contrats"
      format="secondary"
      rows={CONTRATS}
      rowKey={(c) => c.id}
      identity={IDENTITE}
      columns={COLONNES}
      onOpen={() => {}}
    />
  ),
};

export const Vide: Story = {
  render: () => (
    <SectionTable<Contrat>
      title="Contrats"
      rows={[]}
      rowKey={(c) => c.id}
      identity={IDENTITE}
      columns={COLONNES}
      empty={<EmptyState icon="contract" title="Aucun contrat" hint="Les contrats de ce client apparaîtront ici." />}
    />
  ),
};
