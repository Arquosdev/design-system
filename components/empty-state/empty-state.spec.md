---
name: EmptyState
status: stable
layer: generique
role: Dire pourquoi une zone est vide, et ce qu'on peut y faire.
keywords: [vide, empty, aucun, erreur, hors ligne, reessayer, rien]
platforms: [web, mobile]
replaces:
  web: [src/app/fiche/sections/documents.tsx — messages de liste vide écrits sur place]
  mobile: [components/EmptyState.tsx]
---

# EmptyState

## Quand l'utiliser

- Une liste qui n'a rien à montrer : aucun document, aucun écart, aucun relevé.
- Un chargement qui a échoué — via `EmptyStateError`, qui lit l'erreur et
  choisit ses mots.
- Un filtre qui ne ramène rien : dire que le filtre est en cause, pas la donnée.

## Quand NE PAS l'utiliser

- **Pendant le chargement** → `Skeleton`. Afficher « Aucun document » avant que
  la réponse arrive est un mensonge d'une demi-seconde, et c'est celui qu'on
  remarque.
- **Pour un champ vide dans une fiche** → `FieldRow` dit déjà « Non renseigné ».
  Un bloc centré au milieu d'un formulaire casse la lecture.
- **Sans conseil.** « Aucun résultat » seul laisse devant un mur. Ce qui aide,
  c'est ce qu'on peut faire ensuite — élargir le filtre, ajouter, réessayer.
  Sur le web, le type refuse un état vide sans `hint` (voir « Un conseil sur
  chaque état vide »).
- **Avec un bouton qui ne marchera pas.** Hors ligne, un « Réessayer » qui
  échouera aussitôt use la patience ; c'est exactement ce que `EmptyStateError`
  évite en distinguant les deux cas.

## Props

| Prop | Type | Rôle |
| --- | --- | --- |
| `icon` | `IconRole` | Un rôle du vocabulaire, pas un dessin. Web : aussi un `DrawnIcon size="sm"`, quand l'utilisateur a choisi l'icône de l'objet |
| `title` | `string` | Ce qui se passe, en trois mots |
| `hint` | `string` | Ce qui apparaîtra ici, ou comment en ajouter. **Obligatoire** sur le web (voir plus bas) |
| `density` | `'page' \| 'section'` | Un écran entier (défaut), ou une rubrique et un bloc de fiche, serré et aligné à gauche (web) |
| `actionLabel` + `onAction` | `string` + `() => void` | Les deux ou aucun |
| `actionReason` | `string` | Web : pourquoi cette personne ne peut pas faire le geste ; le bouton est grisé, le clic la dit |
| `actions` | `ReactNode` | Web : plusieurs gestes (créer, rattacher), des `Button variant="outline" size="sm"`, à la place de `actionLabel` |

`EmptyStateError` prend `error` et `onRetry`, et se débrouille du reste. Le même nom sur le web et le mobile ; l'ancien nom web, `onReessayer`, reste accepté le temps que les apps suivent.

## Exemples

```tsx
import { EmptyState, EmptyStateError } from '@arquos/design-system/web';

<EmptyState
  icon="document"
  title="Aucun document"
  hint="Les pièces jointes au relevé apparaîtront ici."
/>

// l'error choisit ses propres mots
<EmptyStateError error={error} onRetry={recharger} />
```

## Logique partagée

`empty-state.logic.ts` porte la **décision** et les **mots** :
`failureKind()` répond à « réessayer maintenant a-t-il une chance de
marcher ? », et `FAILURES` donne l'icône, le titre et le conseil de chaque cas.

Distinguer hors-ligne du reste n'est pas un raffinement : dans une gaine sans
réseau, un message générique enverrait le technicien appuyer en boucle. Le
mobile portait déjà cette décision, enfouie dans son composant ; le web l'avait
réécrite avec d'autres mots.

## Anatomie

- Icône en `iconSize.xl`, graisse pleine, dans un carré de 60 px `bgMuted`, arrondi `radius.md` — l'icône nue au milieu du vide se lit comme un défaut d'affichage

## États

Aucun état propre. C'est lui qui **est** un état.

## Accessibilité

- Le titre est un paragraphe, pas un titre de niveau : il ne doit pas s'insérer
  dans le plan du document, où il ferait un chapitre fantôme.
- Si l'état vide remplace une zone qui chargeait, retirer `aria-busy` de cette
  zone en même temps — sinon un lecteur d'écran continue d'annoncer une attente.

## Mobile

Identique, jusqu'au wording partagé par `empty-state.logic.ts`.
`natureDeLEchec` ne trouve pas `navigator.onLine` en React Native et retombe
sur le message de l'erreur, ce que faisait déjà `lib/errors.ts` de myArquos.

## Anatomie

- Icône : `xl` (28), **poids `discret`**, `colors.textSubtle`, nue — pas de
  cadre, pas d'aplat
- Titre : `subhead` semibold, `colors.text`
- Conseil : `small`, `colors.textMuted`, borné à deux lignes courtes
- Action : `Button` par défaut, à `spacing.base` en dessous

**Le carré gris de 60 px a été retiré le 22/09/2026.** Il encadrait une icône
qui n'a rien à encadrer, et ajoutait une surface là où l'écran est déjà vide.
Louis, en le voyant sur myArquos : « je le trouve moche. » Les états vides des
produits de référence n'en ont plus — Figma n'affiche aucune icône, Family en
garde une, grande et en trait, sans cadre.

Et le conseil est passé de `body` à `small` : à 16 sur un titre de 18, il
concurrençait ce qu'il précise.

## Un seul état vide, deux densités

Une rubrique vide prend `density="section"`, jamais une ligne grise « Aucun… »
en texte nu (A1-13 : trois styles dans une même fiche client). L'action d'un
état vide est en contour : le bleu vif de la page est dans son en-tête.

## Un conseil sur chaque état vide

**`hint` est obligatoire dans le type web depuis le 14/11/2026** (Louis :
« j'aimerais un petit texte sur chaque état vide, comme Note »). « Aucune
note » portait sa phrase, « Aucune modification » n'en avait pas : la même
fiche disait les choses de deux façons. Le type le tient, si bien qu'aucun état
vide ne peut plus l'oublier.

Le conseil est une ligne courte, propre à l'objet : ce qui apparaîtra ici
(« Les modifications et les interventions s'afficheront ici. ») ou comment en
ajouter. Jamais une phrase générique recopiée partout, et même quand un élément
voisin dit déjà le reste, une phrase courte et juste.
