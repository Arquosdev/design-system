import type { Meta, StoryObj } from '@storybook/react-vite';

import { SelectionAction, SelectionBar } from '../../components/selection-bar/selection-bar.web';
import specification from '../../components/selection-bar/selection-bar.spec.md?raw';
import { docsDe } from '../fiche';

const meta: Meta = {
  title: 'Composants/Générique/SelectionBar',
  component: SelectionBar,
  subcomponents: { SelectionAction },
  parameters: { ...docsDe(specification), layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof meta>;

/** Douze équipements cochés : les gestes en lot. Sous 640 px, ils passent derrière « Actions ». */
export const Defaut: Story = {
  render: () => (
    <div className="relative h-screen bg-bg">
      <SelectionBar text="12 équipements sélectionnés" onClear={() => {}}>
        <SelectionAction>Exporter</SelectionAction>
        <SelectionAction>Changer de technicien</SelectionAction>
        <SelectionAction primary>Planifier une visite</SelectionAction>
      </SelectionBar>
    </div>
  ),
};
