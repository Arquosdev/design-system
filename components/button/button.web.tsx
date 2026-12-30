'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../_lib/cn';
import { Icon } from '../icon/icon.web';
import { useToast } from '../toast/toast.web';
import { availability, availabilityAttributes, blocksActivation } from './button.logic';

/**
 * Base shadcn/ui (`new-york`), habillée aux tokens Arquos.
 *
 * Les noms de variantes et de tailles sont ceux de shadcn — `default`,
 * `secondary`, `outline`, `ghost`, `destructive`, `link`. C'est ce qui permet
 * de coller un extrait de leur documentation sans le retoucher. Seules les
 * couleurs changent, et elles viennent des variables que
 * `tokens.tailwind.css` traduit depuis les tokens.
 *
 * **La forme est celle des boutons d'Intercom** (Thomas, 04/11/2026, relevée
 * sur Refero) : 32 px de haut (`controlHeight.md`), angles à 6 px
 * (`radius.control`), 14 px semi-gras, marges intérieures de 12 px. Le petit
 * fait 28, le grand 40. Les teintes restent celles d'Arquos.
 */
/*
  LES BOUTONS FAÇON SUPABASE (Louis, 12/11/2026) : une seule taille de travail,
  28 px, texte de 12 px en graisse 500, icônes de 14 px, rembourrage de 10 px,
  arrondi de 6 px — partout, panneaux et boîtes de dialogue compris.
  - secondaire (`outline`) : fond blanc, AUCUNE bordure, le contour est une
    ombre (`shadow-control`), plus franche au survol, et un dégradé à peine gris (`relief-outline`) ;
  - principal : la même forme, en relief (`relief-primary`, Louis, 29/12/2026) : dégradé, filet,
    trait clair en haut. Le filet est une ombre intérieure : la taille ne bouge pas ;
  - destructif : le relief du principal, en rouge (`relief-destructive`) ;
  - inactif : la même forme, grise et à plat, sans ombre portée (`shadow-control-inactive`) ;
  - le fantôme et le lien ne changent pas.
*/
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-[calc(var(--spacing-xs)+var(--spacing-xxs))] whitespace-nowrap rounded-control ' +
    'text-caption font-medium transition-[background-color,box-shadow,color] outline-none ' +
    'focus-ring ' +
    'disabled:pointer-events-none disabled:opacity-50 ' +
    '[&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary relief-primary text-primary-foreground',
        secondary: 'bg-secondary relief-secondary text-secondary-foreground',
        outline: 'bg-bg relief-outline text-text shadow-control hover:shadow-control-hover',
        ghost: 'text-muted-foreground hover:text-primary',
        destructive: 'bg-destructive relief-destructive text-destructive-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-(--arq-control-sm) px-[calc(var(--spacing-sm)+var(--spacing-xxs))]',
        sm: 'h-(--arq-control-sm) px-[calc(var(--spacing-sm)+var(--spacing-xxs))]',
        lg: 'h-(--arq-control-md) px-md',
        icon: 'size-(--arq-control-sm) px-0',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

/**
 * L'habillage d'un bouton NON CLIQUABLE — la même plaque grise quelle que soit
 * la variante, et c'est le point.
 *
 * Louis, le 01/09/2026 : « on dirait que c'est un bouton qui est cliquable ».
 * `opacity-50` gardait la couleur de la variante — un bleu fondu reste un bouton
 * bleu, et il promet le geste. Une plaque grise pleine ne ressemble à aucune
 * variante active : elle se lit comme un état, pas comme une action de moindre
 * poids.
 *
 * **Les deux teintes sont des jetons, et c'est ce qui les rend mesurables.**
 * `check-contraste.mjs` apparie `inactiveBg` et `onInactiveBg` à la source :
 * 5,99 pour 1, contre 2,33 pour le libellé blanc sur le bleu fondu d'avant.
 * Aucun des deux contrôles ne voyait ce texte-là — le lecteur de classes ne sait
 * pas fondre une opacité, et axe exempte du contraste ce qui porte
 * `aria-disabled`.
 *
 * Exportée : `IconButton` porte le même état, et deux plaques grises qui
 * divergeraient se verraient côte à côte dans une barre d'outils.
 *
 * Les `hover:` sont neutralisés un par un : `tailwind-merge` range un
 * `hover:bg-*` dans un autre groupe qu'un `bg-*`, donc sans ça le survol
 * repeindrait le bouton en bleu — le rendant cliquable à l'œil au moment précis
 * où l'on cherche à savoir s'il l'est.
 */
export const INACTIVE_SURFACE =
  'cursor-not-allowed bg-inactive-bg text-on-inactive-bg shadow-control-inactive ' +
  'hover:bg-inactive-bg hover:text-on-inactive-bg hover:shadow-control-inactive hover:no-underline';

/**
 * L'habillage d'un LIEN non cliquable (`variant="link"`) : un texte gris, sans plaque ni
 * soulignement au survol. La plaque grise d'`INACTIVE_SURFACE` ferait d'un texte un bouton, ce
 * qu'il n'est pas : c'est la couleur qui dit l'état, le bleu promettant le geste et le gris non.
 * Le geste seul d'une ligne de tableau (`RowActions`, ticket 1246t8za6ne) en est le premier usage.
 */
export const INACTIVE_LINK = 'cursor-not-allowed text-text-muted hover:no-underline';

export interface ButtonProps
  extends React.ComponentPropsWithoutRef<'button'>,
    VariantProps<typeof buttonVariants> {
  /** Rend l'enfant à la place du `<button>`, en lui passant les styles. */
  asChild?: boolean;
  /**
   * Le geste est impossible ICI, MAINTENANT, et il y a une raison qu'on peut dire.
   *
   * À préférer à `disabled` chaque fois qu'une raison existe : le bouton reste
   * focalisable et survolable, donc capable de la porter. `disabled` pose
   * `pointer-events-none` et rend le bouton muet.
   */
  inactive?: boolean;
  /**
   * Pourquoi le geste est impossible — une phrase, en français, telle qu'on la
   * dirait.
   *
   * Elle devient l'infobulle et la description accessible, et un clic la dit en bas de l'écran
   * (toast en `error`). **Ne pas la passer
   * quand la phrase est déjà écrite à côté du bouton** : un lecteur d'écran la
   * lirait deux fois. Mais l'une des deux doit exister — un bouton inactif muet
   * est le défaut qu'on corrige, pas une variante acceptable.
   */
  inactiveReason?: string;
  /**
   * Le geste est EN COURS (un enregistrement, un envoi) : le bouton se désactive, une
   * petite roue de 14 px prend la place de son icône (ou se pose devant le libellé),
   * et le libellé NE CHANGE PAS. Un chargement ne s'écrit jamais : pas de
   * « Enregistrement… » (Louis, 12/11/2026). `aria-busy` le dit au lecteur d'écran.
   */
  loading?: boolean;
}

/** Une roue de 14 px, à la place de l'icône d'un bouton en cours. */
const Roue = () => <Icon role="loading" size="sm" className="animate-spin motion-reduce:animate-none" />;

/** Les enfants d'un bouton en cours : la roue à la place de l'icône de tête (ou devant le libellé). */
export const withLoadingSpinner = (children: React.ReactNode): React.ReactNode => {
  const enfants = React.Children.toArray(children);
  const i = enfants.findIndex((c) => !(typeof c === 'string' && c.trim() === ''));
  const premier = enfants[i];
  // L'icône de tête cède sa place à la roue ; sans icône, la roue se pose devant le libellé.
  if (React.isValidElement(premier) && (premier.type === Icon || (premier.props as { role?: unknown }).role !== undefined)) {
    return [...enfants.slice(0, i), <Roue key="roue" />, ...enfants.slice(i + 1)];
  }
  return [<Roue key="roue" />, ...enfants];
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, asChild = false, type, inactive, inactiveReason, disabled, onClick, loading, children, ...props },
    ref,
  ) => {
    const Component = asChild ? Slot : 'button';
    const state = availability({ inactive, disabled: disabled || loading });
    const bloque = blocksActivation(state);
    const { announce } = useToast();

    return (
      <Component
        ref={ref}
        // Sans ça, un bouton dans un formulaire le soumet au clic — la cause la
        // plus fréquente de « la page se recharge toute seule ». shadcn ne le
        // pose pas ; c'est notre seul écart de comportement, et il est voulu.
        type={asChild ? undefined : (type ?? 'button')}
        /*
          De quoi reconnaître un bouton du design system d'un bouton redessiné à
          la main. Un test qui compare des pixels ne fait pas la différence : un
          bouton recopié avec les bonnes valeurs passe, et se met à diverger au
          premier état — survol, désactivé — que la mesure ne prend pas. Même
          raison que `data-role` sur `Icon` et `data-colonne` sur `RecordTable`.
        */
        data-arq="button"
        // La taille dans le DOM : un bouton d’icône seule (`icon`) est un outil, que la règle
        // des en-têtes (`HeaderActions`) ne compte pas parmi les actions.
        data-size={size ?? 'default'}
        // La variante dans le DOM : la règle de l'en-tête (`HeaderActions`) compte les bleus et les
        // secondaires au rendu, sans relire des classes qui changent avec le dessin.
        data-variant={variant ?? 'default'}
        {...availabilityAttributes(state, inactiveReason)}
        /*
          Un bouton inactif REÇOIT le clic — c'est le prix de son atteignabilité,
          et c'est ce qui lui permet d'ouvrir un `Popover` d'explication. Le
          composant l'avale donc lui-même : un `onClick` posé dessus ne part pas,
          et l'appelant n'a rien à se rappeler.

          `stopPropagation` en plus de `preventDefault` : sans lui, un bouton
          inactif posé dans une ligne cliquable ouvrirait la fiche.

          ET LE CLIC DIT LA RAISON, en bas de l'écran (Louis, 30/12/2026, ticket 1246t8zbzhe :
          « quand tu cliques sur un bouton grisé parce que tu as pas les droits, là tu dois avoir
          l'alerte ») : l'infobulle ne se trouve qu'en attendant au survol, et jamais au doigt.
        */
        onClick={
          bloque
            ? (e: React.MouseEvent<HTMLButtonElement>) => {
                e.preventDefault();
                e.stopPropagation();
                if (state === 'inactive' && inactiveReason) announce(inactiveReason, { tone: 'error' });
              }
            : onClick
        }
        className={cn(buttonVariants({ variant, size }), inactive && !disabled && !loading && (variant === 'link' ? INACTIVE_LINK : INACTIVE_SURFACE), className)}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading && !asChild ? withLoadingSpinner(children) : children}
      </Component>
    );
  },
);
Button.displayName = 'Button';
