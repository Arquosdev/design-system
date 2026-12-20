import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Drawer, DrawerSection } from '../../components/drawer/drawer.web';
import { Button } from '../../components/button/button.web';
import { Checkbox } from '../../components/checkbox/checkbox.web';
import specification from '../../components/drawer/drawer.spec.md?raw';
import { docsDe } from '../fiche';

const meta: Meta = {
  title: 'Composants/Générique/Drawer',
  component: Drawer,
  subcomponents: { DrawerSection },
  parameters: { ...docsDe(specification), layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof meta>;

const TYPES = ['Ascenseur', 'Monte-charge', 'Plateforme élévatrice', 'Escalier mécanique'];

/** Les filtres d'une liste d'équipements : le tiroir se pose sur la zone de contenu, la liste reste visible. */
export const Filtres: Story = {
  render: function Rendu() {
    const [ouvert, setOuvert] = React.useState(false);
    const [choisis, setChoisis] = React.useState<string[]>(['Ascenseur']);
    return (
      <div className="relative h-screen overflow-hidden bg-bg p-xl">
        <Button variant="outline" onClick={() => setOuvert(true)}>Filtres</Button>
        <p className="mt-base text-body text-text">828 équipements</p>
        {ouvert ? (
          <Drawer
            title="Filtres"
            detail={`${choisis.length} actif${choisis.length > 1 ? 's' : ''}`}
            onClose={() => setOuvert(false)}
            secondary={<Button variant="outline" onClick={() => setChoisis([])}>Tout réinitialiser</Button>}
            primary={<Button onClick={() => setOuvert(false)}>Appliquer</Button>}
          >
            <DrawerSection title="Type d’équipement">
              {TYPES.map((t) => (
                <label key={t} className="flex items-center gap-sm text-body text-text">
                  <Checkbox
                    checked={choisis.includes(t)}
                    onCheckedChange={(c) => setChoisis((x) => (c ? [...x, t] : x.filter((y) => y !== t)))}
                  />
                  {t}
                </label>
              ))}
            </DrawerSection>
          </Drawer>
        ) : null}
      </div>
    );
  },
};
