---
name: Face
status: beta
layer: generique
role: Le visage de l'assistant, un rond bleu et deux yeux, animé partout sauf dans une barre de navigation.
keywords: [assistant, ia, visage, yeux, avatar, marque, animation]
platforms: [web, mobile]
replaces:
  web: []
  mobile: []
---

# Face

## Quand l'utiliser

- Pour un bouton rond dont il est tout le dessin (le bouton de l'assistant), à la taille du bouton.
- Le plus souvent, prendre une pièce qui le porte déjà : `Icon role="aiAssist"` dans une ligne ou un
  menu, `AiMark` là où l'assistant parle, `ThinkingDots` pour une attente de l'assistant.

## Quand NE PAS l'utiliser

- **Pour un agent** → `Icon role="aiAgent"`, le petit robot.
- **Pour autre chose que l'assistant** : jamais une autre icône pour lui, jamais lui pour autre chose.
- Ni bouche, ni pupille, ni autre couleur.

## Props

| Prop       | Type      | Défaut  | Rôle                                                              |
| ---------- | --------- | ------- | ----------------------------------------------------------------- |
| `size`     | `number`  | `24`    | Son côté, en pixels                                               |
| `thinking` | `boolean` | `false` | Il cherche des yeux : l'assistant travaille                       |
| `still`    | `boolean` | `false` | Immobile et dans la couleur des icônes voisines, dans une barre de navigation |
| `inverse`  | `boolean` | `false` | Mobile seulement : rond blanc et yeux bleus, sur un fond bleu     |
| `label`    | `string`  | —       | Annoncé au lecteur d'écran ; vide, décoratif                      |

Sur le web, il suit la souris et ce qu'on écrit ; sur les deux, il cligne. Quand le système demande
moins de mouvement, il est immobile.

## Exemples

```tsx
<Face size={44} />
<Icon role="aiAssist" still />
```
