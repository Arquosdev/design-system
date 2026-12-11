import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { MultiFilter } from '../../components/multi-filter/multi-filter.web';
import specification from '../../components/multi-filter/multi-filter.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/MultiFilter',
  component: MultiFilter,
  parameters: docsDe(specification),
} satisfies Meta<typeof MultiFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Le statut d'un client, dans la liste des clients. */
export const Defaut: Story = {
  args: {
    label: 'Statut',
    values: [],
    onValuesChange: () => {},
    options: [
      { value: 'client', label: 'Client', count: 182 },
      { value: 'prospect', label: 'Prospect', count: 96 },
      { value: 'parti', label: 'Parti', count: 31 },
      { value: 'ferme', label: 'Fermé', count: 24 },
    ],
  },
  render: function Rendu(args) {
    const [values, setValues] = React.useState<string[]>(args.values as string[]);
    return <MultiFilter {...args} values={values} onValuesChange={setValues} />;
  },
};

/** Deux valeurs déjà cochées : la gâchette les compte et se teinte. */
export const AvecChoix: Story = {
  ...Defaut,
  args: { ...Defaut.args!, values: ['client', 'prospect'] } as Story['args'],
};

/** Au-delà de douze valeurs, la liste a son champ de recherche. */
export const Longue: Story = {
  ...Defaut,
  args: {
    label: 'Agence',
    values: [],
    onValuesChange: () => {},
    options: Array.from({ length: 24 }, (_, i) => ({ value: `a${i}`, label: `Agence ${i + 1}` })),
  },
};
