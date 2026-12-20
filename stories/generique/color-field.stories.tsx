import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { ColorField } from '../../components/color-field/color-field.web';
import specification from '../../components/color-field/color-field.spec.md?raw';
import { FieldRow } from '../../components/field-row/field-row.web';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/ColorField',
  component: ColorField,
  parameters: { ...docsDe(specification), layout: 'padded' },
  args: { value: '#0D5AB7', onValue: () => {}, ariaLabel: 'Couleur de la marque' },
} satisfies Meta<typeof ColorField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** La couleur de marque du portail client, dans Paramètres. */
export const Defaut: Story = {
  render: (args) => {
    const [couleur, setCouleur] = React.useState<string | null>(args.value);
    return (
      <div className="max-w-[560px]">
        <FieldRow mode="input" label="Couleur de la marque">
          <ColorField value={couleur} onValue={setCouleur} ariaLabel="Couleur de la marque" />
        </FieldRow>
      </div>
    );
  },
};

/** Sans couleur choisie, on peut revenir à la couleur d'Arquos. */
export const VideEtEffacable: Story = {
  render: () => {
    const [couleur, setCouleur] = React.useState<string | null>(null);
    return (
      <div className="max-w-[560px]">
        <FieldRow mode="input" label="Couleur de la marque">
          <ColorField value={couleur} onValue={setCouleur} allowClear ariaLabel="Couleur de la marque" />
        </FieldRow>
      </div>
    );
  },
};

export const Desactive: Story = { args: { disabled: true } };
