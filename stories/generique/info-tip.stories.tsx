import type { Meta, StoryObj } from '@storybook/react-vite';

import { InfoTip } from '../../components/info-tip/info-tip.web';
import specification from '../../components/info-tip/info-tip.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/InfoTip',
  component: InfoTip,
  parameters: docsDe(specification),
  args: {
    label: 'Technicien',
    children: 'Proposée en journée au secteur, la nuit et le week-end à l’astreinte.',
  },
} satisfies Meta<typeof InfoTip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** À droite d'un libellé : survoler, tabuler ou cliquer l'icône ouvre la bulle. */
export const ADroiteDUnLibelle: Story = {
  render: (args) => (
    <div className="flex items-center gap-xs pt-3xl text-description text-text-muted">
      <span>Technicien</span>
      <InfoTip {...args} />
    </div>
  ),
};
