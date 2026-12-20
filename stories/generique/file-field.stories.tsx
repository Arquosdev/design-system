import type { Meta, StoryObj } from '@storybook/react-vite';

import { FieldRow } from '../../components/field-row/field-row.web';
import { FileField } from '../../components/file-field/file-field.web';
import specification from '../../components/file-field/file-field.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/FileField',
  component: FileField,
  parameters: { ...docsDe(specification), layout: 'padded' },
  args: {
    accept: 'application/pdf,.pdf,image/jpeg,image/png',
    acceptLabel: 'PDF, JPEG ou PNG',
    maxSize: 10 * 1024 * 1024,
    onFiles: () => {},
  },
  decorators: [(Story) => <div className="max-w-[560px]"><Story /></div>],
} satisfies Meta<typeof FileField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Le rapport de contrôle technique d'un équipement. */
export const Zone: Story = {};

/** Un fichier déjà enregistré, qu'on peut remplacer. */
export const AvecFichierEnregistre: Story = {
  args: { current: 'Rapport-CT-53A014701-2026.pdf' },
};

export const Plusieurs: Story = {
  args: { multiple: true, max: 5, acceptLabel: 'JPEG ou PNG', accept: 'image/jpeg,image/png' },
};

/** Un bouton seul, quand l'appelant liste lui-même ce qu'il a joint. */
export const Compact: Story = { args: { variant: 'compact' } };

/** L'import d'un parc : la zone haute, seul geste de l'écran. */
export const Grande: Story = {
  args: { taille: 'grande', accept: '.csv,.xlsx', acceptLabel: 'CSV ou Excel', placeholder: 'Choisir le fichier du parc' },
};

export const EnvoiEnCours: Story = { args: { loading: true, current: 'Devis-modernisation-portes.pdf' } };

export const Desactive: Story = { args: { disabled: true } };

/** Dans un formulaire : le libellé à gauche, comme tout champ. */
export const DansUnFormulaire: Story = {
  render: (args) => (
    <FieldRow mode="input" label="Rapport de contrôle">
      <FileField {...args} variant="compact" />
    </FieldRow>
  ),
};
