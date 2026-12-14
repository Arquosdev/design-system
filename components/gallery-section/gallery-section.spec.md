---
name: GallerySection
status: beta
layer: generique
role: Montrer des vignettes de photos dans une rubrique de fiche, sous la même tête que les autres rubriques.
keywords: [galerie, photos, vignettes, rubrique, fiche]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# GallerySection

## Les quatre formats d'une fiche (Louis, 09/12/2026, ticket 1246t8z8h9z)

Louis : « il faut se forcer à limiter le nombre de formats […] parfois c'est sur 2
colonnes, parfois sur une seule […] on s'y perd ». Une rubrique de fiche est
**Indicateurs** (`IndicatorsSection`), **Champs** (`FieldsSection`), **Liste**
(`ListSection`) ou **Tableau** (`SectionTable`) ; la **Galerie** (`GallerySection`)
est la seule exception, réservée aux photos. Rien d'autre : ni tuiles, ni grille
de liens, ni bloc sans titre.

Tous portent la tête de `RecordSection` : titre à l'encre principale (14 px,
graisse 600), filet doux dessous, geste ou badge à droite AU-DESSUS du filet. Le
contenu part du bord du titre ; le seul filet d'une rubrique est celui de son titre (Louis, 09/12/2026 : « il y a trop de lignes […] ça complique la lecture ») : ni filet entre deux lignes d'une Liste, ni entre deux champs ; seul un Tableau garde ses traits de ligne. Chaque pièce pose
`data-format` sur sa rubrique : l'application refuse, par un test, une rubrique
de fiche qui n'en déclare aucun.

## Quand l'utiliser

- Les photos d'un équipement sur Général, les photos d'un composant.

## Quand NE PAS l'utiliser

- Pour autre chose que des photos : la Galerie est l'exception aux quatre
  formats, choisie par Louis le 09/12/2026 parce qu'une photo se regarde.

## Règles

- Les vignettes (`PhotoTile`) à la suite, depuis le bord du titre ;
  « Toutes les photos » à droite du titre.
