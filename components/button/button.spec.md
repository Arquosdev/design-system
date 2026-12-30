---
name: Button
status: stable
layer: generique
role: Déclencher une action. Le poids visuel dit l'importance de l'action, pas sa nature.
keywords: [bouton, action, cta, valider, enregistrer, annuler]
platforms: [web, mobile]
replaces:
  web: [public/fiche/index.html — boutons inline recopiés 13 fois]
  mobile:
    - components/Button.tsx
    - components/AddNewButton.tsx
---

# Button

Chaque bouton porte `data-arq="button"`, `data-size` et `data-variant` (et
`data-arq-state` quand il est `inactive` ou `disabled`). C'est de quoi reconnaître,
depuis un test ou depuis `HeaderActions`, un bouton d'ici d'un bouton redessiné à
la main, et compter les bleus d'un en-tête sans relire des classes.

## Quand l'utiliser

- Déclencher une action sur la page : « Compléter », « Enregistrer », « Annuler ».
- Une seule action `primary` par zone de l'écran.

## Quand NE PAS l'utiliser

- **Pour naviguer vers une autre page** → utiliser un lien. Un bouton agit, un lien déplace.
- **Pour une action portée par une icône seule** → `IconButton`, qui impose un libellé accessible.
- **Pour basculer un état visible** (afficher/masquer, plié/déplié) → utiliser le composant qui porte cet état (`Accordion`), pas un bouton nu.

## `inactive` ou `disabled`

Deux façons d'être indisponible, et elles ne se choisissent pas au hasard.

| | `inactive` | `disabled` |
| --- | --- | --- |
| Le bouton prend le focus | oui | non |
| Il reçoit le survol | oui | non |
| Il peut dire pourquoi | **oui** | non |
| Attribut posé | `aria-disabled` | `disabled` |

**Prendre `inactive` dès qu'une raison existe.** `disabled` pose
`pointer-events-none` : le bouton ne reçoit ni survol ni focus, donc il ne peut
porter ni infobulle ni `Popover`. La seule façon d'apprendre pourquoi le geste
est impossible devient alors de le tenter — et il ne se passe rien.

`disabled` garde son emploi : le contrôle qui n'est pas là pour cet
utilisateur, et dont il n'y a rien à dire.

**Un clic sur un bouton `inactive` dit sa raison** (web) : `inactiveReason` s'annonce en bas de
l'écran, en `error` (Louis, 30/12/2026, ticket 1246t8zbzhe : « quand tu cliques sur un bouton grisé
parce que tu as pas les droits, là tu dois avoir l'alerte »). `IconButton` fait de même.

**Un bouton `inactive` muet est le défaut, pas une variante.** La raison va soit
dans `inactiveReason`, soit dans une phrase visible juste à côté — pas dans les
deux, un lecteur d'écran la lirait deux fois.

Et si le geste n'existe pas du tout dans ce contexte — pas « impossible ici »
mais « pas encore écrit » — ne rendre aucun bouton. Un bouton inactif fait
chercher le droit qui manque.

## En cours : `loading`, jamais un libellé qui change

Un geste court (enregistrer, envoyer, créer) se dit EN COURS par `loading` : le bouton passe
à l'état `disabled` (attribut `disabled`, clic avalé), une roue de 14 px prend la place de son
icône de tête (ou se pose devant le libellé), et le libellé ne change pas. Jamais
« Enregistrement… », « Envoi… » : un chargement ne s'écrit pas, il se dessine (Louis,
12/11/2026). `aria-busy` l'annonce. Avec `asChild`, la roue n'est pas posée.

## Props

| Prop        | Type                                            | Défaut      | Rôle                                   |
| ----------- | ----------------------------------------------- | ----------- | -------------------------------------- |
| `variant`   | `'default' \| 'secondary' \| 'outline' \| 'ghost' \| 'destructive' \| 'link'` | `'default'` | Poids visuel |
| `size`      | `'default' \| 'sm' \| 'lg' \| 'icon'`            | `'default'` | 28 px, 28 px (`sm` = `default`, voir plus bas), 32 px, ou carré de 28 px |
| `inactive`  | `boolean`                                        | `false`     | Le geste est impossible ici, et on peut dire pourquoi |
| `inactiveReason` | `string`                                    | —           | La raison, posée en `title` : infobulle du navigateur et description accessible |
| `loading`   | `boolean`                                        | `false`     | Le geste est en cours : roue de 14 px, bouton désactivé, `aria-busy` |
| `disabled`  | `boolean`                                        | `false`     | Retire le contrôle — aucune raison à donner |
| `asChild`   | `boolean`                                        | `false`     | Rend l'enfant à la place du `<button>`  |
| `className` | `string`                                         | —           | Surcharge ponctuelle (fusion sûre)      |

Plus tous les attributs d'un `<button>` HTML. Le bouton transmet sa `ref`.

**Les tailles, mesurées dans `button.web.tsx`.** `default` et `sm` sont
**identiques** : 30 px (`--arq-control-sm`), texte de 13 px (`text-caption`) en
graisse 500, rembourrage de 10 px de chaque côté, icônes de 14 px. `sm` vaut
`default` depuis que tous les boutons sont passés à la même hauteur (12/11/2026) ; il est
gardé pour compatibilité, sans effet propre. `lg` fait 32 px
(`--arq-control-md`), rembourrage de 12 px, même texte. `icon` est un carré de
28 px, sans rembourrage — pour une icône seule, préférer `IconButton`, qui
impose le nom accessible.

**Web et mobile n'ont pas la même forme.** Sur le mobile (`button.native.tsx`),
le bouton a 12 points d'arrondi (`radius.lg`), comme les champs et les onglets
de la refonte (Louis, 13/12/2026). Sur le web (`button.web.tsx`), il a 6 px
d'arrondi (`radius.control`) et 28 px de haut, comme les champs et les barres
d'outils qu'il côtoie. Ne pas aligner l'un sur l'autre.

**Le bouton principal est en relief** (Louis, 29/12/2026) : un dégradé un peu plus clair en
haut, un filet un peu plus foncé, un trait clair sous le bord haut, une micro-ombre. Rien n'est
écrit en teinte : la classe `relief-primary`, posée à côté de `bg-primary`, déduit tout de la
couleur en vigueur (parts dans `relief`, `src/elevation.ts`), donc le portail d'un client garde la
sienne. Un `bg-…` passé en `className` retire le relief avec le fond, la plaque grise d'`inactive`
aussi. Le filet est une ombre intérieure : hauteur et marges ne bougent pas. Le blanc du libellé
est mesuré sur le point le plus clair, 5,13 au repos et 4,51 au survol (`check-contraste.mjs`).

**Les autres boutons ont la même forme** (Louis, le même jour : « les boutons inactifs,
secondaires, supprimés, il faut les reprendre »), chacun avec son poids :
- `destructive` : le relief du principal, en rouge (`relief-destructive`). Le rouge étant plus
  clair que le bleu, c'est le bas qui fonce : 5,10 au repos, 4,60 au survol ;
- `outline` : du blanc vers un gris à peine posé (`relief-outline`), un cran plus gris au survol.
  Le contour reste l'ombre `control`. Ce qui se dessine comme lui prend la même classe : les
  boutons d'une barre d'outils, la loupe, `Select` en `sm`, `MultiFilter`, le « 25 par page » ;
- `secondary` : le même dégradé en bleu pâle, avec son filet (`relief-secondary`) ;
- `inactive` : le filet et le trait clair, en gris, SANS dégradé ni ombre portée
  (`shadow-control-inactive`). Il a la forme des autres et il est à plat : il ne promet rien.
`ghost` et `link` n'ont pas de plaque, donc pas de relief.

Un bouton plein qui flotte (la bulle de l'assistant) garde le relief et son ombre de fenêtre :
`--arq-relief-drop` sur le web, `reliefNative.floating` sur le mobile.

**Choisir la variante :** `default` pour l'action principale — **une seule par page**.
Sur une fiche, c'est **toujours le menu « Actions »** en haut à droite, seul bouton de
l'en-tête (Louis, 14/12/2026 : les gestes de rubrique sont des entrées de ce menu). Sur une
liste, c'est « Nouveau … » ; `outline` pour toutes les autres actions — fond blanc cerné de
l’ombre `control`, sans bordure, sur le web comme sur le mobile ; `ghost` pour une action discrète en fin de ligne ; `destructive` pour
une action irréversible ; `link` pour ce qui se comporte comme un lien sans en être un.
**`secondary` ne sert plus à une action** (Louis, 06/10/2026) : son bleu pâle dit
« sélectionné » dans une navigation, et un bouton qui le porte se lit comme un état.

> **Base shadcn/ui.** Les noms de variantes et de tailles sont ceux de shadcn : un extrait de leur documentation se colle sans retouche. Seules les couleurs changent, et elles viennent des tokens.

## Exemples

```tsx
import { Button } from '@arquos/design-system/web';

<Button onClick={completer}>Compléter</Button>
<Button variant="outline" onClick={annuler}>Annuler</Button>
<Button variant="ghost" size="sm" onClick={voirVides}>Afficher les champs vides</Button>
<Button variant="outline" onClick={add}>Ajouter un document</Button>
<Button variant="destructive" onClick={supprimer}>Supprimer le constat</Button>
<Button onClick={enregistrer} loading={envoi}>Enregistrer</Button>
```

```tsx
// La raison en infobulle : le bouton est seul dans sa barre.
<Button inactive inactiveReason="Choisissez une agence pour créer un équipement">
  Nouvel équipement
</Button>

// La raison à l'écran : pas d'`inactiveReason`, elle serait lue deux fois.
<div className="flex items-center gap-sm">
  <p className="text-caption text-text-muted">Choisissez une agence pour créer un client.</p>
  <Button inactive>Nouveau client</Button>
</div>
```

## États

- **Survol** : le dégradé de `default` s'éclaircit ; celui de `destructive` aussi, celui de `outline` se grise,
  `secondary` à 80 % ; `outline` prend le fond `bgHover` et une ombre plus franche
  (`shadow-control-hover`) ; `ghost` passe son texte gris au bleu `primary` ;
  `link` se souligne.
- **Inactif** (`inactive`) : une plaque grise pleine — `colors.inactiveBg`, encre
  `colors.onInactiveBg`, bordure `colors.border`, sans ombre — **la même pour
  toutes les variantes** (`INACTIVE_SURFACE`, exportée pour `IconButton`). Un
  bouton indisponible doit cesser de ressembler à la variante qu'il était, sinon
  il continue de promettre son geste. Le survol ne peint plus rien, le curseur
  devient `not-allowed`, le clic est avalé par le composant (`preventDefault` et
  `stopPropagation` : un bouton inactif dans une ligne cliquable n'ouvre pas la
  fiche). **Exception : `variant="link"`** ne prend pas la plaque mais un texte
  gris (`INACTIVE_LINK`, `textMuted`), sans soulignement au survol.
- **Désactivé** (`disabled`) : opacité 0.5, `pointer-events-none`, plus de
  survol ni de focus.
- **En cours** (`loading`) : comme désactivé, plus la roue et `aria-busy`.
- **Focus clavier** : contour de 1,5 px en `primary`, décalé de 2 px
  (`focus-ring`, au `:focus-visible` seulement) — jamais le retirer.
- **Libellé long** : le bouton s'élargit, le texte ne passe pas à la ligne.

## Logique partagée

`button.logic.ts` porte la règle des trois disponibilités — `active`,
`inactive`, `disabled` — l'arbitrage quand les deux drapeaux sont posés
(`disabled` gagne), et les attributs qui en découlent. Sans React : la règle
vaut aussi pour le natif, seules les classes changent.

## Accessibilité

- Rend un `<button type="button">` (sauf `type` explicite, et sauf `asChild`) :
  ne soumet pas de formulaire par accident.
- 30 px de haut (`default`, `sm`, `icon`), 34 px (`lg`) : c'est un contrôle de
  pointeur ; sur le téléphone, le bouton natif fait 44.
- Un bouton sans texte visible doit recevoir un `aria-label` — ou être un
  `IconButton`.
- Un bouton `inactive` porte `aria-disabled` et **reste dans l'ordre de
  tabulation** : c'est ce qui permet de lire sa raison au clavier comme à la
  souris.
- **Le contraste de l'état inactif est mesuré, pas jugé à l'œil** : 5,99 pour 1,
  vérifié à la source par `scripts/check-contraste.mjs` (paire `inactiveBg` /
  `onInactiveBg`). Il fallait le mesurer là : `opacity-50` échappe au lecteur de
  classes, et axe exempte du contraste tout ce qui porte `aria-disabled`.

## Ce qui manque : un registre DANGER DOUX

`destructive` est un rouge PLEIN, et il annonce l'irréversible. « Se
déconnecter » ne l'est pas — on se reconnecte — et appellerait un rouge CLAIR
(fond `dangerBg`, encre `onDangerBg`, la paire du `destructive` de `Badge`).

**Ce registre n'existe pas en bouton**, et il manque pour toute action qui sort,
retire ou annule sans détruire. En attendant, ces boutons prennent `outline` :
le mot dit l'action, et le bouton reste de second rang. Écrire un rouge clair à
la main serait une valeur de design en dur.

## Mobile

Mêmes noms de variantes, mêmes teintes (`secondary` y est `infoBg` / `onInfoBg`).
**Les divergences, toutes tenues par la cible tactile ou le support** :

- `size` : `'default' | 'sm' | 'icon'`, **pas de `lg`**. `default` **44** de haut
  (rembourrage 16), `sm` **36** (rembourrage 12) qui se touche sur 44 par un
  `hitSlop` de 4 en tout sens (`debordTactile`), `icon` 44 de large. Laisser
  8 points entre deux petits boutons voisins, pour que leurs zones ne se
  chevauchent pas.
- le libellé est en graisse 600, en `body` sur `default` et en `small` sur `sm`
  (14 l'un et l'autre aujourd'hui), sur une ligne.
- `children` est une **chaîne** : un bouton dit ce qu'il fait en mots.
- `icon` prend un **rôle** (`IconRole`) et non un nœud : l'icône ne sait pas
  hériter sa couleur, c'est le bouton qui la peint. `iconPosition="end"` la pose
  après le libellé (une flèche qui mène à la suite) ; sur le web, l'icône est un
  enfant et se place où on l'écrit.
- `loading` remplace le libellé par un `ActivityIndicator` (sur le web, le
  libellé reste et la roue prend la place de l'icône).
- le même relief, par `reliefNative` (à étaler dans le style d'un bouton plein dessiné par une app) ;
- pressé plutôt que survolé : un bouton en relief s'aplatit et fonce (`default` passe à
  `primaryDark`, `outline` à `borderSoft`) ; `ghost` prend le fond `bgMuted`.

`inactive` pose la plaque grise et porte sa raison en `accessibilityHint` ; il
n'y a pas d'infobulle au doigt, donc **toucher le bouton gris affiche sa raison
dans une alerte native**. Elle ne s'écrit pas sous le bouton (Louis,
13/12/2026 : « j'aime pas les textes en dessous »).
