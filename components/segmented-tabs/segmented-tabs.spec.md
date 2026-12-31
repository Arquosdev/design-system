---
name: SegmentedTabs
status: beta
layer: generique
role: Basculer entre deux ou trois vues d'un même écran, ou choisir entre deux ou trois réponses courtes d'un formulaire.
keywords: [onglets, segments, bascule, tabs, vues, selecteur]
platforms: [web, mobile]
replaces:
  web: [public/fiche/index.html — bascule Fiche / Composants du rail]
  mobile: [components/SegmentedTabs.tsx]
---

# SegmentedTabs

## Quand l'utiliser

- Séparer deux ou trois vues d'un même écran qui se valent : « Fiche » et
  « Composants » dans le rail, « En cours » et « Terminés » dans une liste.
- Quand on veut que les deux vues restent visibles à l'esprit, l'une comme
  l'autre atteignable d'un clic.

- Choisir entre deux ou trois réponses courtes dans un formulaire, quand la réponse change ce qu'on
  saisit ensuite ou se lit d'un coup d'œil : « Produit du catalogue » / « Nom libre », « Remis en
  service » / « Laissé à l'arrêt ». Avec `kind="choice"`, le groupe s'annonce en boutons radio.

## Quand NE PAS l'utiliser

- **Au-delà de trois segments.** Ils rétrécissent jusqu'à l'illisible ; passer à
  `NavList` ou à de vrais onglets.
- **Pour une hiérarchie.** Les segments se valent. Si l'un est le cas courant et
  l'autre l'exception, un filtre ou un bouton dit mieux les choses.
- **Pour naviguer entre des pages** → des liens.
- **Pour des réponses qui ont besoin d'une explication** → un groupe de boutons radio
  (`RadioGroup`), une ligne par réponse et son détail dessous.
- **Pour une liste de valeurs qui peut grandir** → `Select` ou `Combobox`.

## Props

| Prop        | Type                      | Défaut | Rôle                                    |
| ----------- | ------------------------- | ------ | --------------------------------------- |
| `segments`  | `Segment[]`               | —      | Deux ou trois entrées                    |
| `value`    | `string \| null`          | —      | La clé du segment actif ; vide, rien n'est choisi |
| `onChange` | `(id: string) => void`   | —      | Appelé au changement                     |
| `ariaLabel` | `string`                  | —      | Ce que le groupe sépare, pour l'annoncer |
| `kind`      | `'view' \| 'choice'`      | `view` | Une vue qu'on change, ou une réponse de formulaire (web) |
| `fit`       | `'equal' \| 'content'`    | `equal` | Parts égales, ou chaque segment part de sa largeur de texte |

`Segment` : `{ id, label, count? }`. Le compteur suit le libellé, en retrait.

`alerte` pose un point rouge juste après le libellé, dans le segment : il y a quelque chose à y regarder, sans dire combien.
Sur le web, passer `false` quand il peut paraître : sa place est gardée et la piste ne bouge pas.

## Exemples

```tsx
import { SegmentedTabs } from '@arquos/design-system/web';

<SegmentedTabs
  ariaLabel="Contenu du rail"
  value={onglet}
  onChange={setOnglet}
  segments={[
    { id: 'specFile', label: 'Fiche', count: 9 },
    { id: 'composants', label: 'Composants', count: 18 },
  ]}
/>
```

```tsx
<SegmentedTabs
  kind="choice"
  ariaLabel="Ce qui est commandé"
  value={mode}
  onChange={setMode}
  segments={[
    { id: 'catalogue', label: 'Produit du catalogue' },
    { id: 'libre', label: 'Nom libre' },
  ]}
/>
```

## Anatomie

- Segment inactif : transparent, texte `colors.textMuted` en `fontWeight.medium` — même règle que `NavList`, les deux se touchent en haut du rail et un écart de graisse entre eux se verrait
- Compteur : même taille, `colors.primary` sur l'actif, `colors.textSubtle` sinon

## États

- **Actif** : fond blanc détaché **et** `aria-selected`. La couleur seule ne suffit pas.
- **Libellés de longueurs inégales** : chaque segment prend la moitié, pas sa
  largeur de texte — sinon la piste tressaute d'un onglet à l'autre.
- **Quatre segments sur un téléphone** (`fit="content"`, « Ma journée » de
  myArquos, 16/11/2026) : en parts égales, « Aujourd'hui » et « En retard 66 »
  se coupaient pendant que « Lots 6 » gardait du vide. Chaque segment part de sa
  largeur de texte, le reste se partage. Le prix : la piste bouge d'un ou deux
  points quand le segment actif passe en gras.
- **Rien de choisi** (`value` vide) : aucun segment n'est blanc. C'est l'état d'une question qui
  attend sa réponse (« Le panneau peut-il être retiré ? ») : un choix par défaut répondrait à la
  place de la personne. Le premier segment reste atteignable au clavier.
- **Compteur inconnu** : l'omettre. Un `0` affirmerait qu'il n'y a rien.
- **Libellé long** : il ne se coupe jamais en deux lignes. La largeur d'un
  segment est celle de son libellé **en gras**, réservée d'avance par un
  fantôme superposé : sans ça, le segment qui devient actif — donc plus gras —
  ne rentrait plus dans la place qu'il occupait et passait à la ligne. Vu sur
  « Face 1 » et « Tous les champs » dans la fiche équipement le 11/09/2026.
- **Compteur à trois chiffres** : l'onglet s'élargit. Il ne descend jamais sous
  la largeur de son contenu — sans ce plancher, `flex-1` partageait la place en
  parts égales même quand elle manquait, et le libellé débordait sur le
  compteur (« Tous les champs239 », collés).
- **Piste trop large pour son emplacement** : elle dépasse plutôt que de
  comprimer ses onglets. C'est à l'appelant de la faire passer à la ligne
  (`flex-wrap` sur la rangée, `shrink-0` sur la piste).

## Le segment blanc glisse

Louis, 15/12/2026 (ticket 1246t8z9byf), d'après la barre du bas de myArquos : le fond blanc du
segment courant est dessiné UNE fois, sous les segments, et glisse du segment quitté au segment
pris (jeton `glide` : 280 ms, sortie cubique). Il s'étire en glissant quand les segments n'ont pas
la même largeur (`fit="content"`), et suit une piste passée à la ligne.

- La première pose ne glisse pas ; un changement de taille (police chargée, fenêtre élargie) non
  plus : seul un changement de choix glisse.
- Moins d'animations demandées (`prefers-reduced-motion`, « Réduire les animations » du
  téléphone) : il saute, comme avant.
- Tant qu'il n'est pas mesuré (rendu du serveur, premier rendu du téléphone), le segment courant
  porte lui-même son fond.

## Accessibilité

- `role="tablist"` sur la piste, `role="tab"` et `aria-selected` sur chaque
  segment : c'est ce qui fait annoncer « onglet 1 sur 2, sélectionné ».
- Avec `kind="choice"` : `role="radiogroup"` sur la piste, `role="radio"` et `aria-checked` sur
  chaque segment. Un formulaire n'a pas d'onglets, et « onglet, sélectionné » ne dit pas une réponse.
- Les flèches gauche et droite (et haut, bas pour un choix) déplacent la sélection et le focus
  ensemble, à partir du segment qui a le focus.

## Pas d'icône dans un segment, et c'est une décision

Une prop `icone` a existé quelques heures le 22/09/2026, pour la carte de
myArquos, qui portait deux segments à ICÔNE SEULE — un ascenseur, un carnet —
dont rien ne disait lequel montrait quoi. Le libellé les a remplacés, et Louis
a tranché sur l'icône qui les accompagnait : « enlève les icônes, sinon ce
n'est pas cohérent avec le switch d'en dessous. »

Il a raison au-delà de ce cas. **Deux sélecteurs l'un sous l'autre, l'un
iconographié et l'autre non, se lisent comme deux mécaniques différentes** alors
qu'ils font la même chose. Et un segment n'a pas la place d'un repère : le
libellé y est déjà court par construction.

La prop est donc retirée plutôt que laissée sans consommateur — c'est la règle
du dépôt : on ne déclare que ce qui a un écran.

## Mobile

Mêmes props (`segments`, `valeur`, `onChanger`, `ariaLabel` → `accessibilityLabel`)
et même dessin : piste `bgMuted`, actif en blanc détaché par `shadowNative.card`.
Remplace le sélecteur bleu plein de myArquos.

**Sur le bandeau marine, `tone="marine"`** (15/12/2026, ticket 1246t8z9byf) : sous le titre
d'un onglet ou d'une fiche de myArquos. Piste `brandBandVeil` de 44 points (la hauteur de la
recherche marine qu'il suit), libellés blancs en 13 / 600, segment choisi blanc à l'encre
`brandBand`, sans ombre, et le point d'`alerte` orange (`warning`). Il remplace les
`SegmentsMarine` dessinés à la main. Seule exception à la règle qui suit : quatre ou cinq onglets
devant tenir sur un téléphone, le libellé y rétrécit d'au plus 15 %.

**Le libellé ne rétrécit pas, il se coupe.** `adjustsFontSizeToFit` a été retiré
le 22/09/2026 : il réduisait bien en deçà des 85 % annoncés quand la piste était
étroite — « Équipements » devenait illisible à côté de « Relevés ». Un libellé
qui ne tient pas doit se voir, pour que la mise en page se corrige.
