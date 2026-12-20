---
name: Progress
status: beta
layer: generique
role: Dire une proportion sobrement, d'une fine barre à la couleur de son seuil.
keywords: [progression, barre, taux, jauge, photos, manquantes, proportion, stock]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# Progress : `ProgressBar`

## Quand l'utiliser

- `ProgressBar` : un taux mis en avant dans une carte (le taux de connaissance d'un équipement),
  sous le chiffre qui le dit. 4 px, arrondie, la couleur du seuil.
- Plusieurs mesures dans une même carte : une ligne chacune (libellé à gauche, valeur à droite,
  la barre dessous, une phrase de 12 px qui dit ce qu'elle mesure), le même composant pour
  toutes. Une seule forme de jauge (Louis, 12/11/2026 : plus de cercle ni de rangée de cases ;
  `Gauge`, l'anneau, est déprécié au profit de cette barre).
- Une quantité sans jugement (le stock d'une pièce au-dessus de son seuil) : `tone="neutral"`.

## Quand NE PAS l'utiliser

- Une colonne de liste qui compare des taux → `Meter`.
- Pour lister les manquants : le détail vit dans leur onglet, pas dans une liste dépliée.

## Props

| Prop | Type | Défaut | Rôle |
| --- | --- | --- | --- |
| `value` | `number` | — | De 0 à 100, borné et arrondi à l'entier |
| `label` | `string` | — | Ce que la barre mesure, pour un lecteur d'écran (`aria-label`) |
| `tone` | `'success' \| 'warning' \| 'danger' \| 'primary' \| 'neutral'` | selon la valeur | Sans lui, la couleur suit le seuil (`proportionTone` de `_lib/proportion.ts` : sous 34 `danger`, sous 67 `warning`, au-delà `success`). `primary` : une proportion sans jugement ; `neutral` (`textSubtle`) : une quantité |

Plus les attributs d'un `<div>` (sauf `role`) : `className` ou `style` pour la largeur, la
barre prenant toute la largeur par défaut.

## Anatomie

- Piste : 4 px (`spacing.xs`), `colors.borderSoft`, coins entièrement arrondis
- Remplissage : la couleur du ton, coins entièrement arrondis, à la largeur de la valeur

## Règles

- Seule la barre porte une couleur ; le texte autour reste neutre (Louis,
  12/11/2026).
- La barre n'écrit pas de chiffre : l'appelant l'écrit à côté ou au-dessus. `Meter` est la
  même barre avec son pourcentage, pour une colonne de liste.

## Accessibilité

`role="progressbar"`, `aria-label` = `label`, `aria-valuemin` 0, `aria-valuemax` 100,
`aria-valuenow` = la valeur arrondie. La couleur ne porte jamais l'information seule : le
chiffre s'écrit à côté.
