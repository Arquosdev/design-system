---
name: SearchField
status: beta
layer: generique
role: Filtrer en tapant ce qui est à côté ou dessous — une colonne de gauche, une rubrique, la liste d'un panneau.
keywords: [recherche, chercher, filtrer, loupe, champ, colonne, rubrique, panneau]
platforms: [web]
replaces:
  web:
    - components/recherche-des-reglages.tsx — un Input à bordure marquée, sa loupe posée par-dessus
    - app/(app)/equipment/[id]/sections/safety-products.tsx — idem
    - app/(app)/maintenance/parts/view.tsx — un Input sans loupe
  mobile: []

---

# SearchField

Louis, 14/12/2026 (ticket 1246t8z9apu) : « La barre de recherche dans les réglages est différente
de la barre de recherche dans la barre de navigation principale. Est-ce que c'est normal ? ». Les
champs qui filtrent une colonne ou une rubrique étaient dessinés à la main, chacun à sa façon
(bordure marquée, loupe ou pas, 28 px, texte de 12 px). Ils ont tous le même dessin.

Louis, 30/12/2026 (ticket 1246t8zbvyh) : « elle est grosse par rapport au reste de l'appli […] faut pas
changer la barre de recherche qui est dans la barre de navigation ». Sur la page, le champ prend la
hauteur des boutons ; dans une navigation, il garde celle du bouton « Rechercher ».

## Quand l'utiliser

- Un champ toujours ouvert qui **filtre ce qui est à côté ou dessous** : le menu des Paramètres,
  la liste des conversations de l'assistant, les produits d'un panneau, les candidats d'un panneau
  de rattachement, les pièces proposées pour une panne.

## Quand NE PAS l'utiliser

- **La recherche d'une liste, dans sa barre d'outils** → `ToolbarSearch`, repliée en loupe, « / ».
- **Une palette ou un menu qui cherche** → `CommandInput`, `Combobox`, un sélecteur de référence.
- **Ouvrir la recherche globale** → c'est le bouton « Rechercher » du menu principal, qui ouvre
  la palette ; il porte le même cadre (`searchFrameClass`) mais n'est pas un champ.
- **Une valeur à saisir** (un nom, un libellé), même si elle filtre aussi → `Input`.

## Anatomie

- Cadre : `searchFrameClass(tone)`, **28 px** de haut sur la page (`control.sm`, celle d'un bouton), **34 px**
  dans une navigation (celle du bouton du menu principal et de la cloche voisine), bordure `colors.borderSoft` qui se marque au survol, fond
  `colors.bg` (sur la page ; les jetons `nav*` dans une navigation), retrait `spacing.sm`, `radius.control`
- Loupe : rôle `search`, 14 px sur la page, 16 px dans une navigation, `colors.textMuted`
- Texte : `description` (13 px) sur la page, `small` (14 px) dans une navigation, le texte d'attente en `colors.textMuted`
- Croix : rôle `close`, paraît dès qu'on a tapé ; elle efface et rend le focus au champ
- Focus : bordure `colors.primary` et l'anneau du dépôt

## Deux fonds : la page, la navigation

`tone="page"` (défaut) pour un champ posé dans une rubrique ou un panneau ; `tone="nav"` pour un
champ posé dans une barre de navigation (la colonne des Paramètres) et pour le bouton du menu
principal (`searchFrameClass('nav')`). La seconde ne prend que des jetons `nav*` : cadre
`navFieldBorder`, fond `navFieldBg` (les jetons du champ posé dans la barre, pas ceux d'une entrée), texte `textOnNav`, loupe et texte d'attente `textOnNavMuted`,
survol `navBorder`. Le fond règle aussi la taille (voir Anatomie). Ne jamais recopier les couleurs claires dans un écran : choisir le fond.

## Le clavier

| Touche | Ce qu'elle fait |
| --- | --- |
| Entrée | `onEnter` : ouvrir le premier résultat (rien si l'appelant ne le passe pas) |
| Flèche bas | `onArrowDown` : poser le focus sur le premier résultat |
| Échap | efface ce qu'on a tapé, sans fermer le panneau ; sur un champ vide, elle passe |

Un `onKeyDown` de l'appelant passe d'abord ; s'il appelle `preventDefault()`, Entrée et la flèche bas ne
font rien de plus. **Échap sur un champ rempli est pris à la capture, sur la fenêtre** : un panneau
ou un menu l'écoutent sur le document avant le champ, et se fermaient en gardant le texte. Il
n'atteint donc ni l'appelant ni ce qui porte le champ ; sur un champ vide, il passe.

Aucun raccourci de page : plusieurs champs peuvent vivre sur un même écran.

## Props

| Prop | Rôle |
| --- | --- |
| `value`, `onChange` | Contrôlé ; `onChange` reçoit la chaîne |
| `placeholder` | « Rechercher », toujours : le laisser à son défaut |
| `label` | Le nom pour un lecteur d'écran, qui dit ce qu'on cherche : « Rechercher un réglage » |
| `onEnter`, `onArrowDown` | Les deux gestes du clavier, quand la liste les sait faire |
| `className` | Le cadre (largeur, marge), pas le champ |

Les autres props de `<input>` (`autoFocus`, `id`, `ref`, `onFocus`…) passent au champ.

## Ce qu'il faut savoir

**Un seul mot : « Rechercher »** (Louis, 30/12/2026, ticket 1246t8zbvyh), jamais « Chercher une conversation » :
le champ est déjà posé au-dessus de ce qu'il filtre. Vaut aussi pour `ToolbarSearch` et `CommandInput`.

**Un garde chez le consommateur.** Le web refuse un `Input` posé avec une loupe, ou un texte
d'attente « Chercher / Rechercher » hors de ce composant et des recherches qui font autre chose
(palette, sélecteur, barre d'outils).

## Exemple

```tsx
<SearchField
  value={terme}
  onChange={setTerme}
  label="Rechercher un réglage"
  onEnter={ouvrirLePremier}
  onArrowDown={descendre}
/>
```
