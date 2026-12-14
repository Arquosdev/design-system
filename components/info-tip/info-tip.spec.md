---
name: InfoTip
status: beta
layer: generique
role: Expliquer un champ ou un titre dans une bulle sombre, ouverte depuis une petite icône à droite de son libellé.
keywords: [aide, infobulle, info-bulle, bulle, tooltip, explication, libelle, info]
platforms: [web, mobile]
replaces:
  web: []
  mobile: []
---

# InfoTip

L'aide d'un champ, d'un titre de rubrique ou d'un titre de panneau. Une icône d'info
grise de 14 px, juste à droite du libellé ; la bulle sombre (`text` en fond,
`textOnDark` en encre, arrondi 8, 12 px) s'ouvre :

- au **survol** de l'icône ;
- au **focus clavier** (Tab) ;
- au **clic**, ou au **toucher** sur un écran tactile, qui n'a pas de survol.

Échap, un clic ailleurs ou la sortie du survol la referment.

## La règle (Louis, 13/12/2026, ticket 1246t8z94wh)

« La règle normalement c'est une petite bulle d'info à côté du label, à droite du label,
avec, si tu passes la souris dessus, en survol, ça affiche une bulle en couleur foncée
[…] faire ça partout. »

**Une explication ne se pose jamais en phrase grise sous un champ ni en tête d'un
panneau.** Elle va dans la bulle du libellé qu'elle explique. Sous le champ ne restent
que ce qui CHANGE avec la saisie et qu'on doit voir sans le chercher : le refus
(« Ce champ est obligatoire »), un avertissement d'état (« Préavis plus court que celui
du contrat »).

## Quand l'utiliser

- Dire comment un champ est rempli ou utilisé : `FieldRow info="…"` (lecture et saisie).
- Expliquer un titre de rubrique ou de panneau quand le titre seul ne suffit pas.

## Quand NE PAS l'utiliser

- **Un refus, une erreur** → `FieldRow error`, sous le champ, en rouge.
- **Un état qui vient de changer** (« Préavis trop court ») → `FieldRow hint`, sous le champ.
- **Une information indispensable** (réglementaire, bloquante) → `Banner` : une bulle se cherche, un bandeau s'impose.
- **Le nom d'un bouton d'icône** → `IconButton label`, qui porte déjà son infobulle.
- **Une phrase qui décrit ce qu'on voit** → se retire, elle n'a pas sa place en bulle non plus.

## Props (web)

| Prop | Type | Rôle |
| --- | --- | --- |
| `children` | `ReactNode` | Le texte de l'aide, une ou deux phrases |
| `label` | `ReactNode` | Ce que l'aide explique ; nomme le bouton « Aide : Technicien » |
| `describedById` | `string` | L'`id` du texte masqué, que le contrôle expliqué peut citer dans `aria-describedby` |

`FieldRow` la pose lui-même avec `info` : la passer à `FieldRow mode="input"` avec
`hintId` cite le texte de l'aide depuis le champ.

## Mobile

`InfoTipButton` (l'icône, à droite du libellé) et `InfoTipBubble` (la bulle, posée SOUS
la ligne, dans le flux) reliés par `useInfoTip` ; `InfoTip` les assemble pour un titre.
Elle s'ouvre au toucher et se referme au second toucher. Dans le flux plutôt qu'en
surimpression : une bulle absolue serait rognée par la vue qui défile.

## Accessibilité

- Le bouton s'appelle « Aide : <libellé> » et cite le texte en `aria-describedby`, toujours
  présent dans un nœud masqué : annoncé bulle ouverte ou non. La copie de Radix est masquée
  pour ne pas le lire deux fois.
- En natif, le texte est l'`accessibilityHint` du bouton, `expanded` dit l'état.
- La bulle est hors de l'élément `<label>` : cliquer l'icône ne met pas le curseur dans le champ.
