'use client';

import * as React from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';

import { cn } from '../_lib/cn';
import { sansAnneauALaSouris } from '../_lib/modalite';
import { useConteneurFlottant } from '../_lib/conteneur-flottant';

/*
  Repris de shadcn/ui (`npx shadcn@latest add popover`), habillé aux tokens
  Arquos. Les noms exportés et la composition sont ceux de shadcn ; la primitive
  est Radix `Popover`.

  Un seul écart : l'animation vient de nos tokens, celle de shadcn s'appuyant
  sur `tw-animate-css`.
*/

/*
  UN CLIC AILLEURS REFERME TOUJOURS LA FENÊTRE (Louis, 13/12/2026 : « les groupes focus restent
  affichés quand on clique sur autre chose », le menu d'une ligne resté par-dessus le panneau
  « Nouvelle astreinte »).

  Radix attend la FIN du clic pour refermer une fenêtre flottante (`deferPointerDownOutside`, Popover
  1.1.23) : il note l'appui dehors, puis referme au `click`. Si ce clic ouvre un panneau modal (un
  `Sheet`), le panneau se monte pendant le clic, la couche du menu se réabonne, et l'attente notée
  est effacée : le menu reste ouvert, par-dessus le panneau. Tout bouton qui ouvre un panneau le
  faisait, pour tout `Popover` du design system (menus « Actions », combobox, dates, couleurs).

  La racine retient donc de quoi refermer, et `PopoverContent` rattrape le cas : après un clic qui a
  commencé dehors, si la fenêtre est encore là, elle passe par les mêmes rappels que Radix
  (`onPointerDownOutside`, `onInteractOutside` : un appelant qui les empêche garde la main, comme le
  champ d'un combobox), puis se referme.
*/
const Refermer = React.createContext<(() => void) | null>(null);

export function Popover({ open, defaultOpen = false, onOpenChange, ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  const [interne, setInterne] = React.useState(defaultOpen);
  const controle = open !== undefined;
  const changer = React.useCallback((o: boolean) => {
    if (!controle) setInterne(o);
    onOpenChange?.(o);
  }, [controle, onOpenChange]);
  const refermer = React.useCallback(() => changer(false), [changer]);
  return (
    <Refermer.Provider value={refermer}>
      <PopoverPrimitive.Root {...props} open={controle ? open : interne} onOpenChange={changer} />
    </Refermer.Provider>
  );
}

/** Le nom de l'événement que Radix passe à `onPointerDownOutside` : les rappels le reçoivent pareil. */
const APPUI_DEHORS = 'dismissableLayer.pointerDownOutside';

type RappelsDehors = Pick<
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>,
  'onPointerDownOutside' | 'onInteractOutside'
>;

/** Referme la fenêtre après un clic commencé dehors que Radix a laissé passer. */
function useClicDehors(rappels: RappelsDehors) {
  const refermer = React.useContext(Refermer);
  const noeud = React.useRef<HTMLDivElement | null>(null);
  // Un appui DANS l'arbre React de la fenêtre (une liste portée ailleurs, un sous-menu) n'est pas dehors.
  const dedans = React.useRef(false);
  const derniers = React.useRef(rappels);
  React.useLayoutEffect(() => {
    derniers.current = rappels;
  });

  React.useEffect(() => {
    if (!refermer) return;
    const doc = noeud.current?.ownerDocument ?? document;
    let appui: PointerEvent | null = null;
    let minuterie: ReturnType<typeof setTimeout> | undefined;

    const surAppui = (e: PointerEvent) => {
      const dansLArbre = dedans.current;
      dedans.current = false;
      appui = null;
      const contenu = noeud.current;
      const cible = e.target;
      if (dansLArbre || !contenu || !(cible instanceof Node) || contenu.contains(cible)) return;
      // La gâchette bascule la fenêtre elle-même : la refermer ici la rouvrirait aussitôt.
      const gachette = contenu.id ? doc.querySelector(`[aria-controls="${CSS.escape(contenu.id)}"]`) : null;
      if (gachette?.contains(cible)) return;
      appui = e;
    };

    const surClic = () => {
      const origine = appui;
      appui = null;
      if (!origine) return;
      clearTimeout(minuterie);
      // Après Radix : s'il a refermé, la fenêtre est démontée et ce délai est annulé.
      minuterie = setTimeout(() => {
        const cible = origine.target;
        if (!noeud.current?.isConnected || !(cible instanceof EventTarget)) return;
        const evenement = new CustomEvent(APPUI_DEHORS, { bubbles: false, cancelable: true, detail: { originalEvent: origine } });
        // Envoyé SUR la cible, comme Radix : un rappel lit `event.target`.
        cible.addEventListener(APPUI_DEHORS, (ev) => {
          const r = derniers.current;
          r.onPointerDownOutside?.(ev as Parameters<NonNullable<RappelsDehors['onPointerDownOutside']>>[0]);
          r.onInteractOutside?.(ev as Parameters<NonNullable<RappelsDehors['onInteractOutside']>>[0]);
        }, { once: true });
        cible.dispatchEvent(evenement);
        if (!evenement.defaultPrevented) refermer();
      }, 0);
    };

    // Au tour suivant : l'appui qui a ouvert la fenêtre ne compte pas.
    const debut = setTimeout(() => {
      doc.addEventListener('pointerdown', surAppui);
      doc.addEventListener('click', surClic);
    }, 0);
    return () => {
      clearTimeout(debut);
      clearTimeout(minuterie);
      doc.removeEventListener('pointerdown', surAppui);
      doc.removeEventListener('click', surClic);
    };
  }, [refermer]);

  return { noeud, marquerDedans: () => { dedans.current = true; } };
}

export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;

export const PopoverContent = React.forwardRef<
  React.ComponentRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = 'start', sideOffset = 4, onCloseAutoFocus, onPointerDownCapture, ...props }, ref) => {
  /* Dans un panneau, la liste se pose DANS le panneau : posée à la racine, le
     blocage du défilement du panneau la rendait immobile sous la molette. Voir
     `conteneur-flottant` (v2.37.0, #80). */
  const conteneur = useConteneurFlottant();
  const { noeud, marquerDedans } = useClicDehors({
    onPointerDownOutside: props.onPointerDownOutside,
    onInteractOutside: props.onInteractOutside,
  });
  return (
  <PopoverPrimitive.Portal container={conteneur ?? undefined}>
    <PopoverPrimitive.Content
      ref={(el) => {
        noeud.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      }}
      align={align}
      sideOffset={sideOffset}
      className={cn(
        /* Un seul contour : celui de l'ombre de fenêtre (`shadow-pop` porte son anneau d'1 px) ; une
           `border` de plus le doublait (Louis, 12/11/2026, sélecteur d'agence). */
        'z-(--arq-layer-flottant) rounded-block bg-bg p-base text-text shadow-pop outline-none',
      /* Même raison que dans `Select` : sur un contenu posé par le positionneur,
         l'animation de sortie ne démarre pas et Radix ne démonte donc jamais.
         Le menu restait dans la page, fermé mais présent, et les couches
         empilées finissaient par avaler le clic qui rouvrait le champ. */
        'data-[state=open]:animate-voile-entree',
        /* JAMAIS AU-DELÀ DU BORD DE L'ÉCRAN (Louis, 09/12/2026, après « Panne » hors d'atteinte
           chez Céline) : un menu, un combobox ou une fenêtre flottante prend au plus la hauteur
           qui reste du côté où il s'ouvre, et défile au-delà. Même règle que `Select`. */
        'max-h-(--radix-popover-content-available-height) overflow-y-auto',
        className,
      )}
      {...props}
      // Refermé à la souris, le focus ne revient pas sur la gâchette : pas d'anneau qui reste.
      onCloseAutoFocus={sansAnneauALaSouris(onCloseAutoFocus)}
      onPointerDownCapture={(e) => {
        marquerDedans();
        onPointerDownCapture?.(e);
      }}
    />
  </PopoverPrimitive.Portal>
  );
});
PopoverContent.displayName = 'PopoverContent';
