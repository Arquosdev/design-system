---
name: FieldsSection
status: beta
layer: generique
role: Ranger les champs d'une rubrique de fiche (libellé / valeur) en colonnes selon la largeur, sous sa tête.
keywords: [champs, rubrique, colonnes, libellé, valeur, fieldrow, fiche]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# FieldsSection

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

- Toute rubrique faite de paires libellé / valeur : Entretien, Pannes, Téléalarme,
  une rubrique de composant, la facturation d'un client.

## Quand NE PAS l'utiliser

- Pour des éléments qui mènent ailleurs ou portent un état : c'est une Liste.
- Pour des données en colonnes : c'est un Tableau.

## Règles

- **Le seul format en plusieurs colonnes** : `FieldColumns`, des colonnes CSS
  d'au moins 340 px (2 à 1 440 px colonne d'informations ouverte, 3 à 1 920,
  4 à 2 560, 1 sur un téléphone) ; une ligne ne se coupe jamais.
- Les enfants sont des `FieldRow` (ou des lignes au même dessin) ; une ligne vide
  porte `data-empty`, que l'application masque tant que les vides le sont.

```tsx
<FieldsSection title="Entretien" actions={<Badge variant="destructive">En retard de 13 jours</Badge>}>
  <FieldRow label="Dernière visite" value="15 oct." />
</FieldsSection>
```
