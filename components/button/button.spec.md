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

Chaque bouton porte `data-arq="button"`. C'est de quoi reconnaître, depuis un
test, un bouton d'ici d'un bouton redessiné à la main : comparer des pixels ne
suffit pas, une copie tirée des mêmes tokens mesure pareil et diverge au premier
état, survol ou désactivé.

## Quand l'utiliser

- Déclencher une action sur la page : « Compléter », « Enregistrer », « Annuler ».
- Une seule action `primary` par zone de l'écran.

## Quand NE PAS l'utiliser

- **Pour naviguer vers une autre page** → utiliser un lien. Un bouton agit, un lien déplace.
- **Pour une action portée par une icône seule** → `IconButton` (à venir), qui impose un libellé accessible.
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

C'est ce que Louis a décrit le 01/09/2026, sur le bouton « Nouvel équipement »
d'une liste sans agence choisie : « on dirait que c'est un bouton qui est
cliquable ».

`disabled` garde son emploi : le contrôle qui n'est pas là pour cet
utilisateur, et dont il n'y a rien à dire.

**Un bouton `inactive` muet est le défaut, pas une variante.** La raison va soit
dans `inactiveReason`, soit dans une phrase visible juste à côté — pas dans les
deux, un lecteur d'écran la lirait deux fois.

Et si le geste n'existe pas du tout dans ce contexte — pas « impossible ici »
mais « pas encore écrit » — ne rendre aucun bouton. Un bouton inactif fait
chercher le droit qui manque.

## En cours : `loading`, jamais un libellé qui change

Un geste court (enregistrer, envoyer, créer) se dit EN COURS par `loading` : le bouton se
désactive, une roue de 14 px prend la place de son icône (ou se pose devant le libellé), et
le libellé ne change pas. Jamais « Enregistrement… », « Envoi… » : un chargement ne s'écrit
pas, il se dessine (Louis, 12/11/2026). `aria-busy` l'annonce.

## Props

| Prop        | Type                                            | Défaut      | Rôle                                   |
| ----------- | ----------------------------------------------- | ----------- | -------------------------------------- |
| `variant`   | `'default' \| 'secondary' \| 'outline' \| 'ghost' \| 'destructive' \| 'link'` | `'default'` | Poids visuel |
| `size`      | `'default' \| 'sm' \| 'lg' \| 'icon'`            | `'default'` | 32px, 28px, 40px, ou carré 32px |
| `inactive`  | `boolean`                                        | `false`     | Le geste est impossible ici, et on peut dire pourquoi |
| `inactiveReason` | `string`                                    | —           | La raison, en infobulle et en description accessible |
| `disabled`  | `boolean`                                        | `false`     | Retire le contrôle — aucune raison à donner |
| `asChild`   | `boolean`                                        | `false`     | Rend l'enfant à la place du `<button>`  |
| `className` | `string`                                         | —           | Surcharge ponctuelle (fusion sûre)      |

Plus tous les attributs d'un `<button>` HTML.

**Web et mobile n'ont pas la même forme** (Louis, 07/10/2026). Sur le mobile
(`button.native.tsx`), le bouton a 12 points d'arrondi (`radius.lg`), comme les
champs et les onglets de la refonte (Louis, 13/12/2026 : la pilule du 07/10/2026
est défaite, « il faut aligner ça partout »). Sur le web
(`button.web.tsx`), il a les angles d'Intercom (`radius.control`, 6 px) et sa
hauteur, relevés sur Refero (Thomas, 04/11/2026) ; il fait 28 px depuis le 12/11/2026,
comme les champs (14/11/2026) et les barres d'outils qu'il côtoie. Ne pas aligner l'un sur l'autre.

**Choisir la variante :** `default` pour l'action principale — **une seule par page**.
Sur une fiche, c'est **toujours le menu « Actions »** en haut à droite (Louis, 12/11/2026) ;
les boutons de rubrique posés à sa gauche, l'étape suivante comprise, sont en `outline`, et une
fiche sans menu « Actions » n'a pas de bleu vif dans son en-tête. Sur une liste, c'est
« Nouveau … » ; `outline` pour toutes les
autres actions — fond blanc cerné de l’ombre `control`, sur le web comme sur le mobile depuis le 13/12/2026 (Louis), comme les
boutons de la barre d'outils ; `ghost` pour une action discrète en fin de ligne ; `destructive` pour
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
<Button variant="destructive" onClick={delete}>Supprimer le constat</Button>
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

- **Survol** : la couleur de fond s'assombrit (`/90`, `/80`), comme chez shadcn.
- **Inactif** (`inactive`) : une plaque grise pleine — `colors.inactiveBg`, encre
  `colors.onInactiveBg`, bordure `colors.border` — **la même pour toutes les
  variantes**. C'est voulu : un bouton indisponible doit cesser de ressembler à
  la variante qu'il était, sinon il continue de promettre son geste. Le survol ne
  peint plus rien, le curseur devient `not-allowed`, le clic est avalé par le
  composant.
- **Désactivé** (`disabled`) : opacité 0.5, curseur par défaut, plus de survol.
- **Focus clavier** : anneau visible de 2px — jamais le retirer.
- **Libellé long** : le bouton s'élargit, le texte ne passe pas à la ligne.

## Logique partagée

`button.logic.ts` porte la règle des trois disponibilités — `active`,
`inactive`, `disabled` — l'arbitrage quand les deux drapeaux sont posés
(`disabled` gagne), et les attributs qui en découlent. Sans React : la règle
vaut aussi pour le natif, seules les classes changent.

## Accessibilité

- Rend un `<button type="button">` : ne soumet pas de formulaire par accident.
- 32 px de haut (`default`) : c'est un contrôle de pointeur ; sur le téléphone, le bouton natif fait 44.
- Un bouton sans texte visible doit recevoir un `aria-label`.

## Ce qui manque : un registre DANGER DOUX

Trouvé le 22/09/2026 sur « Se déconnecter » de myArquos. `destructive` est un
rouge PLEIN, et sa fiche dit ce qu'il annonce : l'irréversible. Se déconnecter
ne l'est pas — on se reconnecte — et l'app posait d'ailleurs un rouge CLAIR,
fond `dangerBg` et encre `onDangerBg`, exactement la paire que `Badge` emploie
pour son `destructive`.

**Ce registre n'existe pas en bouton**, et il manque pour toute action qui sort,
retire ou annule sans détruire. En attendant, ces boutons prennent `outline` :
le mot dit l'action, et le bouton reste de second rang. Écrire un rouge clair à
la main serait une valeur de design en dur.

## Mobile

Mêmes noms de variantes, mêmes teintes. **Trois divergences, toutes tenues par
la cible tactile** :

- `size` : `default` **44** (et non 36), `sm` 36 (et non 30), `icon` 44 de
  côté. Pas de `lg`. Quarante-quatre points est le seuil sous lequel un pouce
  ganté rate le bouton : `sm` se dessine à 36 et se touche sur 44, par un
  `hitSlop` de 4 en tout sens, comme le petit `IconButton`. Laisser 8 points
  entre deux petits boutons voisins, pour que leurs zones ne se chevauchent
  pas.
- le libellé est en `body` (16) et non `small` (14) sur `default`.
- `icon` prend un **rôle** (`IconRole`) et non un nœud : l'icône ne sait pas
  hériter sa couleur, c'est le bouton qui la peint. `iconPosition="end"` la pose
  après le libellé (une flèche qui mène à la suite) ; sur le web, l'icône est un
  enfant et se place où on l'écrit.

`inactive` porte sa raison en `accessibilityHint` ; il n'y a pas d'infobulle au
doigt, donc **toucher le bouton gris affiche sa raison dans une alerte native**.
Elle ne s'écrit pas sous le bouton (Louis, 13/12/2026 : « j'aime pas les textes
en dessous »). `children` est une
chaîne : un bouton dit ce qu'il fait en mots.

- Un bouton `inactive` porte `aria-disabled` et **reste dans l'ordre de
  tabulation** : c'est ce qui permet de lire sa raison au clavier comme à la
  souris.
- **Le contraste de l'état inactif est mesuré, pas jugé à l'œil** : 5,99 pour 1,
  vérifié à la source par `scripts/check-contraste.mjs` (paire `inactiveBg` /
  `onInactiveBg`). Il fallait le mesurer là : `opacity-50` échappe au lecteur de
  classes, et **axe exempte du contraste tout ce qui porte `aria-disabled`** —
  les deux contrôles du dépôt étaient aveugles à ce texte. L'ancien rendu était
  à **2,33** pour un bouton plein et **2,06** pour un `outline`.
