import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from '../../components/badge/badge.web';
import { Button } from '../../components/button/button.web';
import { Icon } from '../../components/icon/icon.web';
import { IconButton } from '../../components/icon-button/icon-button.web';
import { PageHeader } from '../../components/page-header/page-header.web';
import specification from '../../components/page-header/page-header.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/PageHeader',
  component: PageHeader,
  parameters: { ...docsDe(specification), layout: 'fullscreen' },
  args: { title: 'Équipements' },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Le titre seul : un tableau de bord, une page de lecture. */
export const TitreSeul: Story = { args: { title: 'Tableau de bord' } };

/** Une liste : « Actions » en contour à gauche, la création en bleu tout à droite. */
export const Liste: Story = {
  args: {
    title: 'Équipements',
    actions: (
      <>
        <Button variant="outline">
          Actions
          <Icon role="expand" size="sm" aria-hidden />
        </Button>
        <Button>
          <Icon role="add" size="sm" aria-hidden />
          Nouvel équipement
        </Button>
      </>
    ),
  },
};

/** Une page de paramètres : le fil d'Ariane au-dessus du titre, sans filet. */
export const AvecFilDAriane: Story = {
  args: {
    title: 'Modèles de contrat',
    parent: { label: 'Paramètres', href: '#' },
    actions: (
      <Button>
        <Icon role="add" size="sm" aria-hidden />
        Nouveau modèle
      </Button>
    ),
  },
};

/** L'état de l'objet et son chiffre clé à droite du titre. */
export const AvecEtatEtMontant: Story = {
  args: {
    title: 'Facture FA-2026-0412',
    parent: { label: 'Facturation', href: '#' },
    status: <Badge variant="warning">À encaisser</Badge>,
    figure: '3 840,00 €',
    actions: (
      <>
        <IconButton icon={<Icon role="search" size="sm" />} label="Rechercher un champ" />
        <Button>
          Actions
          <Icon role="expand" size="sm" aria-hidden />
        </Button>
      </>
    ),
  },
};

export const TitreLong: Story = {
  args: {
    title: 'Résidence Les Terrasses du Val de Mayenne, bâtiment B, escalier 3',
    actions: <Button>Actions</Button>,
  },
};
