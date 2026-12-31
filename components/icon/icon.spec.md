---
name: Icon
status: stable
layer: generique
role: Poser une icône du vocabulaire Arquos, désignée par son rôle et non par son dessin.
keywords: [icone, icon, phosphor, pictogramme, symbole, svg, glyphe]
platforms: [web, mobile]
replaces:
  web:
    - src/app/fiche/sections/rail.tsx — IconeLoupe, tracé Phosphor recopié à la main
    - src/app/fiche/sections/documents.tsx — IconeTelechargement, idem
    - src/app/fiche/sections/vue-ensemble.tsx — IconeInfo et IconeAlerte, redessinées en grille 24
    - src/app/fiche/sections/cotes.tsx — pictogramme de cote, grille 16
  mobile: []
---

# Icon

**Le jeu d'icônes officiel est Phosphor.** On passe toujours par un **rôle**,
jamais par le nom du dessin : c'est ce qui permet de changer une icône partout
d'un coup.

## Quand l'utiliser

- Accompagner un libellé d'un signe qui le rend repérable en balayage.
- Dire un état d'un coup d'œil dans une liste longue.
- Remplacer un mot quand la place manque — dans un `IconButton`, un en-tête de colonne.

## Quand NE PAS l'utiliser

- **Une icône hors du vocabulaire.** Ne pas importer Phosphor dans une app pour contourner la liste : ajouter le rôle dans `src/icons.ts`, c'est trois lignes.
- **Porter seule une information de risque.** Un triangle orange sans mot n'est lisible ni par un daltonien, ni en balayage.
- **Un logo, une marque, un schéma d'ascenseur.** Ce sont des images.
- **Décorer.** La quatrième icône d'un écran est presque toujours de trop.

## Props

| Prop | Défaut | Rôle |
| --- | --- | --- |
| `role` | — | Le rôle métier, pas le nom du dessin |
| `size` | `'md'` | `xs` 14 · `sm` 16 · `md` 18 · `lg` 22 · `xl` 28 |
| `weight` | `'default'` | `default` deux tons · `active` plein · `subtle` deux tons au trait fin |
| `label` | — | Ce que l'icône dit, **quand elle le dit seule** |

## Deux tons, sauf les signes

**Toute icône qui montre une chose est en deux tons** (Louis, 30/12/2026, ticket
1246t8zbzhp) : le trait, et la même couleur à 20 % dans la forme. Aucune couleur
ne s'ajoute, l'icône garde celle de son parent.

**Un signe reste au trait** : flèche, chevron, « + », croix, coche, points,
loupe, réglettes, cercle vide. Il n'a pas de forme à remplir, et un « + » en deux
tons est un carré gris. La liste est `LINE_ICONS` (`src/icons.ts`), par nom de
dessin.

**Le dessin se choisit dans la pièce, jamais à l'écran** (`glyphWeight` et
`glyphStroke`) :

| `weight` | Une chose | Un signe |
| --- | --- | --- |
| `default` | deux tons ; trait renforcé jusqu'à `lg`, pour tenir à côté d'un texte | gras |
| `active` | plein | gras |
| `subtle` | deux tons, trait fin | au trait |

**`active` dit un état, il ne décore pas** : l'onglet sélectionné, la pastille
d'un statut, lecture et pause. Une icône posée devant un titre ou dans une ligne
prend `default`, donc rien à écrire.

`node scripts/check-icones.mjs <dossiers>` refuse une graisse Phosphor écrite à
la main, un import de Phosphor hors de la pièce, un `active` posé sur une chose
qui n'est pas un état, et un signe rendu en deux tons.

**`label` se laisse vide la plupart du temps.** Si un texte voisin dit déjà la
chose, l'icône est décorative et se masque aux lecteurs d'écran. Dans un
`IconButton`, c'est le bouton qui porte le nom.

## Exemple

```tsx
<Icon role="search" size="sm" />                          {/* décorative */}
<Icon role="discrepancy" weight="active" label="Écart relevé" />      {/* elle parle seule */}
<IconButton label="Supprimer" icon={<Icon role="delete" size="sm" />} />
```

Ajouter un rôle : deux lignes dans `src/icons.ts`, une dans `icon.web.tsx`. Si le
dessin est un signe, son nom va aussi dans `LINE_ICONS`.

## Une icône choisie par l'utilisateur : `DrawnIcon` (web)

Une entreprise donne une icône à sa liste « Nacelles », parmi toutes celles de
Phosphor (Louis, 31/12/2026, ticket 1246t8zc2gt). Ce choix est une **donnée**,
pas un rôle : `DrawnIcon` reçoit les deux tracés du dessin en deux tons, et rend
la même chose qu'une `Icon` (tailles, renfort du trait, couleur héritée, `label`).

```tsx
<DrawnIcon drawing={liste.dessin} weight={actif ? 'default' : 'subtle'} />
```

- **Jamais pour une icône du produit** : elle a un rôle, sinon elle ne change
  plus partout d'un coup.
- **L'app n'envoie à la page que les dessins qu'elle montre**, jamais les 1 512.
- Pas de graisse pleine : `weight` vaut `default` ou `subtle`.

## Anatomie

- Couleur **héritée** (`currentColor`) : elle se règle sur le parent, ce qui permet à la même icône de suivre un texte muté ou un bouton primaire.

## États

Aucun état propre : elle suit celui de son parent. Une icône qui aurait besoin
d'un état à elle est un bouton déguisé → `IconButton`.

## Accessibilité

- Sans `label` : `aria-hidden` et `focusable="false"`.
- Avec `label` : `role="img"` et `aria-label`.
- La taille de cible tactile concerne le parent cliquable, pas l'icône.

## Installer

Le design system ne dépend d'aucun paquet Phosphor : chaque app installe le sien.

```bash
npm install @phosphor-icons/react   # web
npm install phosphor-react-native   # mobile
```

Le vocabulaire complet est dans la vitrine : **Fondations → Icônes**.

## Mobile

Même vocabulaire, même tableau de dessins (`phosphor-react-native`, les 37
vérifiés un à un le 22/09/2026). **Une prop de plus, `color`** : React Native
n'a pas d'héritage de couleur entre une vue et son icône, donc l'appelant la
donne — `colors.text` par défaut. Sur le web elle reste héritée, et la prop
n'existe pas.
