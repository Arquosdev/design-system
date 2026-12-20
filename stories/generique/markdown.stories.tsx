import type { Meta, StoryObj } from '@storybook/react-vite';

import { Markdown } from '../../components/markdown/markdown.web';
import specification from '../../components/markdown/markdown.spec.md?raw';
import { docsDe } from '../fiche';

const REPONSE = `### Équipement 53 A 0147 01

L'ascenseur du **3 rue des Archives** a reçu trois visites depuis septembre :

1. 8 octobre : visite semestrielle, *rien à signaler* ;
2. 14 novembre : dépannage, porte palière du 3ᵉ bloquée ;
3. 12 décembre : visite d'entretien, galet de porte usé.

| Visite | Technicien | Écarts |
| --- | --- | --- |
| 8 oct. | Julien Marchand | 0 |
| 14 nov. | Karim Benali | 1 |
| 12 déc. | Julien Marchand | 1 |

Voir la [fiche de l'équipement](/equipements/53-A-0147-01) ou écrire au syndic : syndic@exemple.fr.`;

const meta = {
  title: 'Composants/Générique/Markdown',
  component: Markdown,
  parameters: { ...docsDe(specification), layout: 'padded' },
  args: { children: REPONSE },
  decorators: [(Story) => <div className="max-w-[560px]"><Story /></div>],
} satisfies Meta<typeof Markdown>;

export default meta;
type Story = StoryObj<typeof meta>;

/** La réponse d'un assistant : titre, gras, liste, tableau, liens. */
export const ReponseDeLAssistant: Story = {};

/** Un texte écrit par un modèle : un lien qui sort de l'application reste du texte. */
export const LiensSortantsEnTexte: Story = {
  args: {
    externes: 'texte',
    children:
      "Le contrat CT-2024-0147 arrive à échéance le 31/12/2027. Le détail est sur [le portail du fabricant](https://exemple.fr/contrat?id=0147) ; la [fiche du contrat](/contrats/CT-2024-0147) reste un lien.",
  },
};

export const UnParagraphe: Story = {
  args: { children: 'Aucune visite prévue cette semaine sur les **12 équipements** du secteur Laval Nord.' },
};
