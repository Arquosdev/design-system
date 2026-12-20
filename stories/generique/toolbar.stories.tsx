import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Toolbar, ToolbarSearch, ToolbarSpacer, ToolButton } from '../../components/toolbar/toolbar.web';
import specification from '../../components/toolbar/toolbar.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/Toolbar',
  component: Toolbar,
  parameters: { ...docsDe(specification), layout: 'fullscreen' },
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj;

/** La barre d'une liste d'équipements : recherche repliée, filtres, colonnes, export. */
export const Defaut: Story = {
  render: () => {
    const [recherche, setRecherche] = React.useState('');
    return (
      <Toolbar>
        <ToolbarSearch value={recherche} onChange={setRecherche} label="Rechercher un équipement" />
        <ToolButton icon="filter">Filtres</ToolButton>
        <ToolButton icon="columns">Colonnes</ToolButton>
        <ToolbarSpacer />
        <ToolButton icon="download">Exporter</ToolButton>
      </Toolbar>
    );
  },
};

/** Des filtres posés, des colonnes masquées : les boutons le disent. */
export const AvecReglagesEnCours: Story = {
  render: () => {
    const [recherche, setRecherche] = React.useState('Laval');
    return (
      <Toolbar>
        <ToolbarSearch value={recherche} onChange={setRecherche} label="Rechercher un équipement" />
        <ToolButton icon="filter" count={3} active>
          Filtres
        </ToolButton>
        <ToolButton icon="columns" extra="9 / 24" active>
          Colonnes
        </ToolButton>
        <ToolbarSpacer />
        <ToolButton icon="download">Exporter</ToolButton>
      </Toolbar>
    );
  },
};

export const RechercheDepliee: Story = {
  render: () => {
    const [recherche, setRecherche] = React.useState('');
    return (
      <Toolbar>
        <ToolbarSearch value={recherche} onChange={setRecherche} repliable={false} placeholder="Rechercher un contrat" />
        <ToolButton icon="filter">Filtres</ToolButton>
      </Toolbar>
    );
  },
};
