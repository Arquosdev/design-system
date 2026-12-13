---
name: Banner
status: stable
layer: generique
role: Informer d'une condition qui dure, en haut d'une zone, sans interrompre.
keywords: [bandeau, banner, hors ligne, alerte, information, permanent, statut]
platforms: [web, mobile]
replaces:
  web:
    - src/app/fiche/sections/bandeau-releve.tsx
    - le bandeau de démonstration et celui de lecture seule
  mobile: []
---

# Banner

## Quand l'utiliser

- Une condition qui **dure** et change ce qu'on peut faire : hors ligne, jeu de démonstration, fiche en lecture seule, envoi en attente.
- En haut de la zone concernée — la page, ou seulement l'encart touché.

## Quand NE PAS l'utiliser

- **Pour annoncer un résultat** → `Toast`. « ✓ Enregistré » n'est pas une condition, c'est un événement : il passe. Le ton `success` n'est PAS cela : voir « Choisir le ton ».
- **Pour le refus d'un geste ou d'un envoi, panneau compris** → `Toast` `error` (Louis, 13/12/2026 : « il faut que toutes les alertes passent en bas de l'écran avec ce même format »). Le panneau reste ouvert, le message part en bas. Un bandeau garde ce qui DURE : lecture seule, accès refusé, module fermé, erreur de chargement qui remplace le contenu.
- **Pour une erreur de champ** → le message sous le champ, relié par `aria-describedby`. Un bandeau en haut oblige à chercher lequel des vingt champs est en cause.
- **Quand la zone est vide** → `EmptyState`. Un bandeau au-dessus du néant explique un contenu qui n'est pas là.
- **En rafale.** Deux bandeaux empilés, personne n'en lit aucun. S'il y en a deux, c'est qu'un seul dit vraiment quelque chose.

> **Ce composant ne détecte rien.** Savoir qu'on est hors ligne, qu'une file
> d'envoi traîne depuis plus d'une seconde et demie, ou qu'un jeton a expiré
> appartient à l'app — c'est elle qui a le contexte réseau, les délais et les
> règles. Le mobile a un `OfflineBanner` entier, câblé à son routeur et à son
> contexte de synchronisation : **c'est sa coque qui est remontée ici, pas sa
> plomberie**, et c'est délibéré.


## Le dessin, et quand il sert (Louis, 12/11/2026)

Le dessin des pastilles : fond pâle de la teinte, filet de 1 px de la même teinte un peu plus
soutenue, arrondi 8, texte 13 px de la teinte, icône 14 px. **Un bandeau ne sert qu'à ce qui
est indispensable et ne se lit nulle part ailleurs** : un refus, une erreur, un avertissement
réglementaire, un état bloquant. Jamais pour décrire, résumer ou expliquer ce qu'on voit :
une information utile devient une donnée (pastille, colonne, état vide).
## Props

| Prop | Type | Défaut | Rôle |
| --- | --- | --- | --- |
| `tone` | `'info' \| 'success' \| 'warning' \| 'danger'` | `'info'` | Le registre |
| `icon` | `IconRole` | — | Un rôle du vocabulaire, facultatif |
| `action` | `ReactNode` | — | Ce qu'on peut faire — un lien, un bouton |
| `children` | `ReactNode` | — | Le message |

**Choisir le ton** : `info` pour une condition neutre qu'il faut connaître
(démonstration, lecture seule), `success` pour un état RÉUSSI qui dure sur la
page, `warning` pour ce qui dégrade sans bloquer (hors ligne, envoi en
attente), `danger` pour ce qui empêche.

**`success` est une condition, pas un événement.** Il dit ce qui EST vrai tant
qu'on regarde la page — « Votre devis est enregistré » au bout du formulaire
public d'un fournisseur, qui n'a ni compte ni seconde page où vérifier. Un
« Enregistré » qui passe reste un `Toast`. Ajouté le 10/10/2026 : l'app le
contournait en `info` avec l'icône `compliant`, ce qui disait le succès par
l'icône seule.

## Exemples

```tsx
import { Banner } from '@arquos/design-system/web';

<Banner tone="warning" icon="offline">
  Hors row — les modifications partiront à la reconnexion.
</Banner>

<Banner icon="info" action={<a href="?equipment=…">Ouvrir un appareil</a>}>
  Jeu de démonstration — aucune donnée réelle.
</Banner>
```

## États

Aucun état propre. Il est monté ou il ne l'est pas — et c'est l'app qui décide,
pas lui.

## Accessibilité

- `role="status"` : annoncé poliment, sans couper ce que le lecteur d'écran est en train de dire.
- Le ton passe par la couleur **et par les mots**.

## Mobile

Identique : quatre tons, une icône facultative, une action. Le bandeau annonce
son changement en `accessibilityLiveRegion="polite"`, le pendant de
`role="status"`.
