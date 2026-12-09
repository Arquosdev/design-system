---
name: SectionSkeleton
status: beta
layer: generique
role: Montrer une rubrique de fiche qui charge dans son format (Indicateurs, Champs, Liste, Tableau, Galerie), sans carte, et une fiche entière qui charge (RecordSkeleton).
keywords: [squelette, chargement, rubrique, fiche, format, attente]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# SectionSkeleton, RecordSkeleton

## Un chargement reproduit la page chargée (Louis, 09/12/2026, ticket 1246t8z8h9z)

Une fiche n'a plus de carte, et ses rubriques n'ont que quatre formats (plus la Galerie
des photos). Son chargement suit : plus de grands blocs gris arrondis, mais les rubriques
qui arrivent, chacune avec sa tête — un trait à la place du titre, le filet doux dessous —
et le corps de son format.

| Format | Ce qui se dessine |
| --- | --- |
| `indicators` | une rangée de chiffres séparés par des traits verticaux |
| `fields` | des paires libellé / valeur dans les colonnes de `FieldColumns` |
| `list` | des lignes d'une colonne, sans filet entre elles, un badge à droite |
| `table` | une ligne d'en-tête puis des lignes de tableau de 36 px |
| `gallery` | des vignettes en portrait |

`RecordSkeleton` empile des `SectionSkeleton`, 32 px entre deux (`gap-2xl`), comme la page
chargée ; `RecordZone` le montre tant que la fiche est occupée. Tout part de la même
verticale, d'un seul gris (`Skeleton`).

## Quand NE PAS l'utiliser

- Un menu ou des suggestions qui chargent : `SkeletonRows`.
- Une liste (l'écran d'une liste) : la forme de `RecordTable`, pas une rubrique.
- Hors d'une fiche (tableau de bord, carte) : composer `Skeleton` à la forme de la carte.

## Props

- `format` : le format de la rubrique.
- `count` : combien d'éléments (par défaut 4 indicateurs, 6 champs, 3 lignes, 4 lignes de tableau, 6 vignettes).
- `RecordSkeleton.sections` : les formats qui arrivent, dans l'ordre (par défaut Champs puis Liste).

## Accessibilité

Chaque squelette est `aria-hidden`. `RecordSkeleton` porte `role="status"` et
`aria-busy`, avec son libellé pour le lecteur d'écran seulement.
