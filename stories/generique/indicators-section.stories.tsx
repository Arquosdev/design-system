import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../../components/button/button.web';
import { Indicator, IndicatorsSection } from '../../components/indicators-section/indicators-section.web';
import specification from '../../components/indicators-section/indicators-section.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/IndicatorsSection',
  component: IndicatorsSection,
  parameters: { ...docsDe(specification), layout: 'padded' },
} satisfies Meta<typeof IndicatorsSection>;

export default meta;
type Story = StoryObj;

/** La rangée de chiffres clés en tête de l'onglet Général d'un équipement. */
export const Defaut: Story = {
  render: () => (
    <IndicatorsSection>
      <Indicator label="Disponibilité sur 12 mois" value="99,95 %" caption="Objectif 99,5 %" />
      <Indicator label="Pannes sur 12 mois" value="4" caption="Dont 1 avec personne bloquée" />
      <Indicator label="Prochaine visite" value="8 janv." dot="success" caption="Julien Marchand" />
      <Indicator label="Facturé sur 12 mois" value="3 840 €" caption="Contrat complet" />
    </IndicatorsSection>
  ),
};

/** Une valeur hors de son objectif, et seulement elle, passe en rouge ; un point dit un état. */
export const HorsObjectif: Story = {
  render: () => (
    <IndicatorsSection>
      <Indicator label="Disponibilité sur 12 mois" value="96,20 %" tone="danger" caption="Objectif 99,5 %" />
      <Indicator label="Pannes sur 12 mois" value="11" tone="danger" caption="Contre 3 l'an passé" />
      <Indicator label="Contrôle technique" value="Échu" dot="danger" caption="Depuis le 30 nov." />
      <Indicator
        label="Visite d'entretien"
        value="En retard"
        dot="warning"
        caption="Prévue le 2 déc."
        action={<Button variant="outline" size="sm">Planifier la visite</Button>}
      />
    </IndicatorsSection>
  ),
};

export const ValeurConforme: Story = {
  render: () => (
    <IndicatorsSection>
      <Indicator label="Écarts levés sur 12 mois" value="18" tone="success" caption="Sur 18 relevés" />
      <Indicator label="Taux de connaissance" value="92 %" caption="Fiche technique" />
    </IndicatorsSection>
  ),
};
