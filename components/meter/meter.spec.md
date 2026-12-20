---
name: Meter
status: beta
layer: generique
role: Montrer une proportion dans une série, quand plusieurs valeurs se comparent ligne à ligne.
keywords: [barre, proportion, pourcentage, taux, jauge, série, colonne, progression]
platforms: [web]
replaces:
  web:
    - web/components/liste/barre-taux.tsx
  mobile: []
---

# Meter

## Quand l'utiliser

- Une colonne de liste qui porte un taux : le taux de connaissance des
  équipements d'un parc, ligne après ligne.
- Plusieurs proportions empilées qu'on veut comparer d'un regard.

## Quand NE PAS l'utiliser

- **Pour une proportion seule, mise en avant dans une carte** → `ProgressBar`
  (fiche `Progress`) sous le chiffre qui la dit. (`Gauge`, l'anneau, est déprécié.)
- **Pour un nombre qui n'est pas une proportion** (57 photos) → `Metric`, ou
  `IndicatorsSection` dans une fiche. Une barre suppose un tout, et 57 ne se
  rapporte à rien.
- **Pour une progression en cours** (un envoi, un calcul) → une barre de
  progression, qui dit qu'on attend. Celle-ci décrit un état, pas une attente.

## Props

| Prop      | Type                                     | Défaut | Rôle                                                        |
| --------- | ---------------------------------------- | ------ | ----------------------------------------------------------- |
| `value`  | `number`                                 | —      | De 0 à 100, borné                                            |
| `label`   | `string`                                 | —      | Ce que la proportion mesure ; lu avec la valeur              |
| `tone`     | `'success' \| 'warning' \| 'danger' \| 'info'` | auto | Sans lui, la couleur suit la valeur. `info` peint la barre en `primary`, sans jugement |
| `width` | `number`                                 | `64`   | Largeur de la barre, en pixels                               |
| `figure` | `boolean`                                | `true` | Le pourcentage écrit à côté                                  |

Plus les attributs d'un `<span>` (sauf `role`), posés sur l'enveloppe.

## Exemples

```tsx
import { Meter } from '@arquos/design-system/web';

<Meter value={41} label="Taux de connaissance" />
```

Dans une colonne, garder la même `width` sur toutes les lignes : c'est ce qui
rend la série comparable.

```tsx
<Meter value={equipement.taux} label="Taux de connaissance" width={64} />
```

## Logique partagée

Les seuils et la règle de couleur vivent dans `_lib/proportion.ts`
(`PROPORTION_THRESHOLDS`, `proportionTone`, `borner`), lus par `ProgressBar`
qui dessine la barre. Deux composants qui montrent la même chose ne doivent pas la colorer
différemment : un taux de 40 % est « à compléter » dans un anneau comme dans une
barre.

Sous 34 % `danger`, sous 67 % `warning`, au-dessus `success`.

## Anatomie

- Piste : `colors.borderSoft`, hauteur 4 px, `radius.full`
- La barre est `ProgressBar`, à la largeur `width`
- Remplissage : `colors.success`, `colors.warning` ou `colors.danger` selon le ton ; `colors.primary` pour `info`
- Écart barre-chiffre : `spacing.sm`
- Chiffre : « 41 % », `typography.caption`, `colors.textMuted`, chiffres à
  chasse fixe — sans quoi les pourcentages dansent d'une ligne à l'autre. La
  valeur est arrondie à l'entier

## États

- **0 %** : la piste seule, et le chiffre qui dit zéro. Une barre vide sans
  chiffre laisse croire à une donnée absente, alors qu'elle est mesurée.
- **Valeur hors bornes** : bornée à 0 ou 100 plutôt que de déborder de la piste.
- **Colonne étroite** : réduire `width`, jamais la hauteur — une barre plus
  fine que 4 px disparaît à l'impression et sur un écran mat.

## Accessibilité

La barre est `ProgressBar` (`role="progressbar"`, `aria-label` = le label, `aria-valuemin` 0, `aria-valuemax` 100, `aria-valuenow`) : une seule barre de progression dans le design system (Louis, 12/11/2026). Le chiffre écrit à côté est `aria-hidden` : le lecteur d'écran lit la valeur sur la barre, une seule fois.

La couleur ne dit jamais l'état à elle seule : le chiffre est écrit à côté. Le
masquer avec `figure={false}` ne se justifie que dans une cellule où la valeur
est déjà écrite ailleurs sur la même ligne.
