import type { Meta, StoryObj } from '@storybook/react-vite';

import { Face } from '../../components/face/face.web';
import specification from '../../components/face/face.spec.md?raw';
import { Icon } from '../../components/icon/icon.web';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/Face',
  component: Face,
  parameters: docsDe(specification),
  args: { size: 44 },
} satisfies Meta<typeof Face>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Defaut: Story = {};

export const Reflechit: Story = { args: { thinking: true } };

export const Tailles: Story = {
  render: () => (
    <div className="flex items-center gap-base">
      {[16, 20, 28, 44, 64].map((n) => <Face key={n} size={n} />)}
    </div>
  ),
};

/** Dans la barre de navigation, il est immobile. */
export const DansLaBarre: Story = {
  render: () => (
    <div className="flex w-60 flex-col gap-xs bg-nav-bg p-sm text-description text-text-on-nav">
      <span className="flex items-center gap-sm p-xs"><Icon role="building" weight="subtle" />Immeubles</span>
      <span className="flex items-center gap-sm p-xs"><Icon role="aiAssist" still />Assistant</span>
      <span className="flex items-center gap-sm rounded-control bg-nav-bg-active p-xs font-semibold text-text-on-nav-active"><Icon role="aiAssist" still />Assistant</span>
      <span className="flex items-center gap-sm p-xs"><Icon role="equipment" weight="subtle" />Équipements</span>
    </div>
  ),
};
