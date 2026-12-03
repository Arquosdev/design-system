---
name: Chart
status: beta
layer: generique
role: Dessiner un chiffre de tableau de bord en graphique — barres, courbe, répartition, tableau croisé, classement, chiffre clé — dont chaque marque ouvre ce qu'elle compte.
keywords: [graphique, chart, barres, histogramme, courbe, ligne, répartition, camembert, tableau croisé, classement, top, kpi, chiffre clé, indicateur, tendance, tableau de bord, widget]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# Chart : `ChartBars`, `ChartLine`, `ChartShare`, `ChartPivot`, `ChartRanking`, `KeyFigure`, `ChartLegend`

Les graphiques du tableau de bord à composer (décision 0160 de la web). **Chaque marque est un
lien** : une barre, un segment de barre empilée, une part, une case, une ligne de classement, un
point de courbe, une entrée de légende. L'application passe un `href` par marque et `linkAs`
(le `Link` de Next) ; le composant ne sait rien de ce que le lien ouvre.

## Quand l'utiliser

- Un widget de tableau de bord : `ChartBars` pour comparer des catégories ou des mois (empilées
  quand une seconde dimension les découpe), `ChartLine` pour une tendance sur des tranches de
  date, `ChartShare` pour la part de chaque valeur dans un tout, `ChartPivot` pour deux
  dimensions croisées, `ChartRanking` pour les N premiers, `KeyFigure` pour un chiffre et son
  écart à la comparaison.
- Partout où un chiffre a une liste qui le compte : la règle d'Hubert (ABH) est que le clic
  mène à la liste filtrée, avec le même total.

## Quand NE PAS l'utiliser

- Un chiffre en tête de la carte qu'il résume, en rangée avec ses voisins → `Metric`.
- Une proportion sur une ligne de liste → `Meter` ; une progression → `ProgressBar`.
- Des mesures d'un même objet, à lire et non à comparer d'un regard → `DataTable`.
- Plus de huit séries ou de cinquante catégories : le graphique ne se lit plus, découper
  autrement (l'application borne et dit ce qu'elle a laissé de côté).

## Props communes

| Prop | Type | Rôle |
| --- | --- | --- |
| `categories` | `ChartCategory[]` | Les valeurs de l'axe : `{ key, label, href? }` |
| `series` | `ChartSeries[]` | Une série par valeur de la seconde dimension (une seule sinon), un point par catégorie |
| `comparison` | `ChartComparison` | N-1 ou la période d'avant : pointillés gris |
| `formatTick` | `(v) => string` | La graduation dans son unité |
| `ariaLabel` | `string` | Ce que montre le graphique, pour le lecteur d'écran |
| `linkAs` | `ElementType` | Le composant de lien (`Link`), `a` par défaut |

Un point : `{ value, display, href?, hint? }` — `display` est la valeur mise en forme
(« 3 h 40 »), `hint` la seconde ligne de la bulle (« Ouvrir les 14 dépannages »).

`ChartBars` prend `orientation` (`vertical` | `horizontal`), `stacked` et `height` ;
`ChartShare` et `ChartRanking` des `items` (`{ key, label, value, display, href?, hint? }`) ;
`ChartPivot` des `rows`, des `columns`, des `cells` [ligne][colonne] et `rowTotals` ;
`KeyFigure` une `value`, un `delta` (`{ text, tone }`), une `caption`, un `href`.

## Anatomie

- Teintes de série : jetons `chart1` à `chart6` dans l'ordre (marine, bleu, bleu moyen, bleu pâle,
  orange, gris) ; une série seule prend `chart2`. La comparaison : `chartComparison` en pointillé.
- Graduations : `chartGrid`, un pas rond (1, 2, 2,5 ou 5 fois une puissance de dix).
- Chaleur d'un tableau croisé : cinq paliers de `chart4`, l'encre reste `text`.
- Libellés 12 px gris, valeurs en chiffres tabulaires.

## États

- **Rien à dessiner** : l'axe reste, à plat (règle du tableau de bord : jamais d'état vide
  dans une carte). L'application dit pourquoi dans la carte, pas le graphique.
- **Une marque sans lien** (une série « autres ») : elle se lit, elle ne s'ouvre pas.
- **Valeurs négatives** : l'axe descend sous zéro, la barre part de zéro vers le bas.

## Accessibilité

Le conteneur est un `figure` nommé par `ariaLabel`. Chaque marque à lien est un vrai lien,
au focus visible, dont l'`aria-label` dit la catégorie, la série et la valeur ; une marque
sans lien est une image nommée. La bulle s'ouvre au survol ET au focus clavier. Les couleurs
ne sont jamais seules : la légende nomme chaque série, et les bleus diffèrent par leur clarté.
