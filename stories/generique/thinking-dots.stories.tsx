import type { Meta, StoryObj } from '@storybook/react-vite';

import { ThinkingDots } from '../../components/thinking-dots/thinking-dots.web';
import specification from '../../components/thinking-dots/thinking-dots.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/ThinkingDots',
  component: ThinkingDots,
  parameters: docsDe(specification),
  args: { size: 'md', label: "L'assistant réfléchit" },
} satisfies Meta<typeof ThinkingDots>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Defaut: Story = {};

export const Tailles: Story = {
  render: () => (
    <div className="flex items-center gap-base text-primary">
      <ThinkingDots size="xs" />
      <ThinkingDots size="sm" />
      <ThinkingDots size="md" />
      <ThinkingDots size="lg" />
      <ThinkingDots size="xl" />
    </div>
  ),
};

/** À côté du texte qui le dit déjà : le dessin reste décoratif. */
export const DansUneLigne: Story = {
  render: () => (
    <p className="flex items-center gap-sm text-small text-text-muted">
      <ThinkingDots size="sm" className="text-primary" />
      Recherche des visites de l'équipement 53 A 0147 01
    </p>
  ),
};
