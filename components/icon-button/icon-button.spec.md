---
name: IconButton
status: stable
layer: generique
role: Déclencher une action représentée par une icône seule, sans perdre son nom accessible.
keywords: [bouton, icone, action, telecharger, editer, fermer, supprimer]
platforms: [web, mobile]
replaces:
  web: [public/fiche/index.html — boutons carrés recopiés inline]
  mobile:
    - components/IconButton.tsx
    - components/RowEditButton.tsx
---

# IconButton

## Quand l'utiliser

- Une action répétée en fin de ligne, où un libellé alourdirait la liste :
  télécharger un document, corriger une ligne.
- Une action dont l'icône est universellement lue : fermer, agrandir.

## Quand NE PAS l'utiliser

- **Pour une action importante ou rare.** Une icône seule se devine ; l'action
  principale d'un écran mérite un mot. Utiliser `Button`.
- **Pour une icône dont le sens n'est pas évident** sans son libellé — au moindre
  doute, écrire le mot.
- **Comme simple décoration** : un pictogramme non cliquable n'est pas un bouton,
  c'est un `<svg aria-hidden>`.

## Props

| Prop        | Type                                    | Défaut       | Rôle                                    |
| ----------- | --------------------------------------- | ------------ | --------------------------------------- |
| `label`     | `string`                                | —            | **Obligatoire.** Nom accessible (`aria-label`) et infobulle (`title`) |
| `icon`      | `ReactNode`                             | —            | L'icône, en `currentColor` (14 px imposés) |
| `variant`   | `'outline' \| 'soft' \| 'ghost' \| 'solid'` | `'outline'`  | Poids visuel. `solid` : l'action d'un compositeur (envoyer), pleine et marine (`brand`) ; une seule par compositeur |
| `size`      | `'sm' \| 'md'`                          | `'md'`       | **Les deux valent 30 × 30** (`--arq-control-sm`), icône de 14 px : `sm` est gardé pour compatibilité, sans effet propre |
| `inactive`  | `boolean`                               | `false`      | Le geste est impossible ici, et on peut dire pourquoi |
| `inactiveReason` | `string`                           | —            | La raison — s'ajoute au `label` dans l'infobulle, et un clic la dit en bas de l'écran (web) |
| `disabled`  | `boolean`                               | `false`      | Retire le contrôle |

Plus les attributs d'un `<button>` HTML, sauf `children`. Le bouton transmet sa
`ref`. Mobile seulement : `rond` (un rond plutôt qu'un carré arrondi, à côté d'un
avatar) et la variante `surface` (blanc sans bordure ni ombre, posé sur le fond
gris d'un écran, comme le bouton carte de l'en-tête d'une liste) ; voir « Mobile ».

`label` est obligatoire par construction : un bouton sans texte visible qui n'a
pas de nom accessible est muet pour un lecteur d'écran.

## Exemples

```tsx
import { IconButton } from '@arquos/design-system/web';

<IconButton label={`Télécharger ${doc.name}`} icon={<IconeTelechargement />} onClick={download} />
<IconButton label="Corriger cette ligne" icon={<Icon role="edit" />} variant="ghost" />
```

Le libellé nomme **la cible**, pas seulement le geste : « Télécharger le carnet
d'entretien » vaut mieux que « Télécharger », répété quinze fois dans une liste.

## États

- **Survol** : `outline` prend le fond `bgHover` et l'ombre `shadow-control-hover` ;
  `ghost` le fond `bgMuted` ; `soft` passe à 80 % d'opacité, `solid` éclaircit son dégradé
  (`relief-brand`, le relief du bouton principal dans le marine).
- **Inactif** (`inactive`) : la plaque grise de `Button` — la même surface
  (`INACTIVE_SURFACE`), parce qu'un bouton d'icône et un bouton de texte inactifs
  se retrouvent côte à côte dans une barre d'outils. Il garde le focus et le
  survol, donc son infobulle dit pourquoi. Voir `button.spec.md`, section
  « `inactive` ou `disabled` » : la règle est la même.
- **Désactivé** (`disabled`) : opacité 0.5, `pointer-events-none`, plus d'interaction.
- **Focus clavier** : contour de 1,5 px en `primary`, décalé de 2 px (`focus-ring`,
  au `:focus-visible` seulement).

## Accessibilité

- `label` alimente `aria-label` **et** `title` : le premier pour les lecteurs
  d'écran, le second pour l'infobulle au survol. Avec `inactiveReason`, le
  `title` devient « `label` — raison » ; l'`aria-label` reste le `label`.
- Un bouton `inactive` porte `aria-disabled` et reste dans l'ordre de tabulation.
- La cible fait 28 × 28 dans les deux tailles, **sous la cible tactile de
  44 pt** : c'est un contrôle de pointeur. Au doigt, prendre le natif.
- L'icône est `aria-hidden` : c'est le bouton qui porte le nom, pas le dessin.

## Mobile

`icon` prend un **rôle** et non un nœud (même raison que `Button` : c'est le
bouton qui peint l'icône). `size` : `sm` **36**, `md` **44** — les crans du
mobile ; `sm` se touche sur 44 par un `hitSlop` (`debordTactile`). `label` reste
obligatoire : il devient `accessibilityLabel`. Arrondi `radius.control`, ou un
rond avec `rond`.

Divergences avec le web :

- variantes `outline`, `soft`, `ghost`, `solid` **et `surface`** ; `solid` y est
  le bleu `primary` (le « + » de l'en-tête d'une liste, la seule action pleine de
  l'écran), et non le marine du web ;
- l'encre de `outline` et `ghost` est `textMuted` (le web écrit `outline` en `text`) ;
- **pas d'`inactive` ni d'`inactiveReason`** : seul `disabled` existe (opacité 0.5).
