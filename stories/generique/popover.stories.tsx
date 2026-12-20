import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../../components/button/button.web';
import { Checkbox } from '../../components/checkbox/checkbox.web';
import { Icon } from '../../components/icon/icon.web';
import { Label } from '../../components/label/label.web';
import { Popover, PopoverContent, PopoverTrigger } from '../../components/popover/popover.web';
import specification from '../../components/popover/popover.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/Popover',
  component: Popover,
  parameters: { ...docsDe(specification), layout: 'padded' },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

const TYPES = ['Ascenseur', 'Monte-charge', 'Élévateur', 'Porte/fermeture'];

/** Un filtre court, ancré à son bouton ; ouvert d'emblée pour qu'on le voie. */
export const Ouvert: Story = {
  render: () => (
    <div className="min-h-[280px]">
      <Popover defaultOpen>
        <PopoverTrigger asChild>
          <Button variant="outline">
            Type d'équipement
            <Icon role="expand" size="sm" aria-hidden />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[240px]">
          <div className="flex flex-col gap-sm">
            {TYPES.map((t, i) => (
              <div key={t} className="flex items-center gap-sm">
                <Checkbox id={`type-${i}`} defaultChecked={i === 0} />
                <Label htmlFor={`type-${i}`}>{t}</Label>
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  ),
};

/** Une précision qu'on ouvre sans quitter la ligne : la provenance d'une valeur. */
export const Precision: Story = {
  render: () => (
    <div className="min-h-[200px]">
      <Popover defaultOpen>
        <PopoverTrigger asChild>
          <Button variant="link">Charge utile : 630 kg</Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[280px] text-small">
          <p className="font-semibold text-text">Relevée sur la plaque de cabine</p>
          <p className="mt-xs text-text-muted">Par Julien Marchand, le 12 déc. 2026, visite d'entretien.</p>
        </PopoverContent>
      </Popover>
    </div>
  ),
};

export const Ferme: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Filtrer</Button>
      </PopoverTrigger>
      <PopoverContent className="w-[240px]">Contenu du filtre</PopoverContent>
    </Popover>
  ),
};
