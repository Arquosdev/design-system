---
name: AiMark
status: beta
layer: generique
role: Dire « c'est l'assistant » : son visage, qui cherche des yeux quand il travaille.
keywords: [assistant, ia, marque, avatar, chat, visage]
platforms: [web, mobile]
replaces:
  web: []
  mobile: []
---

# AiMark

## Quand l'utiliser

- Là où **l'assistant parle ou se présente** : l'en-tête de son panneau, son
  accueil, le début de chacune de ses réponses.
- Avec `thinking`, **à la place où sa réponse va s'écrire**, tant qu'il
  travaille : il cherche des yeux au lieu d'un indicateur posé à côté.

## Quand NE PAS l'utiliser

- **Pour un bouton qui ouvre l'assistant** → l'icône `aiAssist` à côté
  d'un texte, ou `Face` quand le visage est tout le bouton.
- **Pour une attente hors de l'assistant** → `ThinkingDots` seul, ou
  `Skeleton`. Le visage dit « l'IA », partout où il paraît.
- **Plusieurs fois sur une même ligne** : une marque par prise de parole.

## Props

| Prop       | Type                   | Défaut  | Rôle                                                  |
| ---------- | ---------------------- | ------- | ----------------------------------------------------- |
| `size`     | `'sm' \| 'md' \| 'lg'` | `'md'`  | 20, 28 ou 40 : ligne de texte, réponse, accueil       |
| `thinking` | `boolean`              | `false` | Il cherche des yeux (immobile si moins de mouvement)      |

La marque est **décorative** (`aria-hidden`) : un texte voisin dit toujours
qui parle ou ce qui se passe.

## Exemples

```tsx
// web : le début d'une réponse
<div className="flex gap-sm">
  <AiMark />
  <Markdown>{texte}</Markdown>
</div>

// pendant que l'assistant travaille
<AiMark thinking />
```
