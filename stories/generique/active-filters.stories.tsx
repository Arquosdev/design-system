import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../../components/button/button.web';
import { ActiveFilters, type ActiveFilter } from '../../components/active-filters/active-filters.web';
import specification from '../../components/active-filters/active-filters.spec.md?raw';
import { docsDe } from '../fiche';

const FILTRES: ActiveFilter[] = [
  { id: 'technicien', label: 'Technicien : Julien Marchand' },
  { id: 'type', label: 'Type : Ascenseur' },
  { id: 'contrat', label: 'Contrat : Parc' },
  { id: 'secteur', label: 'Secteur : Laval Nord' },
];

const meta = {
  title: 'Composants/Générique/ActiveFilters',
  component: ActiveFilters,
  parameters: { ...docsDe(specification), layout: 'fullscreen' },
  args: { filters: FILTRES, onRemove: () => {}, onRemoveAll: () => {} },
} satisfies Meta<typeof ActiveFilters>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Defaut: Story = {};

/** On retire un filtre d'un clic ; le dernier retiré, la barre disparaît. */
export const Retirables: Story = {
  render: () => {
    const [filtres, setFiltres] = React.useState(FILTRES);
    return (
      <div className="pt-base">
        <ActiveFilters
          filters={filtres}
          onRemove={(id) => setFiltres((f) => f.filter((x) => x.id !== id))}
          onRemoveAll={() => setFiltres([])}
        />
        {filtres.length === 0 ? (
          <div className="px-base sm:px-xl">
            <Button variant="outline" size="sm" onClick={() => setFiltres(FILTRES)}>
              Remettre les filtres
            </Button>
          </div>
        ) : null}
      </div>
    );
  },
};

export const UnSeulFiltre: Story = { args: { filters: [FILTRES[0]!] } };
