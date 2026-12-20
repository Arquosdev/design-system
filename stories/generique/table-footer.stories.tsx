import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { TableFooter } from '../../components/table-footer/table-footer.web';
import specification from '../../components/table-footer/table-footer.spec.md?raw';
import { docsDe } from '../fiche';

const meta = {
  title: 'Composants/Générique/TableFooter',
  component: TableFooter,
  parameters: { ...docsDe(specification), layout: 'fullscreen' },
  args: { summary: '828 équipements' },
} satisfies Meta<typeof TableFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Le total seul : une liste qui tient sur une page. */
export const TotalSeul: Story = { args: { summary: '12 contrats' } };

/** Pagination, total et nombre par page : le pied d'une liste longue. */
export const Complet: Story = {
  render: () => {
    const [page, setPage] = React.useState(1);
    const [parPage, setParPage] = React.useState(25);
    const total = 828;
    return (
      <TableFooter
        summary={`${total.toLocaleString('fr-FR')} équipements`}
        page={page}
        pages={Math.ceil(total / parPage)}
        onPage={setPage}
        perPage={parPage}
        perPageOptions={[25, 50, 100]}
        onPerPage={(n) => { setParPage(n); setPage(1); }}
        perPageLabel="Nombre d'équipements par page"
      />
    );
  },
};

export const DernierePage: Story = {
  args: { summary: '57 visites', page: 3, pages: 3, onPage: () => {} },
};
