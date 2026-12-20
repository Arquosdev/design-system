---
name: Gauge
status: déprécié
layer: metier
role: Déprécié — montrait une proportion en anneau ; prendre `ProgressBar` (ou `Meter` dans une liste).
keywords: [jauge, anneau, donut, pourcentage, progression, taux, completude]
platforms: [web]
replaces:
  web: [public/fiche/index.html — anneau du taux de connaissance]
  mobile: [components/KnowledgeRateBadge.tsx]
---

# Gauge

> **Déprécié.** Une seule forme de jauge dans le design system : la barre
> (Louis, 12/11/2026 : plus de cercle). Ne plus l'employer :
>
> - une proportion mise en avant dans une carte → `ProgressBar` (fiche
>   `Progress`), sous le chiffre qui la dit ;
> - une proportion dans une colonne de liste → `Meter`, la même barre avec son
>   pourcentage.
>
> Les deux lisent les mêmes seuils (`_lib/proportion.ts`) : un taux garde sa
> couleur en passant de l'anneau à la barre. Le creux de l'anneau (`centered`)
> n'a pas d'équivalent : poser le bouton à côté du chiffre.

## Quand l'utiliser

- Une proportion qu'on veut saisir sans lire : un taux de complétude, une couverture, un avancement.
- Quand la valeur exacte compte aussi — elle est toujours écrite.

## Quand NE PAS l'utiliser

- **Pour un nombre qui n'est pas une proportion** (57 photos) → `Metric`. Un anneau suppose un tout, et 57 ne se rapporte à rien.
- **En série.** Cinq anneaux côte à côte se comparent moins bien que cinq barres — l'œil compare mal des angles.
- **Pour une progression en cours** (un envoi, un calcul) → `ProgressBar`.

## Props

| Prop      | Type                                  | Défaut      | Rôle                          |
| --------- | ------------------------------------- | ----------- | ----------------------------- |
| `value`  | `number`                              | —           | De 0 à 100. Borné             |
| `label`   | `string`                              | —           | Ce que la proportion mesure    |
| `size`  | `number`                              | `64`        | Diamètre en pixels             |
| `tone`    | `'success' \| 'warning' \| 'danger'`  | automatique | Force la couleur               |
| `centered`   | `ReactNode` | —         | Ce qui se pose au creux de l'anneau — prévu pour un bouton |

Plus les attributs d'un `<div>` (sauf `role`), posés sur l'enveloppe.

Sans `tone`, la couleur suit la valeur : rouge en dessous de 34, orange en
dessous de 67, vert au-delà. **Elle ne porte jamais l'information seule** — le
pourcentage est toujours écrit.

## Exemples

```tsx
import { Gauge } from '@arquos/design-system/web';

<Gauge value={100} label="Taux de connaissance" />
<Gauge value={42} label="Couverture EDS" size={48} />
```

## Anatomie

- Creux de l'anneau : libre par défaut, et c'est le seul endroit de la jauge
  qui le soit. `centered` y pose un bouton — le taux dit combien on sait, le
  creux ouvre le détail de ce qui manque. Pas un chiffre : il se confondrait
  avec le pourcentage, à deux centimètres de lui.

- Anneau à gauche, texte à droite, `spacing.md` entre eux
- Anneau : `7px` d'épaisseur, piste `colors.border`, arc `colors.success`, `colors.warning` ou `colors.danger`, extrémité arrondie
- Départ à midi, sens horaire
- Pourcentage (arrondi à l'entier) : `typography.title` en gras · label en dessous : `typography.caption`, `colors.textMuted`

## États

- **0 %** : l'anneau reste visible (la piste seule). Un cercle disparu se lit
  comme une panne d'affichage.
- **100 %** : l'anneau se referme.
- **Valeur hors bornes** : ramenée entre 0 et 100 plutôt que de dessiner un arc
  aberrant.

## Accessibilité

- L'enveloppe entière est un `role="img"` avec un `aria-label` qui dit la valeur et ce qu'elle mesure : « Taux de connaissance : 100 % ». Le pourcentage et le libellé écrits sont donc lus par cet `aria-label`, pas comme du texte à part.
- Un bouton posé par `centered` se retrouve DANS ce `role="img"`, où un lecteur d'écran peut ne pas l'annoncer : une raison de plus de passer à `ProgressBar` avec un bouton à côté.
