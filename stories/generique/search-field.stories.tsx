import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { SearchField, searchFrameClass } from '../../components/search-field/search-field.web';
import { Icon } from '../../components/icon/icon.web';
import specification from '../../components/search-field/search-field.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/SearchField',
  component: SearchField,
  parameters: docsDe(specification),
  args: { value: '', onChange: () => {}, placeholder: 'Chercher un réglage' },
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

const REGLAGES = ['Organisation', 'Agence', 'Portail client', 'Utilisateurs', 'Droits', 'Parcours', 'Assistant IA', 'Intégrations'];

/** En tête d'une colonne de gauche, qu'il filtre ; Entrée ouvre le premier, la flèche bas y descend. */
export const Defaut: Story = {
  render: function Rendu(a) {
    const [q, setQ] = React.useState('');
    const [ouvert, setOuvert] = React.useState<string | null>(null);
    const liste = React.useRef<HTMLUListElement>(null);
    const trouves = REGLAGES.filter((r) => r.toLowerCase().includes(q.trim().toLowerCase()));
    return (
      <div className="flex w-60 flex-col gap-sm">
        <SearchField {...a} value={q} onChange={setQ}
          onEnter={() => trouves[0] && setOuvert(trouves[0])}
          onArrowDown={() => liste.current?.querySelector('button')?.focus()} />
        <ul ref={liste} className="flex flex-col">
          {trouves.map((r) => (
            <li key={r}>
              <button type="button" onClick={() => setOuvert(r)}
                className="w-full rounded-control px-sm py-xs text-left text-small text-text hover:bg-bg-hover focus-ring">{r}</button>
            </li>
          ))}
        </ul>
        {ouvert ? <p className="text-caption text-text-muted">Ouvert : {ouvert}</p> : null}
      </div>
    );
  },
};

/** Côte à côte avec le bouton « Rechercher » du menu principal : même cadre, même hauteur, même police. */
export const AuPresDuBoutonDuMenu: Story = {
  render: function Rendu(a) {
    const [q, setQ] = React.useState('');
    return (
      <div className="flex w-60 flex-col gap-sm">
        <button type="button" className={`${searchFrameClass()} w-full text-left`}>
          <Icon role="search" className="size-4" aria-hidden />
          <span className="flex-1 truncate">Rechercher</span>
        </button>
        <SearchField {...a} value={q} onChange={setQ} />
      </div>
    );
  },
};

export const Rempli: Story = {
  render: function Rendu(a) {
    const [q, setQ] = React.useState('GSM');
    return <div className="w-60"><SearchField {...a} value={q} onChange={setQ} placeholder="Chercher un produit" /></div>;
  },
};

/** Dans une barre de navigation (la colonne des Paramètres) : les couleurs viennent des jetons `nav*`. */
export const DansLaNavigation: Story = {
  render: function Rendu(a) {
    const [q, setQ] = React.useState('');
    return (
      <div className="flex w-60 flex-col gap-sm bg-nav-bg p-base">
        <button type="button" className={`${searchFrameClass('nav')} w-full text-left`}>
          <Icon role="search" className="size-4" aria-hidden />
          <span className="flex-1 truncate">Rechercher</span>
        </button>
        <SearchField {...a} tone="nav" value={q} onChange={setQ} />
      </div>
    );
  },
};
