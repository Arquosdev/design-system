import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { InPlace, type InPlaceProps, type InPlaceValue } from '../../components/in-place/in-place.web';
import specification from '../../components/in-place/in-place.spec.md?raw';
import { choices, docsDe } from '../fiche';

const meta = {
  title: 'Composants/Métier/InPlace',
  component: InPlace,
  parameters: { ...docsDe(specification), layout: 'padded' },
  args: { label: 'Nom', value: 'Résidence Les Archives', onSave: () => {} },
  argTypes: { kind: choices(['text', 'long', 'number', 'choice', 'multi', 'date', 'email'], "L'éditeur qui s'ouvre au clic.") },
} satisfies Meta<typeof InPlace>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Un serveur qui répond en une demi-seconde, et refuse le mot « refus ». */
function Essai(props: InPlaceProps) {
  const [value, setValue] = React.useState<InPlaceValue>(props.value);
  return (
    <InPlace {...props} value={value} onSave={async (v) => {
      await new Promise((ok) => setTimeout(ok, 500));
      if (v === 'refus') return 'Ce nom est déjà pris.';
      setValue(v);
      return null;
    }} />
  );
}

/** Un clic ouvre la saisie au même pixel. Taper « refus » montre le refus sous le champ. */
export const Defaut: Story = { render: (args) => <Essai {...args} /> };

const ETATS = [{ value: 'bon', label: 'Bon' }, { value: 'moyen', label: 'Moyen' }, { value: 'mauvais', label: 'Mauvais' }];

/** Un choix simple attend « Enregistrer », lui aussi. */
export const Choix: Story = { args: { label: 'État', value: 'moyen', display: 'Moyen', kind: 'choice', options: ETATS }, render: (args) => <Essai {...args} /> };

/** Dans un tableau de montants : aligné à droite, la colonne et la rangée gardent leur taille. */
export const DansUnTableau: Story = {
  render: () => (
    <table className="w-80 text-small">
      <tbody>
        {[['Galets', '850'], ['Évacuation', '200']].map(([nom, montant]) => (
          <tr key={nom} className="border-b border-border-soft">
            <td className="p-sm">{nom}</td>
            <td className="p-sm text-right"><Essai label={`Montant de ${nom}`} kind="number" align="right" suffix="€" value={montant} onSave={() => {}} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
};
