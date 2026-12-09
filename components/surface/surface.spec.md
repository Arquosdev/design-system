---
name: Surface
status: beta
layer: generique
role: Pose les rubriques d'une fiche sans carte (titre, filet doux, geste à droite, champs en colonnes selon la largeur) ; la carte ne sert plus qu'aux tuiles hors fiche.
keywords: [rubrique, section, carte, bloc, groupe, champs, colonnes, page blanche, titre de groupe, à plat, tuile]
platforms: [web]
replaces:
  mobile: []
  web: [components/record/cartes.tsx]
---

# Surface

## La règle (Louis, 09/12/2026, ticket 1246t8z8h9z)

**Une fiche n'a pas de carte.** Une rubrique de fiche, c'est un titre, un filet doux dessous,
son geste tout à droite du titre, puis son contenu, comme les groupes de la colonne de droite
(`DetailGroup`). « On enlève la notion de carte […] c'est plus cohérent avec le reste du
logiciel. » **Une carte ne sert qu'à séparer des tuiles HORS d'une fiche** : le tableau de
bord, le portail client, l'extranet, la connexion, les pages d'accès.

**Quatre formats de rubrique, et rien d'autre** (Louis, 09/12/2026 : « il faut se forcer à
limiter le nombre de formats »). `RecordSection` est la TÊTE commune ; une rubrique se pose par
l'une des pièces de format, qui la remplit et déclare `data-format` : `IndicatorsSection`
(une rangée de chiffres clés, titrée « Indicateurs », au plus une par onglet, en tête),
`FieldsSection` (libellé / valeur, le seul format en plusieurs colonnes), `ListSection` (une
ligne par élément, une seule colonne), `SectionTable` (données en colonnes) ; `GallerySection`
pour les seules photos. Aucune rubrique sans titre. Même espace entre deux rubriques partout
(`2xl`, 32 px). Texte, filets et lignes partent du bord du titre.

## Quand l'utiliser

- `RecordSection` : toute rubrique d'une fiche, qu'elle porte des champs ou un tableau. Titre
  `GROUP_TITLE` : **à l'encre principale (`text-text`), 14 px, graisse 600**, jamais le gris
  `text-text-muted` (Louis, 09/12/2026 : « c'était noir un peu plus profond […] le fait que
  c'était assez foncé, ça crée une structure dans la page ») ; filet `border-soft` dessous
  (`SECTION_RULE`), qui part du même bord que le titre ; geste à droite en `GroupLink`
  (« Modifier », « Nouveau contrat », « Tout voir »). Aucun décompte à côté du titre, tableaux
  compris (`SectionTable` ignore `count`).
- `FieldColumns` (ou la classe `FIELD_COLUMNS`) : les lignes d'une rubrique de champs, en
  colonnes CSS d'au moins 340 px (`column-width`), écart de 64 px. Le nombre suit la place :
  1 sur un téléphone, 2 à 1 440 px colonne de droite ouverte, 3 à 1 920, 4 à 2 560. Une ligne
  n'est jamais coupée entre deux colonnes. Aucun filet entre les lignes ; 32 px à une ligne
  seule (`FIELD_PAIR.row`) ; le libellé sur 190 px, celui de `FieldRow`. `narrow` : une seule
  colonne étroite (les cotes à côté d'un schéma).
- `Surface`, `SURFACE` : une tuile hors fiche.

## Quand NE PAS l'utiliser

- `Surface`, `FieldSurface`, `SURFACE_TABLE`, `Group` dans une fiche : ce sont les pièces de la
  page en cartes du 12/11/2026, retirées des fiches le 09/12/2026. Elles restent pour les tuiles
  hors fiche le temps que les apps montent, et disparaîtront ensuite.
- `SurfaceFooter` (« Afficher N champs vides ») : remplacé par un bouton unique « Tout
  afficher » / « Masquer les vides » au bout des sous-onglets de la fiche, que l'app porte.

## Règles

- Ni ombre, ni fond, ni bordure autour d'une rubrique : le filet sous le titre la sépare.
- Un seul geste par titre, tout à droite, au-dessus du filet ; un seul dessin (`GroupLink`).
- Les vides sont masqués par défaut ; c'est la fiche qui les montre, toutes rubriques à la fois.
- Un tableau sous une rubrique est à plat : pas de second filet au-dessus de son en-tête.
- Une carte, HORS fiche seulement : contour par l'ombre (`shadow-surface`), aucune bordure,
  rayon 8 ; depuis le 02/12/2026 la même ombre contoure toute carte du système (`Card`,
  `AccordionItem`, `StatTile`, `DataTable`), et une carte autonome porte son titre dedans (`Card`).

## La colonne d'informations : `DetailGroup`, `DetailRow`, `DETAIL_FIELD_ROWS`

Dans la colonne de droite d'une fiche (voir `RecordLayout`), tout est en lignes : 32 px, 13 px,
libellé de 120 px précédé d'une petite icône grise, valeur à droite ; une relation se lit en lien
sur une seule ligne, tronquée avec info-bulle. Aucune carte, bordure ni ombre ; les groupes se
séparent par leur titre de niveau 3, un filet doux dessous, et un espace. `DETAIL_FIELD_ROWS` met
des `FieldRow` à ce format, toujours corrigibles en place. `RecordSection` en est la version de
la zone centrale.
