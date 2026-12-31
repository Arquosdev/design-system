---
name: IconField
status: beta
layer: generique
role: Choisir une icône parmi toutes celles de Phosphor, par une recherche en français et une grille.
keywords: [icone, icon, phosphor, choix, selecteur, grille, pictogramme, liste]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# IconField

Un champ qui montre l'icône et son nom ; il s'ouvre sur « Rechercher » et une
grille en deux tons (Louis, 31/12/2026, ticket 1246t8zc2gt : l'icône d'une liste
de l'entreprise).

## Quand l'utiliser

- L'utilisateur donne une icône à une chose qu'il a créée.

## Quand NE PAS l'utiliser

- **Pour une icône du produit** → un rôle d'`Icon`, qui ne se choisit pas à l'écran.
- **Pour trois ou quatre icônes** → des boutons, sans recherche.

## Props

| Prop | Type | Défaut | Rôle |
| --- | --- | --- | --- |
| `value` | `IconChoice` | — | `{ id, name, drawing }` : l'icône choisie, avec son nom et ses deux tracés |
| `onValue` | `(icon: IconChoice) => void` | — | L'icône qu'on vient de choisir ; la grille se referme |
| `load` | `() => Promise<(query) => IconChoice[]>` | — | Va chercher les icônes à la première ouverture |
| `ariaLabel` | `string` | — | Le nom du champ : « Icône » |
| `disabled` | `boolean` | `false` | |

## Le contrat

**La page ne porte pas les icônes.** `load` n'est appelé qu'à la première
ouverture ; l'appelant y met un `import()`. En panne, « Réessayer ».

**Seules les rangées visibles sont dessinées**, une centaine d'icônes sur 1 512.

**Le design system ne connaît ni la liste ni les noms** : la recherche est celle
de l'appelant, qui range aussi l'ordre de départ.

**Dans une correction en place** (`editor` d'`InPlace`), la grille s'ouvre avec
le champ, et « Enregistrer » et « Annuler » sont à son pied quand elle les couvre.

## Accessibilité

- La grille est une `listbox` : flèches, Début, Fin, page haut et bas, Entrée ou
  Espace pour choisir. Flèche bas y descend depuis la recherche, Entrée dans la
  recherche prend la première trouvée.
- Chaque icône porte son nom en français, au survol et à la voix.

## Exemple

```tsx
<IconField ariaLabel="Icône" value={icone} onValue={setIcone}
  load={() => import('@/lib/icones/catalogue').then((m) => m.chercherUneIcone)} />
```
