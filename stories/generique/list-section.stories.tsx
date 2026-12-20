import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from '../../components/badge/badge.web';
import { Icon } from '../../components/icon/icon.web';
import { ListRow, ListSection } from '../../components/list-section/list-section.web';
import specification from '../../components/list-section/list-section.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/ListSection',
  component: ListSection,
  parameters: { ...docsDe(specification), layout: 'padded' },
} satisfies Meta<typeof ListSection>;

export default meta;
type Story = StoryObj;

/** « À traiter » sur la fiche d'un équipement : une ligne par élément, son badge à droite. */
export const Defaut: Story = {
  render: () => (
    <div className="max-w-[720px]">
      <ListSection title="À traiter">
        <ListRow title="Porte palière du 3ᵉ étage : galet usé" caption="Écart relevé le 12 déc. par Julien Marchand" end={<Badge variant="destructive">Bloquant</Badge>} />
        <ListRow title="Éclairage de cabine à remplacer" caption="Écart relevé le 2 déc." end={<Badge variant="warning">À faire</Badge>} />
        <ListRow title="Devis de modernisation des portes" caption="Envoyé le 28 nov. au syndic" end={<Badge variant="info">En attente</Badge>} />
      </ListSection>
    </div>
  ),
};

/** Des lignes qui mènent ailleurs : le fond de survol déborde, un chevron à droite. */
export const LignesCliquables: Story = {
  render: () => (
    <div className="max-w-[720px]">
      <ListSection title="Contrôles réglementaires">
        <ListRow as="button" type="button" title="Contrôle technique quinquennal" caption="Dernier le 14 mars 2022 · Bureau Veritas" end={<Icon role="next" size="sm" className="text-text-subtle" />} />
        <ListRow as="button" type="button" title="Visite semestrielle" caption="Dernière le 8 oct. 2026" end={<Icon role="next" size="sm" className="text-text-subtle" />} />
        <ListRow as="button" type="button" title="Vérification du parachute" caption="Dernière le 8 oct. 2026" end={<Badge variant="success">Conforme</Badge>} />
      </ListSection>
    </div>
  ),
};
