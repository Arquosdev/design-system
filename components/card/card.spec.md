---
name: Card
status: stable
layer: generique
role: Poser un groupe d'éléments dans une surface délimitée, avec un en-tête facultatif.
keywords: [carte, surface, encart, groupe, bloc, panneau]
platforms: [web, mobile]
replaces:
  web: [public/fiche/index.html — sections bordées recopiées inline]
  mobile: [components/Card.tsx]
---

# Card

## Quand l'utiliser

- Regrouper des éléments qui se lisent ensemble : une catégorie de documents,
  un bloc de champs qui ne se replie pas.
- Séparer visuellement deux listes sur une même page.

## Quand NE PAS l'utiliser

- **Quand le groupe doit pouvoir se replier** → `Accordion`, qui gère l'état et
  le clavier. Une carte à laquelle on ajoute un bouton de repli refait mal ce
  travail.
- **Pour une carte cliquable dans une liste** (un équipement, un relevé) → ces
  cartes portent leur propre mise en page et leur état de sélection ; les écrire
  comme composants dédiés plutôt que d'empiler des props ici.
- **Pour encadrer un élément isolé.** Une bordure autour d'une seule valeur
  n'organise rien, elle ajoute du bruit.

## Composition

Une carte s'assemble, elle ne se configure pas par props — comme chez shadcn.

| Partie            | Rôle                                                         |
| ----------------- | ------------------------------------------------------------ |
| `Card`            | Le contour. Toujours présent                                   |
| `CardHeader`      | La tête : titre à gauche, gestes à droite, marges égales à l'œil. Absent = carte sans en-tête |
| `CardActions`     | Les gestes de la tête, à droite, rentrés dans la ligne du titre |
| `CardTitle`       | Le titre, dans l'en-tête                                       |
| `CardDescription` | La précision à droite du titre (« 4 documents »)               |
| `CardContent`     | Le contenu, avec son padding                                   |
| `CardList`        | Le contenu **sans** padding, pour une liste qui touche les bords |
| `CardFooter`      | Un pied séparé par un filet                                     |

> **Base shadcn/ui.** Un extrait de leur documentation fonctionne tel quel. `CardHeader` s'écarte du leur sur un point : il pose la barre teintée de la fiche Arquos au lieu d'un simple bloc espacé.

## Exemples

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardList }
  from '@arquos/design-system/web';

<Card>
  <CardHeader>
    <CardTitle>Réglementaire</CardTitle>
    <CardDescription>4 documents</CardDescription>
  </CardHeader>
  <CardList>
    {documents.map((d) => <LigneDocument key={d.id} {...d} />)}
  </CardList>
</Card>

<Card>
  <CardContent>Un bloc sans en-tête.</CardContent>
</Card>
```

## États

- **Sans en-tête** : la carte n'affiche que son contour.
- **Contenu vide** : afficher malgré tout l'en-tête avec une méta qui le dit —
  une carte absente laisse croire que la catégorie n'existe pas.

## Accessibilité

La carte est un conteneur, pas un contrôle : elle ne reçoit ni `role` ni focus.
Si son contenu est cliquable, c'est le contenu qui porte le bouton ou le lien.

## Contour par l'ombre, titre dedans, marges égales (02/12/2026)

- **La carte n'a plus de bordure** : son contour est l'ombre `shadow-surface`, un anneau d'un
  pixel et des halos très faibles (Louis : « qu'on ait l'impression que le fond est différent du
  fond de la carte mais qu'en fait non, que c'est blanc les deux »). Accordéon, tuile chiffrée,
  `DataTable` et `Surface` portent la même.
- **Une carte autonome porte son titre DEDANS** — widget de tableau de bord, encart, panneau
  de réglage — titre à gauche, bouton à droite (`CardActions`). Les groupes de champs d'une
  fiche gardent leur titre AU-DESSUS (`Surface`, `Group`) : des lignes de champs séparées par
  des filets sous un titre intérieur se lisent comme un tableau dans un tableau (relevé sur
  Attio, Shopify, Mangomint et Polar, le 02/12/2026).
- **Même marge, À L'ŒIL, en haut, en bas et à gauche du titre** : `px-base py-md`. L'œil
  mesure l'écart aux lettres, et l'interligne ajoute 4 à 5 px au-dessus et au-dessous des
  capitales : 12 px en haut se lisent comme les 16 px de gauche, 16 px se liraient 21. Un bouton
  de 28 px dans une ligne de 20 l'élargissait encore de 8 px ; `CardActions` le rentre dans la
  ligne. La règle vaut pour toute tête de carte dessinée hors de `CardHeader`.

## La barre d'en-tête est celle de l'accordéon

`CardHeader` et le déclencheur d'`Accordion` posent **la même barre** :
`bg-bg-subtle`, séparateur `border-border-soft`, titre en `text-small font-bold`,
précision en `text-caption text-text-muted`. Ce n'était pas le cas — la carte
tirait vers `bg-muted`, un gris plus franc — et les deux composants encadrent
pourtant les mêmes blocs dans un même écran. Aligné le 22/09/2026, sur le retour
de Thomas : « ça semble varié d'un bloc à un autre, autant dans le titre, la
bordure, la couleur du texte ».

**Un bloc qui se replie prend l'accordéon, un bloc fixe prend la carte, et rien
ne doit les distinguer à l'œil.**

## Mobile

Les sept parties, aux mêmes tokens. **Pas d'ombre par défaut** ; une carte qui
doit se détacher d'un fond blanc prend `shadowNative.card` par `style`. Pas de
`onPress` : une carte cliquable est un composant dédié.

**La carte terrain** (Louis, 07/10/2026 : myArquos doit plaire aux techniciens,
le web reste sobre). Sur un écran de myArquos, dont les pages sont sur le fond
gris `bgMuted`, la carte est blanche, **sans bordure**, au rayon `xl` et à
l'ombre `shadowNative.card`. C'est une décision du système et non de l'app : le
web garde ses blocs au rayon `block`, contourés par l'ombre `shadow-surface`. Deux
styles de carte, un par support, et jamais les deux sur un même écran.
