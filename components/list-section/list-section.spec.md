---
name: ListSection
status: beta
layer: generique
role: Montrer dans une rubrique de fiche une ligne par élément, sur une seule colonne, chacune avec son badge, son lien ou son chevron.
keywords: [liste, lignes, à traiter, alertes, contrôles, renvois, chevron, rubrique]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# ListSection, ListRow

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

- « À traiter » : une ligne par alerte, le renvoi bleu à droite.
- « Contrôles réglementaires » : une ligne par contrôle, son badge d'état à droite.
- « Dans la maintenance » : une ligne par sous-rubrique, son résumé et un chevron.

## Quand NE PAS l'utiliser

- Pour des objets qui partagent des colonnes (date, montant, état) : un Tableau.
- En grille ou en tuiles : **une Liste est toujours sur une seule colonne.**

## Règles

- `ListRow` : titre (14 px) et sous-ligne grise ; `end` à droite (badge, lien bleu,
  chevron). **Aucune icône à gauche** (Louis, 09/12/2026 : « ça ne sert pas à grand
  chose ») : la couleur du badge et le mot suffisent.
- Une ligne entière qui mène ailleurs prend `as` (le `Link` de l'app) : son fond
  de survol déborde de 8 px de chaque côté.
- **Aucun filet entre deux lignes** : le seul filet de la rubrique est celui de son
  titre, et les lignes se séparent par leur espace (Louis, 09/12/2026).

```tsx
<ListSection title="Dans la maintenance">
  <ListRow as={Link} href="?r=maintenance:plan" title="Plan de maintenance" caption="25 opérations" end={<Badge variant="warning">14 à faire</Badge>} />
</ListSection>
```
