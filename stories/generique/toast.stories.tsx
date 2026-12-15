import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { ToastProvider, useToast } from '../../components/toast/toast.web';
import { Button } from '../../components/button/button.web';
import specification from '../../components/toast/toast.spec.md?raw';
import { docsDe } from '../fiche';

const meta: Meta = {
  title: 'Composants/Générique/Toast',
  component: ToastProvider,
  parameters: { ...docsDe(specification), layout: 'centered' },
};

export default meta;
type Story = StoryObj<typeof meta>;

function Banc() {
  const { announce } = useToast();
  return (
    <div className="flex gap-md">
      <Button
        onClick={() =>
          announce('Absence enregistrée : 4 visites et 0 dépannage basculés sur Florian Mandin.', {
            tone: 'success',
          })
        }
      >
        Un succès
      </Button>
      <Button variant="outline" onClick={() => announce('Document poussé vers le téléchargement.')}>
        Une information
      </Button>
      <Button
        variant="destructive"
        onClick={() =>
          announce("Ce champ est verrouillé par l’agence.", { tone: 'error' })
        }
      >
        Un refus
      </Button>
    </div>
  );
}

/**
 * Trois tons : le succès en vert, l'échec en rouge, l'information neutre. Deux durées : 2,2 s pour une confirmation, qu'on lit d'un œil ; 12 s pour un
 * refus, qu'il faut avoir le temps de lire. Trois messages au plus s'empilent —
 * au-delà, la pile couvrirait ce qu'on vient de corriger.
 */
export const Defaut: Story = {
  render: () => (
    <ToastProvider>
      <Banc />
    </ToastProvider>
  ),
};

function TroisTons() {
  const { announce } = useToast();
  React.useEffect(() => {
    announce('Lien copié.');
    announce('Devis envoyé au client.', { tone: 'success' });
    announce('Impossible de supprimer : la visite est déjà au carnet.', { tone: 'error' });
  }, [announce]);
  return null;
}

/**
 * Les trois tons ensemble, tels qu'ils s'empilent en bas de l'écran. Les
 * teintes sont celles du `Banner` du même ton : le vert d'un succès est le même
 * dans la page et en bas de l'écran.
 */
export const TroisTonsEmpiles: Story = {
  render: () => (
    <ToastProvider>
      <TroisTons />
    </ToastProvider>
  ),
};

function MessagePersistant() {
  const { announce } = useToast();
  React.useEffect(() => {
    announce('Arquos vient d’être mis à jour.', {
      persistent: true,
      action: { label: 'Recharger', onAction: () => undefined },
    });
  }, [announce]);
  return null;
}

/**
 * Un message qui reste jusqu'à son geste ou sa croix : la page d'une version
 * périmée, dont l'enregistrement ne part plus avant « Recharger ».
 */
export const Persistant: Story = {
  render: () => (
    <ToastProvider>
      <MessagePersistant />
    </ToastProvider>
  ),
};
