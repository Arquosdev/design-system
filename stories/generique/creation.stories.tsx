import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../../components/button/button.web';
import { AddRow, CreationButton } from '../../components/creation/creation.web';
import specification from '../../components/creation/creation.spec.md?raw';
import { EmptyState } from '../../components/empty-state/empty-state.web';
import { Icon } from '../../components/icon/icon.web';
import { PageHeader } from '../../components/page-header/page-header.web';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/Creation',
  component: CreationButton,
  parameters: { ...docsDe(specification), layout: 'fullscreen' },
} satisfies Meta<typeof CreationButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** L'en-tête de la page : `PageHeader` marque sa zone d'actions, où le bouton se lit. */
function EnTete({ libelle }: { libelle: string }) {
  return (
    <PageHeader
      title="Équipements"
      actions={
        <Button>
          <Icon role="add" size="sm" aria-hidden />
          {libelle}
        </Button>
      }
    />
  );
}

/** L'état vide reprend le bouton de création de l'en-tête, en secondaire. */
export const DansUnEtatVide: Story = {
  render: () => (
    <div>
      <EnTete libelle="Nouvel équipement" />
      <div className="py-2xl">
        <EmptyState icon="equipment" title="Aucun équipement" hint="Les équipements de ce client apparaîtront ici." />
      </div>
    </div>
  ),
};

/** Seul, le bouton lit l'en-tête de la page ; sans bouton de création là-haut, il ne paraît pas. */
export const BoutonSeul: Story = {
  render: () => (
    <div>
      <EnTete libelle="Nouvelle visite" />
      <div className="flex justify-center py-xl">
        <CreationButton />
      </div>
    </div>
  ),
};

/** Déprécié : la fin d'un tableau prend la ligne « + » de `RecordTable`. Montré pour mémoire. */
export const LigneDAjout: Story = {
  render: () => (
    <div>
      <EnTete libelle="Nouveau contrat" />
      <AddRow />
    </div>
  ),
};
