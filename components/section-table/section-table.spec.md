---
name: SectionTable
status: beta
layer: generique
role: Montrer la collection d'une rubrique de fiche, titrée et comptée, dans le tableau d'un bord à l'autre de la zone.
keywords: [tableau, rubrique, fiche, collection, contrats, états, relevés, équipements, écarts, sous-tableau]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# SectionTable

**Le format Tableau** des quatre formats d'une fiche (Louis, 09/12/2026, voir
`ListSection`) : des données en colonnes. Sa rubrique déclare `data-format="table"`.

## Trois formats de tableau, et rien d'autre

Louis, 18/12/2026 (ticket 1246t8za4ey). Chaque tableau du produit est l'un des trois, et le
dit au rendu (`data-table-format`, type `TableFormat` de `RecordTable`) :

| Format | Où | Dessin | Pièce |
| --- | --- | --- | --- |
| **Principal** (`primary`) | la liste d'une page de liste (les Équipements) | toute la page, barre d'outils, pagination, sélection | `RecordTable format="primary"` dans l'écran de liste |
| **Secondaire** (`secondary`) | un onglet qui n'a QUE ce tableau (le volet à droite peut rester) | toute la largeur du bloc central, d'un bord à l'autre, sa barre (Filtres, Colonnes, recherche, Exporter) au-dessus | `SectionTable format="secondary"`, la barre dans `toolbar` |
| **Tertiaire** (`tertiary`, le défaut) | un tableau parmi d'autres blocs, d'une fiche, d'une page ou d'un panneau | un titre, un filet sous le titre, puis le tableau **de la largeur du titre et de son filet** (19/12/2026 : le retrait du 18/12 est retiré), sans barre | `SectionTable` |

Le format se déduit de la page, pas du goût : un onglet qui n'a qu'un tableau le montre en
secondaire ; dès qu'il empile des blocs, chaque tableau est tertiaire.

## Quand l'utiliser

- **Toute rubrique de fiche qui montre des lignes** : les Contrats d'un client,
  les États des composants d'un équipement, les Relevés d'une affaire, les
  Écarts d'un équipement.
- Quand les lignes se corrigent en place : les cellules restent celles de
  `RecordTable`, on y met ce qu'on veut (une étiquette qui ouvre un menu, une
  valeur à pointillés).

C'est **le** tableau des fiches (Thomas, 09/11/2026 : « on utilise toujours ce
tableau »). Il porte d'un coup ce qui se réglait rubrique par rubrique et
finissait par différer :

| Règle | Ce que le composant fait |
| --- | --- |
| Le titre, sans compte | `title` au niveau des titres de la colonne (`GROUP_TITLE`), geste à droite, filet dessous ; aucun décompte (Louis, 09/12/2026) |
| Secondaire : le tableau touche les bords | retrait de côté sur le titre et le pied, pas sur le tableau |
| Tertiaire : le tableau sous son titre | le filet sous le titre, le tableau, ses puces et son pied de la largeur du titre, dans la marge de la rubrique |
| Un seul filet | au-dessus du tableau (secondaire), sous le titre (tertiaire) ; pas en dessous |
| Densité des listes | jamais `compact` : la prop n'existe pas ici |
| Une icône par en-tête | `icon` **obligatoire** sur `identity` et sur chaque colonne |

## Quand NE PAS l'utiliser

- **Pour l'écran d'une liste** (Équipements, Affaires, la liste d'un module) →
  `RecordTable` dans l'écran de liste, avec sa barre d'outils, ses filtres et sa
  sélection. `SectionTable` n'a ni barre d'outils de liste, ni pagination.
- **Pour les champs d'un seul objet** → `FieldRow`.
- **Pour comparer des mesures** (cotes d'un niveau à l'autre) → `DataTable`.
- **Pour trois éléments sans attributs** → une liste à filets. Un tableau à une
  colonne promet une comparaison qui n'a pas lieu.

## Props

| Prop | Type | Défaut | Rôle |
| --- | --- | --- | --- |
| `title` | `string` | — | Le nom de la rubrique |
| `count` | `number` | — | Ignoré depuis le 09/12/2026 : aucun décompte à côté d'un titre |
| `description` | `ReactNode` | — | Une phrase sous le titre |
| `actions` | `ReactNode` | — | À droite du titre (sous lui sur un téléphone) |
| `rows` | `readonly T[]` | — | Les lignes |
| `rowKey` | `(row) => string` | — | La clé d'une ligne |
| `identity` | `{ header, icon, render, value?, label? }` | — | La colonne d'identité, icône comprise |
| `columns` | `SectionColumn<T>[]` | — | `RecordColumn` dont `icon` est obligatoire ; une colonne sans en-tête (les gestes d'une ligne) n'en montre pas |
| `onOpen` | `(row) => void` | — | Ouvre l'enregistrement ; absent, l'identité n'est pas un lien |
| `empty` | `ReactNode` | — | À la place du tableau quand il est vide |
| `footer` | `ReactNode` | — | Sous le tableau : « 25 sur 300 · Voir tout » |
| `sort` | voir `RecordTable` | — | Trier par un clic sur l'en-tête ; l'état appartient à l'écran |
| `selection` | voir `RecordTable` | — | Cocher des lignes pour agir dessus : un devis sur des écarts |
| `toolbar` | `ReactNode` | — | Entre le titre et le tableau : puces de filtre, bandeau |
| `detail` | `(row) => ReactNode` | — | Le détail d'une ligne, déplié sous elle par un chevron ; `null` = pas de détail |
| `group` | `(row) => string` | — | Une bande avant chaque groupe (lignes déjà rangées) : l'année |
| `activeKey` | `string \| null` | — | La ligne choisie : fond d'information, filet bleu à gauche |
| `headingLevel` | `2 \| 3` | `2` | `3` sous une sous-rubrique déjà titrée |
| `onAdd` | `() => void` | — | La ligne « + » discrète en fin de tableau, façon Airtable : le geste de création de l'en-tête de la fiche (voir `RecordTable`) |
| `addLabel` | `string` | — | Son nom : `aria-label` et info-bulle (« Nouvelle note », « Ajouter un relevé ») |
| `format` | `'secondary' \| 'tertiary'` | `'tertiary'` | Le format du tableau (voir plus haut) |

Les icônes de nature viennent du vocabulaire : `fieldText` (texte),
`fieldNumber` (nombre, montant, année), `fieldDate`, `fieldChoice` (une valeur
d'une liste, un état), `fieldYesNo` (oui ou non), `fieldPerson`, `fieldPlace`,
`fieldLink`, `fieldGauge`.

## Exemples

```tsx
import { EmptyState, SectionTable } from '@arquos/design-system/web';

<SectionTable
  title="Contrats"
  rows={contrats}
  rowKey={(c) => c.id}
  identity={{ header: 'Contrat', icon: 'fieldText', render: (c) => c.numero }}
  columns={[
    { id: 'formule', header: 'Formule', icon: 'fieldChoice', render: (c) => c.formule },
    { id: 'debut', header: 'Date d’effet', icon: 'fieldDate', render: (c) => c.debut },
  ]}
  onOpen={(c) => ouvrir(c.id)}
  empty={<EmptyState density="section" icon="contract" title="Aucun contrat" />}
/>
```

## Accessibilité

- Le titre est un vrai titre (`h2`, ou `h3`), sans compte : un lecteur d'écran
  entend « Contrats », et le nombre de lignes du tableau.
- Le reste est celui de `RecordTable` : en-têtes de colonnes, identité en lien
  quand `onOpen` est donné, carte par ligne sous 640 px.

## Sur mobile

Sous 640 px, chaque ligne devient une carte (comportement de `RecordTable`) :
marquer `phone: true` les deux colonnes qui doivent rester visibles.
