'use client';

import * as React from 'react';
import { Toast as ToastPrimitive } from 'radix-ui';

import { Icon } from '../icon/icon.web';
import { cn } from '../_lib/cn';
import type { IconRole } from '../../src/icons';

/**
 * Trois tons, et chacun dit ce qui vient de se passer (Louis, 13/12/2026 :
 * « il faudrait qu'elles soient vertes quand c'est un succès ») :
 *
 * - `success` : ce qu'on vient de faire a réussi. Vert, sur la paire du succès.
 * - `error` : ce qu'on vient de faire a échoué. Rouge, sur la paire du danger.
 * - `info` : une information sans verdict (un lien copié, un téléchargement
 *   lancé). Neutre, sombre, comme avant.
 *
 * Une confirmation se lit d'un œil et disparaît ; un refus doit être lu.
 * D'où deux durées, et deux façons de l'annoncer à un lecteur d'écran.
 */
export type ToastTone = 'info' | 'success' | 'error';

/**
 * Le plancher de chaque ton. Reprises du module actuel (index.html:3908) :
 * 2,2 s pour une confirmation, 12 s pour un refus.
 */
const DURATIONS: Record<ToastTone, number> = { info: 2200, success: 2200, error: 12000 };

/**
 * Un message long se lit plus longtemps qu'« Enregistré ». Depuis que les
 * bandeaux de confirmation sont devenus des toasts (13/12/2026), certains
 * comptent soixante-dix signes : « Absence enregistrée : 4 visites et 0
 * dépannage basculés sur Florian Mandin. » À 2,2 s, il partait avant d'être lu.
 * Une seconde, puis 50 ms par signe, sans dépasser 8 s ; le survol l'arrête.
 */
function duree(message: string, tone: ToastTone): number {
  return Math.max(DURATIONS[tone], Math.min(8000, 1000 + message.length * 50));
}

/**
 * La teinte de chaque ton. Le succès et l'échec prennent la paire de leur état
 * et le filet du `Banner` du même ton : le même vert dit la même chose dans la
 * page et en bas de l'écran. L'information garde le fond sombre neutre.
 */
const TEINTES: Record<ToastTone, string> = {
  info: 'border-text bg-text text-text-on-dark',
  success: 'border-success-border bg-success-bg text-on-success-bg',
  error: 'border-danger-border bg-danger-bg text-on-danger-bg',
};

/** Le glyphe de chaque ton : les mêmes que ceux des bandeaux du produit. */
const ICONES: Record<ToastTone, IconRole> = {
  info: 'info',
  success: 'compliant',
  error: 'warning',
};

/** Le bouton de fermeture et l'action, sur le fond sombre ou sur un fond pâle. */
const SUR_FOND: Record<ToastTone, { action: string; fermer: string }> = {
  info: {
    action: 'text-text-on-dark focus-visible:ring-white',
    fermer: 'bg-white/15 hover:bg-white/25 focus-visible:ring-white',
  },
  success: {
    action: 'text-on-success-bg focus-visible:ring-success',
    fermer: 'bg-success/10 hover:bg-success/20 focus-visible:ring-success',
  },
  error: {
    action: 'text-on-danger-bg focus-visible:ring-danger',
    fermer: 'bg-danger/10 hover:bg-danger/20 focus-visible:ring-danger',
  },
};

/**
 * Le temps de se raviser (audit design du 11/10/2026, A3-10) : cinq secondes,
 * celles de Linear et de Gmail. Un message à défaire reste plus longtemps
 * qu'une simple confirmation, sans quoi « Annuler » partirait avant d'être lu.
 */
const DUREE_ANNULABLE = 5000;

/**
 * Le geste qu'un message propose : « Annuler » le plus souvent. Il n'est pas
 * un second bouton d'action ; il défait ce qui vient d'être fait.
 */
export interface ToastAction {
  label: string;
  onAction: () => void;
}

/**
 * Au-delà, l'empilement couvre le bas de l'écran et cache ce qui vient d'être
 * corrigé. Le plus ancien s'efface.
 */
const MAX_VISIBLE = 3;

export interface Announcement {
  id: number;
  message: string;
  tone: ToastTone;
  action?: ToastAction;
  persistent?: boolean;
}

export interface AnnounceOptions {
  tone?: ToastTone;
  /** Un geste dans le message (« Annuler ») ; il le garde cinq secondes. */
  action?: ToastAction;
  /**
   * Le message reste jusqu'à ce qu'on prenne son action ou qu'on le ferme.
   * Pour ce qui ne se rattrape pas en relisant l'écran : la page d'une
   * version périmée, dont l'enregistrement ne part plus avant « Recharger »
   * (ticket 1246t8z9bxe). Une confirmation n'en a jamais besoin.
   */
  persistent?: boolean;
  /**
   * Appelé quand le message part SANS que son action ait été prise : délai
   * écoulé ou bandeau fermé. C'est là qu'un retrait différé s'exécute.
   */
  onClose?: () => void;
}

export interface ToastContext {
  /** Un message passager en bas d'écran. */
  announce: (message: string, options?: AnnounceOptions) => void;
}

const Context = React.createContext<ToastContext | null>(null);

/**
 * Le raccourci qui donne accès aux annonces.
 *
 * Hors `ToastProvider`, il ne lève pas : un composant du design system ne doit
 * pas faire tomber l'écran parce que l'hôte n'a pas monté le fournisseur. Le
 * message part alors dans la console, où on le retrouvera.
 */
export function useToast(): ToastContext {
  const ctx = React.useContext(Context);
  return (
    ctx ?? {
      announce: (message) =>
        console.warn('[design-system] Toast hors ToastProvider :', message),
    }
  );
}

export interface ToastProviderProps {
  children: React.ReactNode;
}

/**
 * À monter une fois, autour de l'écran. Il porte le contexte ET la zone
 * d'affichage : deux composants séparés laisseraient monter l'un sans l'autre,
 * et les messages partiraient dans le vide sans que rien ne le signale.
 */
export function ToastProvider({ children }: ToastProviderProps) {
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
  const prochain = React.useRef(0);
  /* Ce qu'il faut appeler quand un message part sans que son action ait été
     prise. Gardé hors de l'état : on l'appelle une fois, à la fermeture. */
  const fermetures = React.useRef(new Map<number, () => void>());

  const retirer = React.useCallback((id: number) => {
    const f = fermetures.current.get(id);
    fermetures.current.delete(id);
    setAnnouncements((list) => list.filter((a) => a.id !== id));
    f?.();
  }, []);

  const announce = React.useCallback(
    (message: string, options?: AnnounceOptions) => {
      const id = ++prochain.current;
      const tone = options?.tone ?? 'info';
      if (options?.onClose) fermetures.current.set(id, options.onClose);
      setAnnouncements((list) => {
        const suivante = [...list, { id, message, tone, action: options?.action, persistent: options?.persistent }];
        /* Le plus ancien s'efface au-delà de trois : son retrait différé doit
           s'exécuter quand même, sinon il ne partirait jamais. */
        for (const vieux of suivante.slice(0, -MAX_VISIBLE)) {
          const f = fermetures.current.get(vieux.id);
          fermetures.current.delete(vieux.id);
          if (f) queueMicrotask(f);
        }
        return suivante.slice(-MAX_VISIBLE);
      });
    },
    [],
  );

  const agir = React.useCallback((a: Announcement) => {
    // L'action prise, le message part SANS sa fermeture : le geste est défait.
    fermetures.current.delete(a.id);
    setAnnouncements((list) => list.filter((x) => x.id !== a.id));
    a.action?.onAction();
  }, []);

  const value = React.useMemo(() => ({ announce }), [announce]);

  return (
    <Context.Provider value={value}>
      {/* Balayage vers le bas : le bandeau est ancré en bas, l'écarter d'un
          geste doit aller dans le sens où il sort de l'écran. */}
      <ToastPrimitive.Provider swipeDirection="down">
        {children}

        {announcements.map((a) => (
          <ToastPrimitive.Root
            key={a.id}
            duration={
              a.persistent
                ? Infinity
                : a.action
                  ? Math.max(DUREE_ANNULABLE, duree(a.message, a.tone))
                  : duree(a.message, a.tone)
            }
            // `foreground` interrompt le lecteur d'écran, `background` attend
            // qu'il ait fini. Un refus ne peut pas attendre.
            type={a.tone === 'error' ? 'foreground' : 'background'}
            onOpenChange={(ouvert) => !ouvert && retirer(a.id)}
            data-tone={a.tone}
            className={cn(
              // « ! » : un panneau ouvert après le message lui retirait le clic (Radix pose `none` en style), « Recharger » compris.
              'pointer-events-auto! flex max-w-[min(640px,calc(100vw-48px))] items-start gap-md',
              'rounded-control border py-sm pr-sm pl-md text-small font-medium shadow-pop',
              TEINTES[a.tone],
              'data-[state=closed]:opacity-0 data-[swipe=end]:opacity-0',
              'transition-opacity duration-(--arq-duration-rapide)',
            )}
          >
            {/* Le glyphe se centre sur la PREMIÈRE ligne du message : sur un
                message de deux lignes, il reste en face du début de la phrase. */}
            <span aria-hidden className="flex h-[calc(var(--spacing-lg)+var(--spacing-xxs))] shrink-0 items-center">
              <Icon role={ICONES[a.tone]} size="sm" className="size-3.5" />
            </span>
            <ToastPrimitive.Title className="self-center text-pretty">{a.message}</ToastPrimitive.Title>
            {a.action ? (
              <ToastPrimitive.Action
                altText={a.action.label}
                onClick={(e) => { e.preventDefault(); agir(a); }}
                className={cn(
                  'shrink-0 rounded-control px-xs text-small font-semibold underline-offset-2',
                  'outline-none hover:underline focus-visible:ring-2',
                  SUR_FOND[a.tone].action,
                )}
              >
                {a.action.label}
              </ToastPrimitive.Action>
            ) : null}
            <ToastPrimitive.Close
              aria-label="Masquer ce message"
              title="Masquer ce message"
              className={cn(
                'size-[calc(var(--spacing-lg)+var(--spacing-xxs))] shrink-0 rounded-control text-caption leading-none',
                'outline-none focus-visible:ring-2',
                SUR_FOND[a.tone].fermer,
              )}
            >
              ✕
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        ))}

        {/* `pointer-events-none` sur la zone, rétabli sur chaque bandeau : sinon
            une bande invisible au bas de l'écran avalerait les clics. */}
        {/* En français, et pas « Notifications » : la zone se confondait avec la
            page Notifications du produit (Radix l'annonce « Notifications (F8) »). */}
        <ToastPrimitive.Viewport
          label="Messages ({hotkey})"
          className={cn(
            'pointer-events-none fixed bottom-lg left-1/2 z-(--arq-layer-notification) flex -translate-x-1/2',
            'flex-col-reverse items-center gap-sm outline-none',
          )}
        />
      </ToastPrimitive.Provider>
    </Context.Provider>
  );
}
