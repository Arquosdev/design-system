---
name: Timeline
status: beta
layer: generique
role: Montrer une suite d'étapes dans l'ordre, ce qui est fait, où l'on en est et ce qui reste.
keywords: [frise, parcours, étapes, chronologie, suivi, avancement, chaîne, timeline, stepper]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# Timeline

Une frise verticale : une pastille par étape, reliées par un trait. Le modèle est le
suivi de commande d'IKEA. **Seule l'étape en cours se détaille** : une étape faite
tient sur une ligne grise, une étape à venir n'est qu'un mot en creux.

## Quand l'utiliser

- Le **parcours** d'une fiche : la chaîne des objets qui s'enchaînent (demande,
  dépannage, devis, travaux, facture), la fiche qu'on regarde, et à qui c'est le tour.
- Toute suite ordonnée où une seule étape attend quelque chose : un suivi de commande,
  une démarche en plusieurs temps.

## Quand NE PAS l'utiliser

- **Pour un journal** (qui a fait quoi, quand, sans étape « en cours ») → une liste
  datée, comme le carnet d'entretien ou l'Historique d'une fiche. Une frise promet une
  suite ; un journal n'en a pas.
- **Pour les étapes d'un formulaire** (« Fichier › Correspondance › Import ») : c'est
  l'écran qui avance, pas un objet ; des étapes numérotées le disent mieux.
- **Pour un chemin de navigation** → `Trail`.
- **Pour détailler chaque étape** (un titre, une date, un auteur sur toutes) : ce n'est
  plus une frise mais une liste de cartes. Louis a écarté cette forme le 03/12/2026.

## Props

| Prop | Type | Défaut | Rôle |
| --- | --- | --- | --- |
| `steps` | `TimelineStep[]` | — | Les étapes, dans l'ordre |
| `label` | `string` | `'Parcours'` | Ce que la suite dit à un lecteur d'écran |
| `hereLabel` | `string` | `'cette fiche'` | Ce qui suit le nom de l'étape qu'on regarde |
| `link` | `React.ElementType` | `'a'` | Comment un nom se rend en lien ; une app à routeur passe le sien |
| `className` | `string` | — | Les marges, qui appartiennent à l'accueil |

`TimelineStep` :

| Champ | Type | Rôle |
| --- | --- | --- |
| `key` | `string` | Unique dans la suite |
| `state` | `'done' \| 'current' \| 'upcoming' \| 'dropped' \| 'end'` | Faite, en cours, à venir, abandonnée, fin d'une suite arrêtée |
| `label` | `string` | La nature : « Devis » |
| `name` | `string` | Ce qui la nomme : « n° 20551 » |
| `href` | `string` | Où mène le nom ; sans nom, la nature porte le lien |
| `here` | `boolean` | L'étape qu'on regarde : pas de lien, suivie de `hereLabel` |
| `note` | `string` | Ce qui suit une étape abandonnée : « refusé » |
| `status` | `ReactNode` | Le statut de l'étape en cours (`StatusBadge`) |
| `detail` | `ReactNode` | Le détail de l'étape en cours : « Au tour de … » |
| `alert` | `boolean` | Le détail appelle l'attention |
| `items` | `TimelineItem[]` | Ce qui vit DANS l'étape, une petite ligne chacun sous elle : les devis d'une affaire |

`TimelineItem` : `key`, `label` (« Devis »), `name` (« n° 20592 », un lien si `href`),
`href`, `note` (« accepté »). Une ligne grise sans pastille, rendue quel que soit l'état de
l'étape : ce n'est pas une étape de plus, c'est une partie de celle-ci (Louis, 14/12/2026 :
« Le devis n'est qu'une partie de l'affaire »).

`status`, `detail` et `alert` ne s'affichent que sur l'étape `current` : c'est la règle
du composant, pas un oubli.

## Les états

| État | Pastille | Texte | Trait vers elle |
| --- | --- | --- | --- |
| `done` | pleine, verte | une ligne grise : nature · nom | plein |
| `current` | bleue, plus grosse, auréolée | nature en gras, nom et statut, détail | plein |
| `upcoming` | en creux | la nature seule, plus pâle | pointillé |
| `dropped` | en creux, grise | une ligne grise : nature · nom · note | plein |
| `end` | pleine, grise | une ligne grise | plein |

Plusieurs étapes de même nature (deux dépannages sur une facture) sont simplement plusieurs
lignes : la frise n'a pas de branche. Ce qui fait PARTIE d'une étape (les devis d'une
affaire) n'est pas une étape : il passe en `items`, sous elle.

## Exemples

```tsx
import Link from 'next/link';

<Timeline
  link={Link}
  steps={[
    { key: 'd', state: 'done', label: 'Dépannage', name: 'Vandalisme', here: true },
    { key: 'q', state: 'done', label: 'Devis', name: 'n° 20551', href: '/quotes/…' },
    { key: 'f', state: 'current', label: 'Facture', status: <StatusBadge object="invoice" status="draft" />,
      detail: 'Personne de désigné', alert: true },
  ]}
/>
```

## Accessibilité

- Une liste ordonnée (`ol`), nommée par `label`.
- L'étape en cours porte `aria-current="step"`.
- La pastille ne se lit pas : chaque étape dit son état en texte masqué (« fait »,
  « en cours », « à venir », « abandonné », « fin »).
