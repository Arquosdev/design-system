import type { Meta, StoryObj } from '@storybook/react-vite';

import { AiMark } from '../../components/ai-mark/ai-mark.web';
import specification from '../../components/ai-mark/ai-mark.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/AiMark',
  component: AiMark,
  parameters: docsDe(specification),
  args: { size: 'md', thinking: false },
} satisfies Meta<typeof AiMark>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Defaut: Story = {};

export const Tailles: Story = {
  render: () => (
    <div className="flex items-center gap-base">
      <AiMark size="sm" />
      <AiMark size="md" />
      <AiMark size="lg" />
    </div>
  ),
};

export const EnTrainDeReflechir: Story = {
  render: () => (
    <div className="flex items-center gap-base">
      <AiMark size="sm" thinking />
      <AiMark size="md" thinking />
      <AiMark size="lg" thinking />
    </div>
  ),
};

/** En tête d'une réponse de l'assistant. */
export const EnTeteDeReponse: Story = {
  render: () => (
    <div className="flex max-w-[480px] items-start gap-sm">
      <AiMark size="md" />
      <p className="text-small text-text">
        L'équipement 53 A 0147 01 a reçu trois visites depuis septembre ; la dernière, le 12 décembre, a relevé un
        écart sur la porte palière du 3ᵉ étage.
      </p>
    </div>
  ),
};
