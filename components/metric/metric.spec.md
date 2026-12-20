---
name: Metric
status: beta
layer: generique
role: Dire un chiffre de tableau de bord en tête de la carte qu'il résume, en rangée avec ses voisins.
keywords: [indicateur, chiffre, kpi, statistique, tableau de bord, metric, mesure]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# Metric : `Metric`, `MetricRow`

## Quand l'utiliser

- En tête d'une carte de tableau de bord, une rangée de chiffres qui résument ce que la
  carte montre dessous : les dépannages du mois au-dessus du tableau par type, les mesures
  d'une période au-dessus de leur graphique.
- Quand les chiffres CHOISISSENT ce que la carte montre (le graphique du pilotage
  commercial) : `as={Link}` et `selected` sur celui qui est affiché.

## Quand NE PAS l'utiliser

- Une bande de grands chiffres seuls, sans rien dessous (Louis, 12/11/2026) : les chiffres
  d'état vont dans la colonne de droite, en lignes (`DetailGroup`, `DetailRow`).
- Un chiffre dans une fiche → `FieldRow` ; une proportion mise en avant → `ProgressBar`.
- Un chiffre clé en tête d'un onglet de FICHE → `IndicatorsSection` (une fiche n'a pas de
  carte). `StatTile`, l'ancienne tuile isolée à arête marine, est déprécié au profit de
  `Metric` (tableau de bord) ou d'`IndicatorsSection` (fiche).

## Props

| Prop       | Type                                | Défaut      | Rôle |
| ---------- | ----------------------------------- | ----------- | ---- |
| `label`    | `ReactNode`                         | —           | Ce que le chiffre mesure, 12 px gris en graisse 500 |
| `value`    | `ReactNode`                         | —           | Le chiffre déjà mis en forme, 20 px gras ; « — » quand il n'y a rien à mesurer |
| `caption`  | `ReactNode`                         | —           | Une précision, 12 px gris |
| `tone`     | `'default' \| 'danger' \| 'success'` | `'default'` | La couleur de la valeur (`danger` : hors de son objectif) ; seule la valeur se colore |
| `selected` | `boolean`                           | —           | Souligné comme un onglet actif (trait de 2 px `primary` en bas) |
| `as`       | `ElementType`                       | `'div'`     | `Link` ou `button` pour un indicateur qui s'ouvre ou se choisit |
| `href`, `scroll` | `string`, `boolean`           | —           | Passés à l'élément de `as` (le `Link` de l'app) |

Plus les attributs HTML, sauf `children`.

`MetricRow` (ou la classe `METRIC_ROW`) pose les indicateurs en rangée : un filet entre
eux, un retour à la ligne quand la carte rétrécit, sans filet orphelin au bord.

## Exemples

```tsx
<Surface className="overflow-clip">
  <MetricRow>
    <Metric label="Dépannages" value="47" caption="dont 29 pannes" as={Link} href="/calls" />
    <Metric label="Délai d’intervention" value="1 j 6 h" caption="moyen" />
    <Metric label="Délais garantis tenus" value="65,4 %" caption="17 sur 26" tone="danger" />
  </MetricRow>
  {/* le tableau ou le graphique, sous un filet */}
</Surface>
```

## Anatomie

- Retrait : `spacing.base` de côté, `spacing.md` en hauteur
- Libellé : `caption` en graisse 500, `text-muted` ; valeur : `title-large` (20 px, graisse 700), chiffres tabulaires ; précision : `caption`, `text-muted` ; `spacing.xxs` entre les trois
- Cliquable (`as` autre que `div`) : fond `bgSubtle` au survol, `focus-ring`
- `MetricRow` : chaque indicateur a 10 rem de base et grandit, filets `border-soft` en haut et à gauche
- Filets : `border-soft`

## États

- Rien à mesurer : la valeur est « — », la précision dit pourquoi.
- Libellé long, précision longue : ils passent à la ligne, jamais tronqués.

## Accessibilité

`selected` pose `aria-current`. Un indicateur cliquable est un vrai lien ou bouton
(`as`), au focus visible.
