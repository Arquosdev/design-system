---
name: Accordion
status: stable
layer: generique
role: Grouper des champs sous un titre pliable, pour qu'une page longue reste parcourable.
keywords: [accordeon, groupe, section, plier, deplier, replier]
platforms: [web, mobile]
replaces:
  web:
    - public/fiche/index.html — motif recopié aux lignes 411, 496, 991
  mobile:
    - components/full-form/RubriqueBlock.tsx
    - components/TechnicalDataBlock.tsx
    - components/EssentialCategoriesBlock.tsx
    - components/DiscrepanciesBlock.tsx
    - components/ComplementaryPhotosBlock.tsx
    - components/ContractBlock.tsx
    - components/InformationsBlock.tsx
---

# Accordion

## Quand l'utiliser

- Grouper les champs d'une rubrique de la fiche (« Client », « Immeuble », « Accès »).
- Quand la page contient assez de groupes pour qu'on ne puisse pas tout voir d'un coup.

## Quand NE PAS l'utiliser

- **Pour masquer une information essentielle.** Ce qui est replié est, en pratique,
  rarement lu. Une donnée dont dépend une décision reste visible.
- **Pour un seul groupe.** Un accordéon unique ajoute un clic sans rien organiser :
  utiliser `Card` directement.
- **Pour naviguer entre des vues exclusives** → des onglets, pas un accordéon.

## Props

`Accordion` (racine)

| Prop           | Type                      | Défaut  | Rôle                                        |
| -------------- | ------------------------- | ------- | ------------------------------------------- |
| `type`         | `'single' \| 'multiple'`  | —       | Un seul groupe ouvert à la fois, ou plusieurs |
| `defaultValue` | `string \| string[]`      | —       | Groupes ouverts au premier rendu (non contrôlé) |
| `value`        | `string \| string[]`      | —       | Groupes ouverts (contrôlé)                   |
| `onValueChange`| `(v) => void`             | —       | Appelé à chaque ouverture ou fermeture       |

`AccordionItem` : `value: string` (identifiant du groupe, obligatoire et unique),
plus les props de `Accordion.Item` de Radix.

`AccordionTrigger` :

| Prop | Type | Rôle |
| --- | --- | --- |
| `title` | `string` | Le titre du groupe |
| `meta` | `string` | Un compte ou une précision, à droite du titre (« 4 champs renseignés ») |
| `action` | `{ label: string; onClick: () => void; ariaLabel?: string }` | Un raccourci au bout de la barre |

Il ne prend pas d'enfants : le titre passe par `title`.

**`action` pose un raccourci au bout de la barre** — « 5 à renseigner », qui
ouvre le formulaire sur ce bloc. C'est un BOUTON À PART, pas une zone cliquable
dans celui qui déplie : il fait autre chose, et la tabulation doit l'atteindre.
Un bouton dans un bouton n'existe pas en HTML, donc la barre devient une rangée
qui porte les deux, et celui qui déplie n'occupe plus que la place qui reste.

`AccordionContent` : le contenu du groupe ; son `className` s'applique au
retrait intérieur.

## Exemples

```tsx
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
  from '@arquos/design-system/web';

<Accordion type="multiple" defaultValue={['client']}>
  <AccordionItem value="client">
    <AccordionTrigger title="Client" meta="4 champs renseignés" />
    <AccordionContent>{/* les champs */}</AccordionContent>
  </AccordionItem>
</Accordion>
```

## Anatomie (web)

- Groupe (`AccordionItem`) : une carte — fond `colors.bg`, `radius.block`,
  `shadow-surface`, `spacing.md` sous elle. **Dans une zone à plat**
  (`FlatSurfaces`), il perd cadre, fond et ombre, et un filet en tête le sépare
  du suivant.
- En-tête : retrait `spacing.base` × `spacing.md`, chevron `xs` en `textMuted`,
  titre `small` en graisse 600, méta `caption` en `textMuted` ; un filet
  `borderSoft` dessous, sauf à plat.
- Raccourci `action` : `caption` en graisse 600, `primary`, souligné au survol.
- Contenu : retrait `spacing.base` de côté, `spacing.md` en haut, `spacing.sm`
  en bas.

## États

- **Ouvert / fermé** : le chevron, tourné vers le côté quand le groupe est
  replié, pointe vers le bas quand il est ouvert (un quart de tour) ; le contenu
  s'anime en hauteur.
- **Groupe vide** : afficher quand même l'en-tête, avec une méta qui le dit —
  un groupe absent laisse croire que la rubrique n'existe pas.
- **Focus clavier** : l'en-tête est atteignable au Tab, Entrée et Espace l'activent.

## Accessibilité

Radix gère `aria-expanded`, `aria-controls` et la navigation au clavier. Ne pas
remplacer l'en-tête par un `<div>` cliquable : cela supprime tout cela d'un coup.

## Mobile

**Il remplace SEPT copies du même en-tête** dans myArquos, chacune portant en
commentaire « on duplique plutôt que de factoriser ». Les sept avaient dérivé :
trois teintes de chevron, deux tailles d'icône, des compteurs tantôt en
pastille tantôt en texte.

**Une seule section par composant, et l'appelant tient l'état.** Pas de
`Accordion` / `AccordionItem` / `AccordionTrigger` / `AccordionContent` : le
web les sépare parce que Radix gère l'exclusivité entre groupes, alors que les
écrans de myArquos décident déjà quelle section est ouverte — la première qui
manque de champs, celle qu'une recherche a désignée. Le composant prend donc
`open` et `onToggle`.

| Prop | Type | Rôle |
| --- | --- | --- |
| `icon` | `IconRole` | Un **rôle** du vocabulaire, dans une tuile bleu pâle à gauche du titre |
| `title`, `description` | `string` | Le titre et, dessous (deux lignes au plus), ce que la section contient |
| `meta`, `metaReached` | `string \| number`, `boolean` | Un compte ou une progression, en pastille bleu pâle ; verte quand `metaReached` |
| `open`, `onToggle` | `boolean`, `() => void` | L'état, tenu par l'appelant |
| `link` | `boolean` | La section **ouvre une page** au lieu de se déplier |
| `children`, `style` | | Le corps, et le style de l'enveloppe |

L'en-tête est un bouton (`accessibilityRole="button"`) qui porte
`accessibilityState.expanded` (sauf avec `link`) et se nomme « titre, méta ».

**`lien` vient du support, pas d'un caprice** : sur un téléphone, une rubrique
de trente champs dépliée sur place enterre tout ce qui la suit. Le formulaire
rapide ouvre donc une page, là où la tablette déplie dans un volet. Le chevron
cède la place à une flèche (`go`). Le web n'a pas ce cas — il a la place.

La section est une carte blanche à grand arrondi (`radius.xl`) et ombre légère.
**Ouverte, elle se signale par sa bordure `primary`**, pas par une ombre plus
forte : sur une page qui empile six sections, cela faisait un escalier de gris.

## La rubrique qui NE se replie PAS n'est pas un Accordion

Une rubrique de fiche qui ne se replie jamais n'a ni chevron, ni cible tactile
sur son en-tête, ni état d'ouverture : son en-tête est un titre, pas un bouton,
et l'annoncer comme tel à un lecteur d'écran serait faux. Ne pas la faire avec
un `Accordion` figé ouvert. Sur le web, prendre les rubriques de fiche
(`FieldsSection`, `ListSection`, `SectionTable`, voir « Des fiches sans
cartes ») ; myArquos porte la sienne, `components/SectionCard.tsx`.
