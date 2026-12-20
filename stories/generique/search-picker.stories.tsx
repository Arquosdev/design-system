import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../../components/button/button.web';
import { CommandItem } from '../../components/command/command.web';
import { FieldRow } from '../../components/field-row/field-row.web';
import { Icon } from '../../components/icon/icon.web';
import { SearchPicker } from '../../components/search-picker/search-picker.web';
import specification from '../../components/search-picker/search-picker.spec.md?raw';
import { docsDe } from '../fiche';

type Immeuble = { id: string; nom: string; ville: string };

const IMMEUBLES: Immeuble[] = [
  { id: '1', nom: 'Résidence Les Archives', ville: 'Laval' },
  { id: '2', nom: 'Le Clos du Lycée', ville: 'Laval' },
  { id: '3', nom: '28 Bd de Tours', ville: 'Laval' },
  { id: '4', nom: 'Les Terrasses de Verdun', ville: 'Laval' },
  { id: '5', nom: '7 Rue Haute', ville: 'Saint-Berthevin' },
];

const meta = {
  title: 'Composants/Générique/SearchPicker',
  component: SearchPicker,
  parameters: { ...docsDe(specification), layout: 'padded' },
  args: { query: '', onQuery: () => {}, placeholder: 'Rechercher un immeuble' },
} satisfies Meta<typeof SearchPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

const Nouveau = ({ libelle }: { libelle: string }) => (
  <div className="p-xs">
    <Button variant="ghost" className="w-full justify-start">
      <Icon role="add" size="sm" aria-hidden />
      {libelle}
    </Button>
  </div>
);

function Demo({ ouvert, chargement = false, aucun = false }: { ouvert?: boolean; chargement?: boolean; aucun?: boolean }) {
  const [query, setQuery] = React.useState('');
  const [choix, setChoix] = React.useState<Immeuble | null>(IMMEUBLES[0]!);
  const lignes = aucun ? [] : IMMEUBLES.filter((i) => i.nom.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="min-h-[420px] max-w-[560px]">
      <FieldRow mode="input" label="Immeuble" htmlFor="immeuble">
        <SearchPicker
          id="immeuble"
          query={query}
          onQuery={setQuery}
          valueText={choix?.nom ?? ''}
          valueDetail={choix?.ville}
          placeholder="Rechercher un immeuble"
          open={ouvert}
          loading={chargement}
          empty={aucun ? 'Aucun immeuble ne correspond à « Mayenne ».' : undefined}
          footer={<Nouveau libelle="Nouvel immeuble" />}
        >
          {lignes.map((i) => (
            <CommandItem key={i.id} value={i.id} onSelect={() => setChoix(i)}>
              <span className="min-w-0 flex-1 truncate">{i.nom}</span>
              <span>{i.ville}</span>
            </CommandItem>
          ))}
        </SearchPicker>
      </FieldRow>
    </div>
  );
}

/** Fermé : la valeur retenue, sa précision en gris à droite. */
export const Ferme: Story = { render: () => <Demo /> };

/** Ouvert : la liste à la largeur du champ, « + Nouvel immeuble » en pied. */
export const Ouvert: Story = { render: () => <Demo ouvert /> };

export const EnRecherche: Story = { render: () => <Demo ouvert chargement /> };

export const SansResultat: Story = { render: () => <Demo ouvert aucun /> };
