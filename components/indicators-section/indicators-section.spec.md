---
name: IndicatorsSection
status: beta
layer: generique
role: Montrer en tête d'un onglet de fiche une rangée de chiffres clés, titrée « Indicateurs ».
keywords: [indicateurs, kpi, chiffres clés, synthèse, disponibilité, facturé, rubrique]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# IndicatorsSection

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

- La bande d'en-tête de Maintenance > Synthèse (État, Prochaine visite, Contrat,
  Disponibilité sur 12 mois) ; la bande de Général (Facturé, Pannes, Heures
  passées, Marge estimée).

## Quand NE PAS l'utiliser

- Plus d'une fois par onglet : au plus UNE rubrique Indicateurs, en tête.
- Pour des paires libellé / valeur ordinaires : c'est le format Champs.
- Sur un tableau de bord : une tuile garde `Metric` dans sa carte.

## Règles

- Le titre est toujours « Indicateurs », jamais « Sur 12 mois » : **la période
  va dans le libellé du chiffre** (« Facturé sur 12 mois », « Disponibilité sur
  12 mois »).
- Une seule rangée de `Indicator` (libellé gris 12 px, chiffre 16 px, sous-ligne
  grise), séparés par un trait vertical doux ; le premier part du bord du titre.
- La couleur est réservée à l'alerte (`tone="danger"`) ; un état se dit par le
  point de couleur (`dot`).

```tsx
<IndicatorsSection>
  <Indicator label="État" value="En service" dot="success" caption="Aucun dépannage en cours" />
  <Indicator label="Disponibilité sur 12 mois" value="99,95 %" caption="2 pannes · 3,9 h d’arrêt" />
</IndicatorsSection>
```
