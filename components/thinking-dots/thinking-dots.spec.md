---
name: ThinkingDots
status: beta
layer: generique
role: Dire que l'assistant réfléchit, par son visage qui cherche des yeux.
keywords: [assistant, ia, attente, réflexion, chargement, chat, visage, animation]
platforms: [web, mobile]
replaces:
  web: []
  mobile: []
---

# ThinkingDots

## Quand l'utiliser

- Pendant que l'assistant d'Arquos prépare sa réponse, à la place de sa
  réponse, dans le fil de la conversation.
- Partout où une attente est celle de l'IA : le dessin est celui du rôle
  d'icône `aiAssist`, et il dit donc « c'est l'assistant qui travaille ».

## Quand NE PAS l'utiliser

- **Pour une attente qui n'est pas celle de l'IA** (un envoi, une liste qui se
  charge) → `Skeleton` pour un contenu qui arrive, un indicateur d'activité pour
  un geste. Un visage partout ferait croire que l'IA est partout.
- **Quand l'assistant ne travaille pas** → `Icon role="aiAssist"` ou `AiMark`.

## Props

| Prop    | Type                       | Défaut               | Rôle                                         |
| ------- | -------------------------- | -------------------- | -------------------------------------------- |
| `size`  | `keyof iconSize`           | `'md'`               | La taille, sur l'échelle des icônes          |
| `label` | `string`                   | —                    | Annoncé au lecteur d'écran ; vide, décoratif |

Quand le système demande moins de mouvement, il reste immobile, sur les
deux plateformes. Le composant garde son nom d'avant, quand c'étaient des points.

## Exemples

```tsx
// web
<div className="flex items-center gap-sm">
  <ThinkingDots size="lg" />
  <span className="text-small text-text-muted">Je réfléchis…</span>
</div>
```

```tsx
// mobile
<ThinkingDots size="lg" label="Une réponse arrive" />
```
