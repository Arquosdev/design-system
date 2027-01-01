'use client';

import * as React from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';

/**
 * Ce que la correction en place dit au contrôle qu'elle contient.
 *
 * `InPlace` dessine le cadre et pose « Enregistrer » et « Annuler ». Le contrôle qu'il porte
 * (`Combobox`, `SearchPicker`, `DateField`) retire donc son propre cadre, prend la police de la
 * valeur, et range les deux boutons au pied de sa liste quand elle couvre leur place.
 */
export interface InPlaceControl {
  /** Le cadre de la saisie : la liste s'aligne sur lui, pas sur le contrôle qu'il entoure. */
  frame: React.RefObject<HTMLDivElement | null>;
  /** Les deux boutons, à poser au pied de la liste ; `null` quand ils restent visibles à droite. */
  actions: React.ReactNode;
  /** La liste du contrôle s'ouvre ou se ferme. */
  onListOpen: (open: boolean) => void;
  /** Le contrôle refuse sa frappe : la raison, dite sous le champ par `InPlace`. */
  onRefusal: (refusal: string | null) => void;
  /** Enregistre la saisie. Pour un contrôle à texte libre dont la liste est ouverte sans choix : Entrée y est à lui. */
  save: () => void;
}

export const InPlaceContext = React.createContext<InPlaceControl | null>(null);

export const useInPlaceControl = () => React.useContext(InPlaceContext);

/**
 * Annonce l'état de la liste à la correction en place ; ne fait rien ailleurs. Tout contrôle qui ouvre une liste sous
 * lui l'appelle, ceux des applications compris : sinon la liste couvre « Enregistrer » et « Annuler ».
 */
export function useListInPlace(open: boolean): InPlaceControl | null {
  const enPlace = React.useContext(InPlaceContext);
  const annoncer = enPlace?.onListOpen;
  React.useLayoutEffect(() => {
    if (!annoncer) return;
    annoncer(open);
    return () => annoncer(false);
  }, [annoncer, open]);
  return enPlace;
}

/** L'ancre d'une liste : le contrôle lui-même, ou le cadre de la correction en place qui le porte. */
export function AncreDeListe({ frame, children }: { frame?: InPlaceControl['frame']; children: React.ReactElement }) {
  if (!frame) return <PopoverPrimitive.Anchor asChild>{children}</PopoverPrimitive.Anchor>;
  return (
    <>
      <PopoverPrimitive.Anchor virtualRef={frame as React.RefObject<HTMLDivElement>} />
      {children}
    </>
  );
}

/** Le contrôle sans cadre : hauteur d'une ligne de texte, ni bordure ni ombre ni anneau. */
export const IN_PLACE_BARE =
  'h-[1lh] rounded-none border-0 bg-transparent p-0 px-0 shadow-none focus-within:border-0 focus-within:ring-0';

/** Le texte du contrôle prend la police de la valeur qu'il remplace. */
export const IN_PLACE_TEXT = '[font:inherit] leading-[inherit] tracking-[inherit]';
