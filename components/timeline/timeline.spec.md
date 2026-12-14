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

Une frise verticale : une pastille par étape, reliées par un trait, **une ligne par étape au
même format** : la nature, ce qui la nomme en bleu, l'état en mot gris à droite. Ce qui attend
quelqu'un s'écrit sous la ligne. Louis a choisi cette forme sur maquette le 14/12/2026 (ticket
1246t8z95mp) : garder l'information, mais un seul format, une seule taille, une seule couleur
d'alerte.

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
| `hereLabel` | `string` | `'cette fiche'` | Ce qu'entend un lecteur d'écran de l'étape qu'on regarde |
| `link` | `React.ElementType` | `'a'` | Comment un nom se rend en lien ; une app à routeur passe le sien |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Vertical dans une colonne étroite ; horizontal, une étape par colonne, dans une zone large (Louis, 14/12/2026 : sur toute la largeur, la frise verticale renvoyait l'état à l'autre bout de l'écran). Une app qui change de largeur rend les deux et en cache une par requête de conteneur |
| `className` | `string` | — | Les marges, qui appartiennent à l'accueil |

`TimelineStep` :

| Champ | Type | Rôle |
| --- | --- | --- |
| `key` | `string` | Unique dans la suite |
| `state` | `'done' \| 'current' \| 'upcoming' \| 'dropped' \| 'end'` | Faite, en cours, à venir, abandonnée, fin d'une suite arrêtée |
| `label` | `string` | La nature : « Devis » |
| `name` | `string` | Ce qui la nomme : son numéro, sinon son nom (« 20551 », « Chantier du harnais »), jamais un type |
| `href` | `string` | Où mène le nom ; sans nom, la nature porte le lien |
| `here` | `boolean` | L'étape qu'on regarde : en gras, sans son nom (l'en-tête le dit) ni lien. Pas de fond : Louis a retiré la bande bleu pâle le 14/12/2026 |
| `status` | `ReactNode` | L'état en UN MOT, à droite : « En préparation ». Du texte, jamais une pastille |
| `detail` | `ReactNode` | Sous la ligne : ce qui attend quelqu'un (« À attribuer », « Au tour du client »), ou qui l'a faite |
| `alert` | `boolean` | Le détail en orange : c'est à nous d'agir, ou c'est en retard. Seul usage de la couleur |
| `items` | `TimelineItem[]` | Ce qui vit DANS l'étape, au même format sous elle, sans pastille : les devis d'une affaire |

`TimelineItem` : `key`, `label` (« Devis »), `name` (« 20592 », un lien si `href`), `href`,
`status` (« Accepté »), `dropped` (un devis refusé : la ligne pâlit), `detail` et `alert`
comme sur une étape. Ce n'est pas une étape de plus, c'est une partie de celle-ci (Louis,
14/12/2026 : « Le devis n'est qu'une partie de l'affaire »).

L'état ne s'efface pas devant l'action : « En préparation » reste à droite, « À attribuer »
s'écrit dessous. Louis : « je préfère quand il y a un petit peu plus d'informations. La
difficulté, c'est de le rendre lisible. »

## Les états

| État | Pastille | Texte |
| --- | --- | --- |
| `done` | pleine, grise | encre |
| `current` | anneau bleu | encre |
| `upcoming` | creuse | pâle |
| `dropped` | creuse | pâle |
| `end` | pleine, grise | encre |

Le trait entre deux pastilles est uniforme. L'étape qu'on regarde se reconnaît à son gras,
pas à sa pastille : la pastille ne dit que l'état.

Plusieurs étapes de même nature (deux dépannages sur une facture) sont simplement plusieurs
lignes : la frise n'a pas de branche. Ce qui fait PARTIE d'une étape (les devis d'une
affaire) n'est pas une étape : il passe en `items`, sous elle.

## Exemples

```tsx
import Link from 'next/link';

<Timeline
  link={Link}
  steps={[
    { key: 'a', state: 'done', label: 'Affaire', name: 'Chantier du harnais', href: '/deals/…', status: 'Gagnée',
      items: [{ key: 'q', label: 'Devis', name: '20592', href: '/deals/…?r=quote', status: 'Accepté' }] },
    { key: 't', state: 'current', label: 'Travaux', here: true, status: 'En préparation', detail: 'À attribuer', alert: true },
    { key: 'f', state: 'upcoming', label: 'Facture' },
  ]}
/>
```

## Accessibilité

- Une liste ordonnée (`ol`), nommée par `label`.
- L'étape en cours porte `aria-current="step"`.
- La pastille ne se lit pas : chaque étape dit son état en texte masqué (« fait »,
  « en cours », « à venir », « abandonné », « fin »), suivi de `hereLabel` sur l'étape
  qu'on regarde, puisque le gras ne se lit pas non plus.
