import type { Meta, StoryObj } from '@storybook/react-vite';

import { ChartBars, ChartLegend, ChartLine, ChartPivot, ChartRanking, ChartShare, KeyFigure } from '../../components/chart/chart.web';
import specification from '../../components/chart/chart.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/Chart',
  component: ChartBars,
  parameters: docsDe(specification),
} satisfies Meta<typeof ChartBars>;

export default meta;
type Story = StoryObj<typeof meta>;

const MOIS = ['déc. 25', 'janv. 26', 'févr. 26', 'mars 26', 'avr. 26', 'mai 26'].map((label, i) => ({ key: String(i), label, href: '#' }));
const MARQUES = ['Otis', 'Schindler', 'Kone', 'Autres'];
const DONNEES = [[14, 9, 6, 5], [16, 10, 7, 6], [13, 8, 6, 4], [14, 13, 10, 6], [12, 9, 5, 5], [11, 8, 6, 4]];
const SERIES = MARQUES.map((m, j) => ({
  key: m, label: m, href: '#',
  points: DONNEES.map((d) => ({ value: d[j], display: String(d[j]), href: '#', hint: `Ouvrir les ${d[j]} dépannages` })),
}));

export const BarresEmpilees: Story = {
  args: { categories: MOIS, series: SERIES, ariaLabel: 'Pannes par mois et par marque' },
  render: (args) => (
    <div className="flex max-w-3xl flex-col gap-md">
      <ChartBars {...args} />
      <ChartLegend series={SERIES} />
    </div>
  ),
};

export const BarresCouchees: Story = {
  args: {
    orientation: 'horizontal',
    categories: ['Angers Nord', 'Angers Sud', 'Segré', 'Cholet', 'Saumur'].map((label) => ({ key: label, label, href: '#' })),
    series: [{ key: 'delai', label: 'Délai', points: ['2 h 50', '3 h 10', '3 h 55', '4 h 35', '5 h 05'].map((display, i) => ({ value: [170, 190, 235, 275, 305][i], display, href: '#' })) }],
    ariaLabel: 'Délai d’intervention par secteur',
  },
  render: (args) => <div className="max-w-md"><ChartBars {...args} /></div>,
};

export const Courbe: Story = {
  args: { categories: MOIS, series: [], ariaLabel: 'Pannes par mois' },
  render: () => (
    <div className="max-w-3xl">
      <ChartLine categories={MOIS} ariaLabel="Pannes par mois, comparées à N-1"
        series={[{ key: 'total', label: 'Pannes', points: DONNEES.map((d) => { const v = d.reduce((a, b) => a + b, 0); return { value: v, display: String(v), href: '#' }; }) }]}
        comparison={{ label: 'N-1', values: [30, 35, 29, 37, 33, 31], displays: ['30', '35', '29', '37', '33', '31'] }} />
    </div>
  ),
};

export const Repartition: Story = {
  args: { categories: [], series: [], ariaLabel: '' },
  render: () => (
    <div className="max-w-md">
      <ChartShare ariaLabel="Stock par emplacement"
        items={[{ key: 'm', label: 'Magasin', value: 31200, display: '31 200 €', href: '#' }, { key: 'v1', label: 'Véhicule de Paul', value: 6400, display: '6 400 €', href: '#' }, { key: 'v2', label: 'Véhicule de Léa', value: 4780, display: '4 780 €', href: '#' }]} />
    </div>
  ),
};

export const TableauCroise: Story = {
  args: { categories: [], series: [], ariaLabel: '' },
  render: () => (
    <ChartPivot ariaLabel="Pannes par secteur et par gravité" rowHeader="Secteur"
      rows={['Angers Nord', 'Cholet', 'Saumur'].map((label) => ({ key: label, label, href: '#' }))}
      columns={['À l’arrêt', 'Dégradé', 'Sans gravité'].map((label) => ({ key: label, label }))}
      cells={[[3, 5, 8], [6, 2, 4], [1, 7, 9]].map((r) => r.map((v) => ({ value: v, display: String(v), href: '#' })))} />
  ),
};

export const Classement: Story = {
  args: { categories: [], series: [], ariaLabel: '' },
  render: () => (
    <div className="max-w-md">
      <ChartRanking ariaLabel="Équipements les plus en panne"
        items={[['53 A 0147 01', 7], ['53 A 0155 01', 6], ['53 A 0163 01', 4]].map(([label, v]) => ({ key: String(label), label: String(label), value: Number(v), display: `${v} pannes`, href: '#' }))} />
    </div>
  ),
};

export const ChiffreCle: Story = {
  args: { categories: [], series: [], ariaLabel: '' },
  render: () => (
    <div className="flex gap-2xl">
      <KeyFigure value="47" delta={{ text: '+12 %', tone: 'negative' }} caption="contre 42 en N-1" href="#" hint="Ouvrir les 47 dépannages" />
      <KeyFigure value="3 h 40" delta={{ text: '−25 min', tone: 'positive' }} caption="contre 4 h 05 en N-1" />
      <KeyFigure value="23" tone="danger" caption="seuil : 15" />
    </div>
  ),
};
