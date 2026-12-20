---
name: Combobox
status: beta
layer: generique
role: Choisir dans une liste trop longue pour être parcourue, en la filtrant.
keywords: [combobox, recherche, autocompletion, liste, choix, marque, modele]
platforms: [web]
replaces:
  web: [public/fiche/index.html — les menus de marque et de modèle]
  mobile: [components/EntityPickerField.tsx]
---

# Combobox

**Un seul champ**, où l'on tape, et la liste qui se resserre dessous.

La première version en avait deux : une gâchette qu'on ouvrait, puis une barre
de recherche qui apparaissait dedans. Deux gestes et deux boîtes pour choisir un
mot — et la barre, empruntée à la palette ⌘K, était deux fois plus haute que le
champ qui l'avait ouverte. C'est la forme que shadcn a fini par retenir aussi :
chez eux `ComboboxInput` EST le champ.

L'entrée se fait sur la primitive `cmdk` plutôt que sur notre `CommandInput`,
qui habille la palette plein écran et porte sa hauteur.

## Quand l'utiliser

- **Au-delà de douze choix** (`SEARCH_THRESHOLD`, exporté par
  `combobox.logic.ts`). `Select` s'arrête là ; plus loin, faire défiler n'est
  plus choisir. Mesuré sur la fiche équipement : deux cent six champs à menu ont
  douze choix ou moins, les sept autres en ont de cinquante à trois cent
  soixante-seize ; la frontière peut donc être franche. `FieldRow` bascule de
  `Select` à `Combobox` sur ce chiffre.
- Quand la valeur est connue de celui qui la cherche : il tape « OTIS » et la
  liste se referme sur ce qu'il veut.

## Quand NE PAS l'utiliser

- **Douze choix ou moins** → `Select` (de deux à six visibles : `RadioGroup`).
  Un champ de recherche devant quatre entrées est un obstacle de plus, pas un
  service.
- **Pour chercher dans toute la fiche** → `Command` en plein écran (⌘K). Ce
  composant choisit une valeur dans UN champ.
- **Quand la valeur peut être hors liste** — une marque qu'aucun catalogue ne
  connaît : il faut alors doubler d'une saisie libre, comme le fait `FieldRow`
  avec son entrée « Autre ».

## Props

| Prop          | Type                          | Défaut          | Rôle |
| ------------- | ----------------------------- | --------------- | ---- |
| `options`     | `{value, label}[]`         | —               | La liste |
| `value`      | `string`                      | —               | Ce qui est retenu ; hors catalogue, s'affiche tel quel |
| `onValue`    | `(value: string) => void`    | —               | |
| `placeholder` | `string`                      | `Rechercher`   | Quand rien n'est retenu ; sinon le filigrane montre la valeur en cours |
| `id`          | `string`                      | —               | L'identifiant posé sur le champ, pour qu'un `<Label htmlFor>` s'y accroche |
| `autoFocus`   | `boolean`                     | `false`         | Le champ prend le focus dès qu'il paraît |
| `ariaLabel`   | `string`                      | —               | Quand aucun libellé visible ne nomme la gâchette |
| `disabled`   | `boolean`                     | `false`         | |
| `className`   | `string`                      | —               | Sur le champ |

## Anatomie

- Champ : mêmes traits que la gâchette de `Select`, au pixel — 28 px et texte de 12 px, la taille du bouton par défaut, arrondi `radius.control`, contour `colors.border`, ombre `shadow.card`, retrait `spacing.md` — pour qu'un champ à menu ait la même tête, court ou long
- Liste : à la largeur du champ, 220 px au moins, **320 px de haut au plus, et jamais plus de 45 % de la hauteur visible** — à 240 px elle montrait sept marques sur trois cents, et chercher redevenait faire défiler
- Liste : **la molette s'arrête au bout** (`overscroll-contain`). Sans ça elle poursuit sur la surface du dessous ; dans un panneau qui défile, celle-ci emmène l'ancre et la liste paraît sauter

## États

- **Au repos** : le champ montre la valeur retenue, comme un menu fermé.
- **Ouvert** : la case se vide pour laisser taper, et le focus ne quitte jamais
  le champ — la liste se resserre pendant qu'on tape. La valeur d'avant ne
  disparaît pas pour autant : elle reste **en filigrane**, à la place de
  l'invite, pour qu'on sache ce qu'on est en train de remplacer.
- **Échap** : referme et rend la valeur d'avant.
- **Le clic qui ouvre n'est pas un clic « dehors »** : sans cette précaution la
  liste se refermait dans le même geste, le champ gardait sa valeur affichée et
  la première frappe s'y ajoutait. Invisible sur un champ vide, franc dès qu'une
  valeur était déjà retenue.
- **Valeur hors catalogue** : écrite telle quelle. La taire reviendrait à
  effacer à l'écran ce que la base contient.
