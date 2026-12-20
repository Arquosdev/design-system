import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldRow } from '../../components/field-row/field-row.web';
import { FieldsSection } from '../../components/fields-section/fields-section.web';
import specification from '../../components/fields-section/fields-section.spec.md?raw';
import { GroupLink } from '../../components/surface/surface.web';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/FieldsSection',
  component: FieldsSection,
  parameters: { ...docsDe(specification), layout: 'padded' },
} satisfies Meta<typeof FieldsSection>;

export default meta;
type Story = StoryObj;

/** Les caractéristiques d'un ascenseur : les champs se répartissent en colonnes selon la largeur. */
export const Defaut: Story = {
  render: () => (
    <FieldsSection title="Caractéristiques">
      <FieldRow label="Marque" value="Otis" onSave={() => {}} />
      <FieldRow label="Modèle" value="Gen2 Comfort" onSave={() => {}} />
      <FieldRow label="Année de mise en service" value="1994" onSave={() => {}} />
      <FieldRow label="Charge utile (kg)" value="630" onSave={() => {}} />
      <FieldRow label="Vitesse (m/s)" value="1" onSave={() => {}} />
      <FieldRow label="Niveaux desservis" value="7" onSave={() => {}} />
    </FieldsSection>
  ),
};

/** Le geste de la rubrique à droite du titre ; un vide qui se corrige dit « Ajouter ». */
export const AvecGesteEtVides: Story = {
  render: () => (
    <FieldsSection title="Contrat" actions={<GroupLink>Voir le contrat</GroupLink>}>
      <FieldRow label="Formule" value="Complet" onSave={() => {}} />
      <FieldRow label="Début" value="01/01/2024" onSave={() => {}} />
      <FieldRow label="Échéance" value={null} onSave={() => {}} />
      <FieldRow label="Montant annuel" value="3 840,00 €" />
    </FieldsSection>
  ),
};
