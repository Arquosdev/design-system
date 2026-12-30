---
name: RecordTable
status: beta
layer: generique
role: Parcourir une collection d'enregistrements, en comparer quelques attributs, en sélectionner plusieurs et en ouvrir un.
keywords: [liste, listing, tableau, collection, sélection, tri, colonnes, équipements, affaires, relevés]
platforms: [web]
replaces:
  web:
    - web/components/liste/table-liste.tsx
  mobile: []
---

# RecordTable

## Quand l'utiliser

- Une liste d'objets métier qu'on parcourt pour en ouvrir un : les équipements
  d'un parc, les affaires d'une agence, les relevés d'une semaine.
- Quand plusieurs objets se traitent ensemble : cocher six équipements pour
  lancer une campagne de relevés.

C'est le composant de onze écrans d'Arquos. Les listes se ressemblent parce
qu'elles font le même travail, et un utilisateur qui a appris l'une les connaît
toutes.

## Quand NE PAS l'utiliser

- **Pour comparer des mesures d'un même objet** (les cotes d'une baie palière
  d'un niveau à l'autre) → `DataTable`. Là, la comparaison colonne par colonne
  est le sujet, et il n'y a rien à ouvrir ni à sélectionner.
- **Pour la rubrique d'une fiche** (les Contrats d'un client, les États d'un
  équipement) → `SectionTable`, qui porte le titre, le compte, le filet et
  l'icône de chaque en-tête.
- **Pour les champs d'un seul objet** → `FieldRow` dans un `Accordion`.
- **Pour naviguer entre les rubriques d'un écran** → `NavList`. Ici chaque ligne
  est un enregistrement, pas une destination.
- **Pour trois lignes sans colonnes** → une liste de liens. Un tableau à trois
  lignes promet une comparaison qui n'a pas lieu.

## Le format

`format` (`primary`, `secondary`, `tertiary`) dit lequel des trois formats de tableau celui-ci
est (Louis, 18/12/2026, voir la fiche de `SectionTable`) : posé en `data-table-format`, relu par
le contrôle du produit. Un écran de liste pose `primary` ; `SectionTable` pose les deux autres.
`TERTIARY_TABLE_INSET` est vide depuis le 19/12/2026 : un tableau tertiaire a la largeur de son
titre, sans retrait de plus.

## Props

| Prop        | Type                                   | Défaut | Rôle                                                     |
| ----------- | -------------------------------------- | ------ | -------------------------------------------------------- |
| `rows`    | `readonly T[]`                         | —      | Les enregistrements                                       |
| `columns`  | `readonly RecordColumn<T>[]`          | —      | Les colonnes défilantes, dans l'ordre                     |
| `rowKey`     | `(row: T) => string`                 | —      | L'identifiant stable d'une ligne                          |
| `identity`  | `{ header, render, value?, grow? }` | —      | La colonne qui nomme la ligne ; elle reste visible. Toute identité, code ou nom, en DM Sans 500 aux chiffres alignés (`IDENTIFIER`), sans que l'écran l'écrive ; coupée, elle se lit en entier au survol. `mono` est accepté et ignoré (Louis, 13 et 14/11/2026) |
| `onOpen`  | `(row: T) => void`                   | —      | Sans lui, l'identité ne devient pas cliquable             |
| `selection` | `{ values, onChange, name, plural?, feminine? }` | — | Sans elle, pas de colonne de cases. `feminine` accorde le décompte : « 3 affaires sélectionnées » |
| `sort`       | `{ state, onChange }`                   | —      | Sans lui, les en-têtes ne sont pas cliquables             |
| `empty`      | `ReactNode`                            | —      | Ce qui remplace le tableau quand il n'y a aucune ligne    |
| `density`    | `'standard' \| 'compact'`              | `'standard'` | La hauteur des lignes : voir « Choisir la densité » |
| `detail`     | `(row) => ReactNode`                   | —            | Le détail d'une ligne, déplié sous elle par un chevron ; `null` = pas de détail |
| `group`      | `(row) => string`                      | —            | Une bande avant chaque groupe de lignes qui se suivent (déjà rangées) |
| `groupContent` | `(group, row) => ReactNode` | — | Ce que la bande montre à la place de son seul nom (une poignée, une étiquette) |
| `groupActions` | `(group, row) => RowAction[]` | — | Les gestes d'une bande entière, dessinés comme ceux d'une ligne (`RowActions`) : monter et descendre un composant d'un devis (Louis, 22/12/2026) |
| `activeKey`  | `string \| null`                      | —            | La ligne choisie : fond d'information, filet bleu à gauche |
| `onAdd`      | `() => void`                           | —            | La ligne « + » en fin de tableau : voir « La ligne d'ajout » |
| `addLabel`   | `string`                               | —            | Le geste, ÉCRIT dans la ligne (« Nouvel équipement ») : c'est le texte visible autant que le nom accessible. Sans lui ni `onAdd`, pas de ligne |
| `addReason`  | `string`                               | —            | Pourquoi cette personne n'ajoute pas : la ligne est grisée, `onAdd` annonce la raison |
| `link`       | `React.ElementType`                    | `'a'`        | Ce qui dessine le lien d'une cellule (`RecordColumn.href`) : le `Link` du routeur |

**La ligne d'ajout, façon Airtable** (Louis, 13/11/2026). Après la dernière ligne
(de la page courante, avant `TableFooter`), une ligne fine de 32 px
(`--arq-control-md`) : l'icône `add` de 14 px puis son libellé en 13, tous deux
en `textMuted`, alignés sur la première colonne (marge `spacing.xl`). Au survol,
fond `bgHover` et texte `text`. Pas de bordure en plus : le filet doux de toute
ligne. C'est un LIEN de fin de tableau, pas un bouton — mais un vrai `<button>`
couvre toute la ligne. L'icône et le libellé restent `sticky` à gauche : le
tableau défile en largeur, et sans cela on ne lirait plus ce que la ligne crée.

**Le libellé est écrit** (Louis, 13/11/2026) : l'icône seule laissait deviner ce
qu'on ajoute. Il se compose comme celui du bouton de l'en-tête — « Nouvel
immeuble », « Nouveau relevé » —, et c'est **exactement la même ligne partout**,
tableau principal d'une liste comme tableau de rubrique d'une fiche.

`onAdd` déclenche **le même geste** que le bouton de création de l'en-tête (en
pratique le `trigger` de `useHeaderCreation`), jamais un second chemin ; le
bouton de l'en-tête reste. Les lignes « + Nouveau … » d'avant, trop grosses,
sont retirées (`AddRow` déprécié).

**Choisir la densité.** `standard` pour une liste qu'on parcourt pour OUVRIR un
enregistrement : la ligne laisse de l'air autour du lien. `compact` pour une
table qu'on LIT d'un bout à l'autre, longue et à une valeur par cellule — un
barème, une grille de prix. Seul le retrait vertical des cellules change
(10 px par côté, ou le jeton `xs`) ; l'en-tête, les colonnes et la sélection
ne bougent pas. Ajouté le 10/10/2026 : un barème de 78 lignes faisait près de
4 000 pixels en `standard`, et l'appelant n'avait aucun moyen de serrer sans
écrire une cote en dur.

`RecordColumn<T>` : `{ id, header, render, value?, width?, numeric?, sortable?, grow? }`.
`grow` donne à la colonne (ou à l'identité) la largeur libre du tableau : une colonne de
texte long (lieu, constat, adresse, le nom d'une affaire), sur une ligne, tronquée avec son
info-bulle (la valeur de tri, ou le rendu s'il n'est que du texte). Une seule par tableau ;
les colonnes courtes restent au plus juste. Sans effet quand les largeurs sont réglées à la
main (« Une page de travail », 12/11/2026).
`render` produit la cellule ; `value` dit sur quoi trier quand ce n'est pas ce
qui s'affiche — une pastille « Parc » se trie sur le texte, pas sur le nœud.
`hint` met en infobulle de l'en-tête ce que la colonne mesure, quand son nom ne
le dit pas (un taux moyen, un compte filtré) : une phrase, et l'en-tête reste un
nom.

**L'objet lié d'une cellule mène à sa fiche** (Louis, 09/12/2026, ticket 1246t8z8naf).
`href: (row) => string | null` sur une colonne fait de sa cellule un **lien discret**
(`QUIET_LINK`, exporté) : l'équipement d'un dépannage, l'immeuble d'un équipement, le client
d'une affaire. **Pas de bleu** : le texte garde sa couleur, se souligne au survol, prend la
main et l'anneau de focus au clavier — le dessin des étapes de `Trail`. Le bleu reste à
l'identité, qui OUVRE la ligne. Le clic du lien ne remonte pas à la ligne (un écran qui ouvre
la ligne au clic ne l'ouvre donc pas) ; clic du milieu et ⌘-clic ouvrent un onglet, c'est un
vrai lien. Une cellule vide ou un `href` qui rend `null` reste du texte. Passer `link={Link}`
au tableau pour une navigation sans rechargement.

## Exemples

```tsx
import { RecordTable, type SortState } from '@arquos/design-system/web';

const [sort, setTri] = React.useState<SortState | null>(null);
const [chosen, setChosen] = React.useState<Set<string>>(new Set());

<RecordTable
  rows={equipements}
  rowKey={(e) => e.id}
  identity={{ header: "N° d'équipement", render: (e) => e.numero, value: (e) => e.numero }}
  onOpen={(e) => router.push(`/equipements/${e.id}`)}
  selection={{ values: chosen, onChange: setChosen, name: 'équipement' }}
  sort={{ state: sort, onChange: setTri }}
  columns={[
    { id: 'type', header: 'Type', render: (e) => e.type },
    { id: 'annee', header: 'Année', numeric: true, render: (e) => e.annee ?? 'Non renseigné', value: (e) => e.annee },
  ]}
/>
```

## Une cellule à deux lignes : `TwoLineCell`

Un objet qui se nomme par DEUX champs, le principal et celui qui le précise :
l'immeuble par son nom, puis son adresse (Louis, 09/12/2026, ticket 1246t8z8nad).

```tsx
{ id: 'immeuble', header: 'Immeuble', render: (r) => <TwoLineCell primary={r.nom} secondary={r.adresse} /> }
```

- La première ligne à l'encre de la ligne, la seconde en `text-caption` grise.
  Chacune tient sur une ligne, tronquée, entière au survol.
- **Un premier absent cède sa place au second** (`twoLines`, dans la logique) :
  un immeuble sans nom montre son adresse en première ligne, et rien dessous.
  Jamais de ligne vide, jamais « Sans nom » au-dessus de ce qui nomme déjà.
- Les deux absents : la cellule ne rend rien, la colonne garde son vide.
- Même cellule dans `SectionTable`.

**Quand NE PAS la prendre** : pour une seconde ligne qui n'est pas un champ de
l'objet (une remise sous un total, un critère sous un nom) ; elle ne dit que le
couple principal + secondaire.

## Les gestes d'une ligne : `rowActions`

Louis, 18/12/2026 (ticket 1246t8za4dt) : « on a deux design de boutons dans les tableaux […] il
faudrait que tous les boutons soient dans une colonne action ». Un écran ne dessine plus de geste
dans une colonne à lui : il passe `rowActions`, une liste de `RowAction` par ligne, et le tableau
pose une DERNIÈRE colonne titrée « Actions » (icône ⋮, non triable) :

- **un geste** : un texte bleu cliquable à son libellé (« Modifier »), la variante `link` du bouton,
  sans hauteur ni retrait (Louis, 19/12/2026, ticket 1246t8za6ne : « Bouton bleu, c'est du texte bleu
  cliquable ») ; grisé, il reste un texte, gris (`INACTIVE_LINK`) ; jamais un bouton en contour ;
- **plusieurs gestes** : un menu « ⋮ » en texte seul, ceux qui détruisent en bas, en rouge, après un filet ;
- **aucun** : la cellule reste vide (`[]`). Sans `rowActions`, pas de colonne.

Un geste ne se dessine jamais dans une colonne à lui : c'est la colonne « Actions » qui dit qu'un
texte bleu est un GESTE, là où le bleu d'une autre colonne OUVRE un objet (l'identité, `href` d'une
cellule). Une entrée grisée porte sa raison (`reason`), au survol et au clic. Le clic ne
remonte pas à la ligne. Nom accessible : « Modifier : <nom de la ligne> », « Actions sur <nom de
la ligne> », le nom étant `identity.label`, sinon `identity.value`. Sur un téléphone, la carte
d'une ligne garde ses gestes. `SectionTable` transmet la prop ; `RowActions` s'exporte seul pour
une liste qui n'est pas un tableau.

```tsx
<SectionTable
  /* … */
  rowActions={(l) => (l.envoye ? [] : [
    { id: 'modifier', label: 'Modifier', disabled: enCours, onSelect: () => ouvrir(l) },
  ])}
/>
```

## Logique partagée

`record-table.logic.ts` porte les mots et les règles :

- **« sélectionnés », jamais « retenus »** — « retenu » dit un choix arbitré,
  alors qu'il ne s'agit que de cases cochées. Un test l'interdit.
- **Le tri fait trois pas** : croissant, décroissant, plus de tri. Le troisième
  compte : sans lui, on ne peut plus revenir à l'ordre d'origine, qui porte
  souvent un sens (l'ordre d'import, l'ordre de saisie).
- **Une valeur absente part en fin de liste dans les deux sens.** Trier par
  année croissante pour trouver les appareils les plus anciens ne doit pas
  ramener d'abord ceux dont l'année n'est pas renseignée.

## Anatomie

- En-tête : `colors.bgSubtle`, `typography.caption` en `bold`, en **majuscules**
  avec `.5px` d'interlettrage, `colors.textMuted`. Les capitales font la
  différence de nature entre le nom d'une colonne et une valeur : sur vingt-cinq
  lignes de texte à la même graisse, l'œil ne retrouve plus la ligne d'en-tête.
- En-tête collé en haut (`sticky top-0`) : le tableau défile, ses en-têtes non.
  Sans cela on lit une valeur sans savoir de quelle colonne elle vient dès la
  dixième ligne.
  **Il colle aussi quand c'est la page ou la zone d'une fiche qui défile**, et
  pas le tableau. Le collant seul n'y suffit pas : l'enveloppe qui fait défiler
  les colonnes en largeur est un conteneur de défilement sur les deux axes, et
  `sticky` s'y accroche. Le composant décale alors l'en-tête du défilement de
  l'ancêtre qui défile vraiment, sans jamais le sortir du tableau
  (`decalageEntete`). L'appelant n'a rien à faire.
- En-tête : **un seul trait au-dessus, toujours** (Louis, 14/12/2026, ticket 1246t8z96yh :
  « Normalement, on a ça partout »). Chaque cellule d'en-tête porte un trait haut de 1 px,
  coloré en `colors.borderSoft` seulement si rien n'en tire déjà un sur son bord : ni le
  filet que l'écran pose autour du tableau, ni la barre juste au-dessus (`traitSurLeBord`).
  Il se rejuge au défilement : quand c'est la page qui défile, l'en-tête collé a quitté le
  filet de l'enveloppe et tire le sien. La hauteur ne change pas d'un état à l'autre
- Ligne : fond `colors.bg`, séparateur `colors.borderSoft`, survol `colors.bgMuted`
- Ligne cochée : `colors.infoBg` — la même teinte que la barre d'actions qu'elle
  alimente, pour qu'on voie d'où vient le décompte
- Cellule : `spacing.md` horizontal, `10px` vertical. Dès qu'une largeur est
  réglée, le contenu est enveloppé dans une boîte à points de suite qui **borne
  ce qu'elle contient à sa propre largeur** : un plafond posé par un rendu de
  cellule vaut pour la mise en page automatique, il ne commande plus une colonne
  qui a sa largeur
- Case à cocher : colonne de `40px`, dont `spacing.xl` de marge à gauche ; la
  colonne d'identité se cale donc à `left: 40px` quand elle se fige. **En bloc,
  pas en ligne** : posée en ligne, elle suit la ligne de base du texte de sa
  cellule et flotte trois pixels au-dessus du milieu de la ligne, ce qui se voit
  sur vingt-cinq lignes d'affilée
- Dernière colonne : `spacing.xl` à droite, pour que la valeur ne touche pas le
  bord de l'écran
- Identité : `colors.primary`, en `semibold`
- Colonne numérique : alignée à droite, chiffres à chasse fixe — sans quoi les
  nombres dansent d'une ligne à l'autre

Le tableau utilise `border-separate` et porte ses traits sur les cellules, non
sur les lignes : en `border-collapse`, une cellule figée perd sa bordure au
défilement.

## Sur un téléphone

Sous 640 px, une ligne devient une **carte à deux niveaux** : la case de
sélection, l'identité en titre, puis deux colonnes au plus, chacune précédée de
son nom (« Immeuble : Les Tilleuls »). Ce sont les colonnes marquées `phone`,
ou à défaut les deux premières : marquer celles qu'on cherche du regard sur le
terrain (où, qui), pas forcément celles qui ouvrent le tableau. L'en-tête, le
tri et l'ombre de débordement disparaissent ; le DOM reste le même.

Une valeur absente (rien, chaîne vide, ou « — » seul) ne prend pas de ligne sur
la carte : « Type : — » ne dit rien qu'on ne voie à son absence. Sur le bureau,
la cellule garde son « — ».

## États

- **Aucune ligne** : passer un `EmptyState` en `empty`. Un tableau vide avec ses
  en-têtes laisse croire à un filtre mal réglé plutôt qu'à une liste vide.
- **Beaucoup de colonnes** : le tableau défile horizontalement, la page jamais.
  La case et l'identité restent en place — sans cela, on ne sait plus ce qui est
  coché ni de quelle ligne on lit les valeurs. C'est le cas normal ici : les
  équipements offrent vingt-quatre colonnes, les affaires dix-neuf.
- **Beaucoup de lignes** : ce composant ne pagine pas. La pagination appartient
  à l'écran, qui seul sait combien d'éléments existent au-delà de ceux chargés.
- **Sélection en cours** : le décompte est annoncé aux lecteurs d'écran par une
  région `aria-live`. La barre d'actions visible appartient à l'écran.

## Accessibilité

Un vrai `<table>` avec `<th scope="col">`, et `aria-sort` sur la colonne triée :
c'est ce qui permet d'annoncer « Année, trié par ordre croissant ».

Chaque case porte un `aria-label` qui nomme sa ligne, sans quoi un lecteur
d'écran annonce vingt-cinq cases identiques. La case d'en-tête dit ce qu'elle
fera : « Tout sélectionner » ou « Tout désélectionner ».

Le tri se déclenche par un vrai bouton dans l'en-tête, donc atteignable au
clavier. La flèche de sens est décorative : c'est `aria-sort` qui porte
l'information.
