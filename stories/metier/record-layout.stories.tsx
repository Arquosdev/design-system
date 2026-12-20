import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Badge } from '../../components/badge/badge.web';
import { Button } from '../../components/button/button.web';
import { FieldRow } from '../../components/field-row/field-row.web';
import { FieldsSection } from '../../components/fields-section/fields-section.web';
import { Icon } from '../../components/icon/icon.web';
import { ListRow, ListSection } from '../../components/list-section/list-section.web';
import type { NavItem } from '../../components/nav-list/nav-list.web';
import {
  RecordLayout,
  RecordRail,
  RecordRailSkeleton,
  RecordZone,
  SubTabs,
} from '../../components/record-layout/record-layout.web';
import specification from '../../components/record-layout/record-layout.spec.md?raw';
import { DetailGroup, DetailRow } from '../../components/surface/surface.web';
import { docsDe } from '../fiche';

const RUBRIQUES: NavItem[] = [
  { id: 'general', label: 'Général' },
  { id: 'technique', label: 'Données techniques' },
  {
    id: 'maintenance',
    label: 'Maintenance',
    children: [
      { id: 'visites', label: 'Visites' },
      { id: 'depannages', label: 'Dépannages' },
      { id: 'ecarts', label: 'Écarts' },
    ],
  },
  { id: 'photos', label: 'Photos' },
  { id: 'documents', label: 'Documents' },
];

const meta = {
  title: 'Composants/Métier/RecordLayout',
  component: RecordLayout,
  parameters: { ...docsDe(specification), layout: 'fullscreen' },
} satisfies Meta<typeof RecordLayout>;

export default meta;
type Story = StoryObj;

function Contenu() {
  return (
    <div className="flex flex-col gap-xl px-base pt-xl pb-base sm:px-xl">
      <ListSection title="À traiter">
        <ListRow title="Porte palière du 3ᵉ étage : galet usé" caption="Écart relevé le 12 déc." end={<Badge variant="destructive">Bloquant</Badge>} />
        <ListRow title="Éclairage de cabine à remplacer" caption="Écart relevé le 2 déc." end={<Badge variant="warning">À faire</Badge>} />
      </ListSection>
      <FieldsSection title="Caractéristiques">
        <FieldRow label="Marque" value="Otis" onSave={() => {}} />
        <FieldRow label="Charge utile (kg)" value="630" onSave={() => {}} />
        <FieldRow label="Vitesse (m/s)" value="1" onSave={() => {}} />
        <FieldRow label="Niveaux desservis" value="7" onSave={() => {}} />
      </FieldsSection>
    </div>
  );
}

function Colonne() {
  return (
    <>
      <DetailGroup title="Rattachements">
        <DetailRow label="Immeuble">Résidence Les Archives</DetailRow>
        <DetailRow label="Client">Syndic Foncia Laval</DetailRow>
        <DetailRow label="Contrat">CT-2024-0147</DetailRow>
      </DetailGroup>
      <DetailGroup title="Identité">
        <DetailRow label="Numéro">53 A 0147 01</DetailRow>
        <DetailRow label="Type">Ascenseur</DetailRow>
        <DetailRow label="Mise en service">1994</DetailRow>
        <DetailRow label="Technicien">Julien Marchand</DetailRow>
      </DetailGroup>
    </>
  );
}

/** La fiche d'un équipement : la barre d'onglets, la zone, la colonne d'informations. */
export const FicheAvecColonne: Story = {
  render: () => {
    const [courante, setCourante] = React.useState('general');
    return (
      <RecordLayout className="h-[560px]">
        <RecordRail
          ariaLabel="Rubriques de l'équipement"
          recherche={{ label: 'Rechercher un champ', onOuvrir: () => {} }}
          items={RUBRIQUES}
          current={courante}
          onChoose={setCourante}
          fin={
            <Button variant="ghost">
              <Icon role="sidebarRight" size="sm" aria-hidden />
              Informations
            </Button>
          }
        />
        <RecordZone aside={<Colonne />}>
          <Contenu />
        </RecordZone>
      </RecordLayout>
    );
  },
};

/** Une rubrique à sous-rubriques déplie sa seconde rangée. */
export const SousRubriques: Story = {
  render: () => {
    const [courante, setCourante] = React.useState('visites');
    return (
      <RecordLayout className="h-[420px]">
        <RecordRail ariaLabel="Rubriques de l'équipement" items={RUBRIQUES} current={courante} onChoose={setCourante} />
        <RecordZone>
          <div className="px-base pt-xl sm:px-xl">
            <ListSection title="Visites">
              <ListRow title="Visite d'entretien" caption="12 déc. 2026 · Julien Marchand" end={<Badge variant="success">Terminée</Badge>} />
              <ListRow title="Visite semestrielle" caption="8 oct. 2026 · Julien Marchand" end={<Badge variant="success">Terminée</Badge>} />
            </ListSection>
          </div>
        </RecordZone>
      </RecordLayout>
    );
  },
};

/** Choisir une vue d'un contenu : une barre d'onglets secondaire. */
export const OngletsSecondaires: Story = {
  render: () => {
    const [vue, setVue] = React.useState('ouverts');
    return (
      <div className="px-base sm:px-xl">
        <SubTabs
          ariaLabel="Écarts"
          value={vue}
          onChange={setVue}
          tabs={[
            { id: 'ouverts', label: 'Ouverts' },
            { id: 'leves', label: 'Levés' },
            { id: 'tous', label: 'Tous' },
          ]}
        />
      </div>
    );
  },
};

export const RangeeQuiCharge: Story = {
  render: () => <RecordRailSkeleton />,
};
