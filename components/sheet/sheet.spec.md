---
name: Sheet
status: beta
layer: generique
role: Un panneau qui entre par le bord pour une tâche annexe, sans quitter l'écran.
keywords: [tiroir, panneau, drawer, sheet, lateral, completer, formulaire]
platforms: [web]
replaces:
  web: [public/fiche/index.html — panneau « Compléter »]
  mobile:
    - components/PhotoActionSheet.tsx
    - components/ResumeSurveySheet.tsx
    - components/ProductIdentificationSheet.tsx
---

# Sheet

Repris de shadcn/ui (`npx shadcn@latest add sheet`), habillé aux tokens Arquos.
Les noms exportés et la composition sont ceux de shadcn ; la primitive est
Radix `Dialog`.

Deux écarts : les icônes sont en SVG posé, comme partout ici plutôt que via
`lucide-react` ; et l'animation vient de nos tokens — celle de shadcn s'appuie
sur `tw-animate-css`, une dépendance de plus pour quatre keyframes.

## Quand l'utiliser

- **Une tâche annexe qui a besoin de place** : remplir les dix champs vides d'une rubrique sans perdre de vue celle qu'on quitte.
- Quand **le contexte derrière compte** : le panneau laisse voir l'écran, une page entière le remplacerait.

## Quand NE PAS l'utiliser

- **Pour une décision courte** (confirmer, choisir parmi trois) → une boîte de dialogue centrée. Un panneau de 460 px pour une phrase est disproportionné.
- **Pour une information passagère** → `Toast`.
- **Pour regarder une image** → `PhotoViewer`.
- **Pour du contenu principal** : ce qu'on consulte souvent mérite une rubrique, pas un tiroir qu'il faut rouvrir à chaque fois.

## L'en-tête : la hauteur du bandeau de tête

`SheetHeader` fait au moins `--arq-bandeau-tete` (60 px, bordure comprise), titre et croix
centrés : son filet tombe au pixel de celui de l'en-tête d'une liste et du nom de l'agence
(Louis, 14/11/2026 : « l'en-tête des blocs de droite doit avoir la même hauteur que l'en-tête
des pages »). Il tombait à 61. Une description le fait grandir.

## Un panneau par-dessus un autre : l'intercalaire

Un `Sheet` rendu DANS un `SheetContent` (créer un équipement depuis « Nouvelle demande ») s'ouvre
par-dessus : celui du dessous recule de `2xl` (32 px) vers la gauche, son bord dépasse comme un
intercalaire, et le voile du second l'assombrit (Louis, 15/12/2026, ticket 1246t8z9dy1 : « un
effet de survol à 2 étages », « un peu plus discret » que les 168 px de la maquette). Rien à
déclarer : le panneau du dessous le sait par le contexte React, portail traversé, et porte
`data-covered="true"` tant qu'un autre est ouvert sur lui. Il recule d'un cran par étage posé
dessus (un immeuble créé depuis l'équipement d'une demande : la demande recule de 64 px,
l'équipement de 32), si bien que chaque bord se lit. Échap et la croix ne ferment que celui du
dessus ; celui du dessous revient alors en place.

## Props

Composition shadcn : `Sheet` (racine, `open` / `onOpenChange`), `SheetContent`,
`SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetBody`, `SheetFooter`,
`SheetClose`, `SheetCloseButton`.

| Prop     | Type                      | Défaut       | Rôle                          |
| -------- | ------------------------- | ------------ | ----------------------------- |
| `side`   | `'right'`                 | `'right'`    | Le bord d'où le panneau entre |
| `size` | `'standard' \| 'large'`   | `'standard'` | 460 px, ou 860 pour un panneau qui montre aussi ce qui explique la saisie |

**Quelle taille.** `standard` pour une tâche annexe — quelques champs, une
décision. `large` quand le panneau doit porter le formulaire ET ce qui
l'explique : une planche cotée, un tableau à colonnes. En dessous de 860 px un
dessin coté devient une vignette et ses repères ne se lisent plus.

Deux valeurs et pas un nombre libre : une largeur décidée au cas par cas
redevient une valeur de design en dur dans l'app. C'est ce qui était arrivé à la
fiche équipement, avec un `w-[860px]` posé à la main sur `SheetContent`.

## Le pied : où va chaque bouton

Louis, 02/12/2026 (1246t8z7g5t). Une seule règle, que `SheetFooter` porte pour l'essentiel :

1. **Les boutons se rangent à droite, groupés** : « Annuler », puis le bouton bleu, toujours le dernier, tout à droite.
2. **Un geste à part va seul, tout à gauche** : Supprimer, Retirer, Remettre par défaut, Éprouver la connexion. L'appelant lui pose `mr-auto` ; c'est la seule disposition qu'il écrit. Un texte d'état (« 2 sur 4 remplis ») prend la même place.
3. **Rien au milieu.** Au plus un geste à gauche, deux boutons à droite.
4. **Un bouton seul** (Fermer, Terminé) va à droite, en `outline`. Il n'est bleu que s'il fait avancer le travail.
5. **Les couleurs** : un seul bouton `default` ; une suppression qu'on confirme est `destructive` à sa place ; tout le reste en `outline`, jamais `ghost` ni `secondary`.
6. **Le mot** : « Annuler » quand on peut perdre une saisie, « Fermer » quand il n'y a rien à perdre.

Jusqu'au 02/12/2026 le pied écartait ses boutons aux deux bords : « Annuler » partait loin de l'action, et le troisième bouton se mettait au centre.

`SheetBody` est le seul à défiler : l'en-tête et le pied restent en place, pour
que le bouton « Enregistrer » ne parte pas hors de l'écran sur une longue liste.

**Deux lignes de champ se suivent à 12 px, dans tous les panneaux** (Louis, 15/12/2026, ticket
1246t8z9by2 : « quand c'est resserré, c'est pas forcément très lisible »). `SheetBody` écarte de
`md` (`row-gap`) toute boîte qui empile des `FieldRow mode="input"` (deux qui se suivent), le
corps lui-même ou une section de l'écran : 12 px d'une ligne à l'autre, 20 px d'une case à la
suivante avec le retrait `xs` de la ligne. Louis a choisi cet écart sur trois essais côte à côte,
celui du barème (24 px d'une case à l'autre) lui paraissant « un peu trop ». Un écart posé par l'écran sur cette boîte ne l'emporte pas :
« Nouvel équipement » collait ses lignes, le formulaire déclaré les serrait à 4 px. Une boîte
qui ne porte qu'un champ entre d'autres blocs garde son écart : celui d'un champ à un groupe
(« Nouveau rôle ») reste à l'écran.

## Exemples

```tsx
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
  SheetBody, SheetFooter, SheetCloseButton, Button,
} from '@arquos/design-system/web';

<Sheet open={ouvert} onOpenChange={setOuvert}>
  <SheetContent>
    <SheetHeader>
      <div className="flex items-start justify-between gap-md">
        <SheetTitle>Compléter — Machine</SheetTitle>
        <SheetCloseButton />
      </div>
      <SheetDescription>4 à fill sur cette section uniquement.</SheetDescription>
    </SheetHeader>
    <SheetBody>{/* les champs */}</SheetBody>
    <SheetFooter>
      <span className="mr-auto text-small text-text-muted">2 sur 4 remplis</span>
      <Button variant="outline">Annuler</Button>
      <Button onClick={enregistrer}>Enregistrer</Button>
    </SheetFooter>
  </SheetContent>
</Sheet>;
```

## États

- **Fermeture** : Échap, clic sur le voile, ou la croix. L'animation de sortie
  joue avant le démontage — Radix l'attend, c'est pourquoi les keyframes sont de
  vraies animations et non des transitions.
- **Écran étroit** : le panneau garde 16 px de marge (`max-w-[calc(100vw-32px)]`)
  pour qu'on voie qu'il y a quelque chose derrière. Mesuré en `large` sur un
  poste en 1280 : le panneau tient ses 860 px et laisse 420 px de page lisible.

## Accessibilité

- Radix pose le rôle `dialog`, le piège à focus, Échap, et masque le reste de la page aux lecteurs d'écran.
- `SheetTitle` est **obligatoire** : sans lui, Radix avertit en console et le panneau s'annonce sans nom.
- Le focus revient d'où il venait à la fermeture — un `SheetTrigger` le garantit ; sans trigger, c'est à l'appelant de le rendre.
