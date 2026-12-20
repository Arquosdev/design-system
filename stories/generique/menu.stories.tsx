import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuSub,
  MenuTrigger,
  MENU_CONTENT,
} from '../../components/menu/menu.web';
import { Popover, PopoverContent, PopoverTrigger } from '../../components/popover/popover.web';
import { Button } from '../../components/button/button.web';
import { Icon } from '../../components/icon/icon.web';
import specification from '../../components/menu/menu.spec.md?raw';
import { docsDe } from '../fiche';

const meta: Meta = {
  title: 'Composants/Générique/Menu',
  component: MenuItem,
  subcomponents: { Menu, MenuTrigger, MenuContent, MenuSeparator, MenuLabel, MenuSub },
  parameters: { ...docsDe(specification), layout: 'centered' },
};

export default meta;
type Story = StoryObj<typeof meta>;

/** Le menu « Actions » d'une fiche équipement : les gestes, un sous-menu d'export, la suppression en bas. */
export const Actions: Story = {
  render: function Rendu() {
    return (
      <div className="h-80">
        <Menu>
          <MenuTrigger asChild>
            <Button>
              Actions
              <Icon role="expand" size="sm" aria-hidden />
            </Button>
          </MenuTrigger>
          <MenuContent align="end">
            <MenuItem onClick={() => {}}>Modifier l’équipement</MenuItem>
            <MenuItem onClick={() => {}}>Planifier une visite</MenuItem>
            <MenuSub label="Exporter">
              <MenuItem onClick={() => {}}>Excel</MenuItem>
              <MenuItem onClick={() => {}}>PDF</MenuItem>
            </MenuSub>
            <MenuSeparator />
            <MenuLabel>Contrat</MenuLabel>
            <MenuItem onClick={() => {}}>Renouveler le contrat</MenuItem>
            <MenuSeparator />
            <MenuItem destructive onClick={() => {}}>Supprimer l’équipement</MenuItem>
          </MenuContent>
        </Menu>
      </div>
    );
  },
};

/** Un choix : la coche au bout de l'entrée retenue. */
export const Choix: Story = {
  render: function Rendu() {
    const [largeur, setLargeur] = React.useState('demi');
    return (
      <div className="h-60">
        <Menu>
          <MenuTrigger asChild>
            <Button variant="outline">Largeur</Button>
          </MenuTrigger>
          <MenuContent>
            {[['demi', 'Demi-largeur'], ['pleine', 'Pleine largeur']].map(([v, l]) => (
              <MenuItem key={v} selected={largeur === v} onClick={() => setLargeur(v)}>{l}</MenuItem>
            ))}
          </MenuContent>
        </Menu>
      </div>
    );
  },
};

/** La composition d'avant, dans un `PopoverContent` : même dessin, flèches haut et bas, sans les rôles d'un menu. */
export const DansUnPopover: Story = {
  render: function Rendu() {
    const [ouvert, setOuvert] = React.useState(false);
    return (
      <div className="h-60">
        <Popover open={ouvert} onOpenChange={setOuvert}>
          <PopoverTrigger asChild>
            <Button variant="outline">Nouvelle intervention</Button>
          </PopoverTrigger>
          <PopoverContent align="start" className={MENU_CONTENT}>
            <MenuItem onClick={() => setOuvert(false)}>Visite d’entretien</MenuItem>
            <MenuItem onClick={() => setOuvert(false)}>Dépannage</MenuItem>
            <MenuItem onClick={() => setOuvert(false)}>Travaux</MenuItem>
          </PopoverContent>
        </Popover>
      </div>
    );
  },
};
