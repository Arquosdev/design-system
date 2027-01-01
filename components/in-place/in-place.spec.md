---
name: InPlace
status: beta
layer: metier
role: Corriger une valeur là où elle se lit, sans que rien ne bouge, avec « Enregistrer » et « Annuler ».
keywords: [correction, en place, pointilles, edition, inline, tableau, cellule, enregistrer, annuler]
platforms: [web]
replaces:
  web:
    - components/en-place.tsx — la cellule d'un devis, enregistrée en quittant le champ, sans bouton
    - app/(app)/deals/[id]/valeur-en-place.tsx — la grille de chiffrage, idem
    - app/(app)/settings/contracts/formules-grid.tsx — les formules, idem
    - app/(app)/equipment/[id]/sections/states.tsx — l'état des composants, « Annuler » seul
  mobile: []
---

# InPlace

Une valeur en pointillés : un clic l'ouvre, « Enregistrer » l'écrit, « Annuler » la rend. `FieldRow`
l'emploie pour sa valeur ; une cellule de tableau l'emploie directement.

## La règle (Louis, 30/12/2026, ticket 1246t8zc08c)

« Quand tu cliques pour le modifier, tout descend, c'est assez bizarre et en plus l'input est plus
aligné horizontalement avec le label. […] Parfois tu as pas de bouton, parfois tu as qu'un seul
bouton enregistrer. […] Il faut un bouton enregistrer et annuler, à chaque fois. »

1. **Rien ne bouge.** La valeur garde sa place, invisible ; la saisie se pose par-dessus, son texte
   au pixel de celui qu'elle remplace, dans la même police. Le cadre et les boutons ne prennent
   aucune hauteur à la page.
2. **Toujours « Enregistrer » puis « Annuler »**, quel que soit le genre, choix simple compris.
   À droite du champ quand la colonne en a la place (360 px et plus, une seule ligne), sinon juste
   dessous, posés par-dessus la page ; au-dessus en bas d'écran. Quand une liste couvre cette place,
   ils sont à son pied.
3. **Jamais d'enregistrement en silence.** Quitter le champ sans changement le referme ; avec un
   changement il reste ouvert, la saisie intacte.
4. **Le refus se dit sous le champ**, qui garde la saisie, sans décaler la page.

| Geste | Effet |
| --- | --- |
| Entrée | enregistre ; dans un texte long, va à la ligne (⌘ ou Ctrl + Entrée enregistre) |
| Échap | annule, et ne ferme pas le panneau autour |
| ouvrir le champ suivant pendant que le premier s'écrit | le curseur reste dans le suivant, le premier se referme seul |
| Tab | va à « Enregistrer », puis à « Annuler » |
| Clic ailleurs | referme si rien n'a changé |

## Quand l'utiliser

- Une valeur qui se corrige dans une cellule de tableau, une grille, un total.
- Dans une fiche, passer par `FieldRow`, qui pose le libellé et porte la même correction.

## Quand NE PAS l'utiliser

- **Remplir plusieurs champs d'un coup** → `FieldRow mode="input"` et un seul bouton en bas.
- **Une case à cocher, un interrupteur** : le clic EST la réponse, il n'y a rien à saisir.
- **Une grille remplie au clavier, case après case** (les cotes des étages) : un tableur, pas une correction.
- **Une valeur qui ouvre un autre objet** : un lien, en bleu.
- **Une saisie sur place quand la correction se décide à plusieurs champs** (l'adresse de connexion et le mot de passe actuel) → les mêmes pointillés avec `onEdit`, qui ouvre le panneau de droite. Un seul champ se corrige toujours sur place.

## Props

| Prop | Type | Défaut | Rôle |
| --- | --- | --- | --- |
| `label` | `string` | — | Le nom du champ, entendu avec la valeur et le geste |
| `value` | `string \| string[] \| null` | — | La valeur BRUTE, celle qui s'édite |
| `display` | `string` | — | Ce qui se lit quand ce n'est pas la valeur brute : « 3 000,00 € » |
| `kind` | `'text' \| 'long' \| 'number' \| 'choice' \| 'multi' \| 'date' \| 'email'` | `'text'` | L'éditeur. `long` : plusieurs lignes |
| `options`, `other` | — | — | Les choix, et « Autre, saisir une valeur… ». Un choix de valeur vide (« Non renseigné ») efface : il se propose tant qu'il y a une valeur à effacer |
| `editor` | `({ value, onValue }) => ReactNode` | — | L'éditeur propre à ce champ. Il CHANGE la saisie, il n'enregistre pas |
| `onSave` | `(v) => void \| Promise<string \| null \| void>` | — | Voir plus bas. Absent seulement avec `onEdit` |
| `onEdit` | `() => void` | — | À la place d'`onSave` : la valeur garde ses pointillés et le clic ouvre le panneau de droite de l'appelant, quand la correction demande plusieurs champs (Louis, 31/12/2026, ticket 1246t8zc1q4) |
| `align` | `'left' \| 'right'` | `'left'` | À droite dans une colonne de montants |
| `suffix` | `string` | — | L'unité, qui reste pendant la saisie |
| `empty` | `string` | « Ajouter » | Le mot d'une valeur vide |
| `tone` | `'success' \| 'warning' \| 'danger'` | — | Une valeur d'état, lue en pastille |
| `minWidth` | `number` | selon le genre | La largeur mini de la saisie dans une cellule |
| `requestOpen`, `defaultOpen` | `number`, `boolean` | — | Ouvrir de l'extérieur, ou dès l'arrivée |
| `onDraft` | `(v \| null) => void` | — | La saisie à chaque frappe (un total qui se refait) ; `null` à la fermeture |
| `refusal` | `string` | — | Pourquoi CETTE personne ne corrige pas la valeur : texte simple, sans pointillés, et le clic le dit en bas de l'écran. L'emporte sur `onSave` |
| `disabled` | `boolean` | `false` | La valeur se lit, elle ne s'ouvre pas en ce moment |

### Un `editor` qui ouvre une liste

`Combobox`, `SearchPicker` et `DateField` le font seuls. Un champ de l'application qui ouvre sa propre liste (des
adresses proposées) appelle `useListInPlace(ouverte)`, ancre sa liste au cadre par `AncreDeListe` et rend
`enPlace?.actions` à son pied : sinon la liste couvre « Enregistrer », et le clic tombe sur une proposition. Liste
ouverte, Entrée appartient au champ : il choisit, ou appelle `enPlace.save()` quand le texte libre suffit.

### `onSave` rend une promesse

```tsx
<InPlace label="Quantité" kind="number" align="right" value="3"
  onSave={async (v) => { const r = await corriger(id, v); return 'erreur' in r ? r.erreur : null; }} />
```

- résolue par **rien** ou `null` : c'est écrit, le champ se referme quand la page montre la valeur neuve ;
- résolue par **un texte** : c'est le refus, dit sous le champ, la saisie reste ;
- résolue par **un texte vide** : rien n'est écrit et rien n'est à dire (une confirmation fermée) ;
- rejetée : « Pas enregistré. Réessayez. ».

Pendant l'attente les deux boutons sont grisés. Une page qui montre la valeur sans attendre le serveur
referme le champ aussitôt ; si le serveur refuse ensuite, il se rouvre avec la saisie et la raison.
`(v) => void corriger(v)` jette tout cela : ne pas l'écrire.

## Accessibilité

- La valeur est un bouton nommé « Libellé : valeur, modifier » (`editLabel`) ; Entrée ou Espace l'ouvre.
- Le curseur va dans la saisie à l'ouverture, et revient à la valeur à la fermeture.
- Le refus est une alerte (`role="alert"`), reliée au champ par `aria-describedby`.
- Un nombre est un `spinbutton` : flèches haut et bas, virgule française.

## Mobile

Pas de composant à part : `FieldRow` natif ouvre un panneau au-dessus du clavier, avec le champ et les
deux boutons de 44 points. Posée sur la ligne, la saisie finirait sous le clavier.
