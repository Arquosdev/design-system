---
name: MultiFilter
status: beta
layer: generique
role: Restreindre une liste à plusieurs valeurs d'un critère, cochées dans un menu.
keywords: [filtre, plusieurs, multiple, cases, cocher, checkbox, menu, liste, restreindre]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# MultiFilter

Un filtre de liste à choix multiples : une gâchette au format d'un `Select`
posé parmi les boutons, et dessous une case à cocher par valeur. Demandé par
Quentin le 11/12/2026 pour tous les tableaux du Cockpit : un filtre doit pouvoir
retenir plusieurs valeurs (« Client » et « Prospect »).

## Quand l'utiliser

- **Le critère d'une barre de filtres** au-dessus d'un tableau : statut, agence,
  responsable, offre. On en coche une, plusieurs, ou aucune.
- Quel que soit le nombre de valeurs : au-delà de douze, la liste a son champ de
  recherche.

## Quand NE PAS l'utiliser

- **Pour choisir une VUE** (un seul contenu parmi plusieurs) → `SubTabs`.
- **Pour une valeur à enregistrer** dans un formulaire → `Select` ou `Combobox` ;
  un filtre ne fait que restreindre ce qu'on regarde.
- **Pour un réglage qui n'a de sens qu'avec une valeur** (le composant audité, le
  plan appliqué, la période) → `Select`.
- **Deux à cinq valeurs qu'on veut voir toutes, à choix unique** → `FilterChips`.

## Règle

**Rien de coché, c'est tout montrer.** Il n'y a pas de « Tous » à cocher : la
gâchette porte alors le nom du filtre seul. Un choix : « Statut : Client ».
Plusieurs : « Statut · 3 ». Dès qu'un choix est coché, la gâchette prend la
teinte de l'information. « Effacer », au pied de la liste, décoche tout.

La liste reste ouverte quand on coche : on en coche souvent plusieurs.

`matchesFilter(values, valeurDeLaLigne)` dit si une ligne passe : vrai quand rien
n'est coché, sinon la valeur (ou l'une des valeurs) de la ligne doit être cochée.

## Props

| Prop             | Type                           | Défaut  | Rôle                                   |
| ---------------- | ------------------------------ | ------- | -------------------------------------- |
| `label`          | `string`                       | —       | Le nom du filtre, sur la gâchette      |
| `options`        | `readonly MultiFilterOption[]` | —       | Les valeurs proposées                  |
| `values`         | `readonly string[]`            | —       | Les valeurs cochées                    |
| `onValuesChange` | `(values: string[]) => void`   | —       | Changement                             |
| `disabled`       | `boolean`                      | `false` |                                        |
| `className`      | `string`                       | —       |                                        |

`MultiFilterOption` : `{ value: string; label: string; count?: number }`.

## Exemple

```tsx
import { MultiFilter, matchesFilter } from '@arquos/design-system/web';

const [statuts, setStatuts] = React.useState<string[]>([]);
const lignes = clients.filter((c) => matchesFilter(statuts, c.statut));

<MultiFilter label="Statut" options={STATUTS} values={statuts} onValuesChange={setStatuts} />;
```

## Accessibilité

La gâchette annonce ce qu'elle dit (« Statut · 3 »). Chaque valeur est une vraie
case à cocher, nommée par son libellé ; la liste est un groupe nommé par le
filtre. Échap referme.
