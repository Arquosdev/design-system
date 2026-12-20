import type { Meta, StoryObj } from '@storybook/react-vite';

import { Tag } from '../../components/tag/tag.web';
import specification from '../../components/tag/tag.spec.md?raw';
import { TAG_TONES } from '../../src/colors';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/Tag',
  component: Tag,
  parameters: docsDe(specification),
  args: { children: 'Ascenseur' },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Defaut: Story = {};

/** La teinte se tire du libellé : un même mot garde sa couleur d'un écran à l'autre. */
export const TypesDEquipement: Story = {
  render: () => (
    <div className="flex flex-wrap gap-sm">
      {['Ascenseur', 'Monte-charge', 'Élévateur', 'Porte/fermeture', 'Escalier mécanique', 'Monte-plats'].map((t) => (
        <Tag key={t}>{t}</Tag>
      ))}
    </div>
  ),
};

export const ToutesLesTeintes: Story = {
  render: () => (
    <div className="flex flex-wrap gap-sm">
      {TAG_TONES.map((tone) => (
        <Tag key={tone} tone={tone}>
          Visite
        </Tag>
      ))}
    </div>
  ),
};
