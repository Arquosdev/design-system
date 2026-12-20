import type { Meta, StoryObj } from '@storybook/react-vite';

import { RecordSkeleton, SectionSkeleton } from '../../components/section-skeleton/section-skeleton.web';
import specification from '../../components/section-skeleton/section-skeleton.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/SectionSkeleton',
  component: SectionSkeleton,
  parameters: { ...docsDe(specification), layout: 'padded' },
  args: { format: 'fields' },
} satisfies Meta<typeof SectionSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Champs: Story = {};
export const Indicateurs: Story = { args: { format: 'indicators' } };
export const Liste: Story = { args: { format: 'list' } };
export const Tableau: Story = { args: { format: 'table' } };
export const Galerie: Story = { args: { format: 'gallery', count: 4 } };

/** L'onglet Général d'un équipement qui charge : ses rubriques dans leur format. */
export const OngletQuiCharge: Story = {
  render: () => <RecordSkeleton sections={['indicators', 'fields', { format: 'list', count: 3 }, 'gallery']} />,
};
