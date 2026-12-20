---
name: Select
status: beta
layer: generique
role: Choisir une valeur dans une liste fermée, sans quitter la ligne où on est.
keywords: [select, menu, liste, choix, deroulant, dropdown, action]
platforms: [web]
replaces:
  web: [public/fiche/index.html — les menus natifs des écarts et des champs à choix]
  mobile:
    - components/CategoryPickerModal.tsx
    - components/BrandModelPicker.tsx
---

# Select

Repris de shadcn/ui (`npx shadcn@latest add select`), habillé aux tokens Arquos.
Les noms exportés et la composition sont ceux de shadcn ; la primitive est Radix
`Select`.

## Quand l'utiliser

- Une **liste fermée de sept à douze valeurs** : l'action d'un écart, l'état
  d'un composant, une décision de remplacement. Le plafond est `SEARCH_THRESHOLD`
  (`combobox.logic.ts`), le même chiffre que `FieldRow` applique.
- Quand la valeur retenue doit rester lisible sans ouvrir le menu.

## Quand NE PAS l'utiliser

- **Au-delà de `SEARCH_THRESHOLD` (12) choix** → `Combobox`. Un menu qu'on fait
  défiler n'est plus un choix, c'est une recherche mal outillée.
- **De deux à six choix qu'on peut montrer tous** (un formulaire) → `RadioGroup`.
  Le menu reste pour une barre d'outils ou une ligne où la place manque.
- **Pour deux valeurs qui s'opposent** (oui/non, actif/inactif) → un bouton
  bascule ou une case. Ouvrir un menu pour dire « oui » est un geste de trop.
- **Pour déclencher une action** → un bouton ou un menu d'actions. Ce composant
  choisit une valeur ; il ne fait rien d'autre.

## Trois écarts avec shadcn, tous assumés

**La gâchette s'ajuste à son contenu.** Celle de shadcn prend toute la largeur.`className="w-full"` rend la pleine largeur à qui
la veut.

**L'entrée retenue se teinte au lieu de porter une coche.** shadcn met un `Check`
à droite ; notre vocabulaire d'icônes n'a pas de coche nue — il a `compliant`, qui
veut dire « conforme » et non « celui-ci ». Le fond bleuté et le demi-gras sont
ce que `NavList` emploie déjà pour dire « vous êtes ici ». Le jour où une coche
nue entrera au vocabulaire, elle pourra reprendre sa place.

**Le caret vient de `Icon`** (`role="expand"`), et pivote à l'ouverture : c'est
lui qui dit que ce champ en cache d'autres.

## Deux tailles

`SelectTrigger size="md"` (défaut, 28 px en 12 px depuis le 14/11/2026, la taille d'`Input` et du bouton par défaut) dans un formulaire. `size="sm"` (28 px, 12 px
graisse 500, rembourrage 10, contour d'ombre d'un bouton secondaire) sur une barre
d'outils ou dans l'en-tête d'une page — la période du Tableau de bord, le jour d'« À
faire » — pour s'aligner sur les boutons voisins (« Commandes de l'en-tête », 12/11/2026).

## La valeur se lit dès le premier rendu

Radix écrit le libellé retenu dans `SelectValue` depuis une copie du menu montée après
le premier rendu : la gâchette était vide au serveur, et les écrans recopiaient le
libellé en enfant de `SelectValue`. `Select` relève désormais les libellés de ses
`SelectItem` et la valeur courante : `<SelectValue />` sans enfant affiche le bon
libellé tout de suite. Un enfant explicite garde la main ; une entrée rendue par un
composant intermédiaire n'est pas vue, et Radix reprend comme avant (12/11/2026).

## Exemples

```tsx
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@arquos/design-system/web';

<Select value={value} onValueChange={setValue}>
  <SelectTrigger aria-label="Action à mener">
    <SelectValue placeholder="Aucune action" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="">Aucune action</SelectItem>
    <SelectItem value="r_glages_technicien">Réglages technicien</SelectItem>
    <SelectItem value="r_parations">Réparations</SelectItem>
    <SelectItem value="travaux">Travaux</SelectItem>
  </SelectContent>
</Select>
```

## Anatomie

- Gâchette : hauteur 28 px, texte de 12 px, largeur au contenu, arrondi `radius.control`, contour `colors.border`, ombre `shadow.card`, retrait `spacing.md` de chaque côté — le `px-3` de shadcn ; à quatre pixels le mot touchait son contour et le champ se lisait comme une étiquette serrée. Texte `typography.small` en `fontWeight.medium`
- Menu : arrondi `radius.md`, contour `colors.borderSoft`, ombre `shadow.pop`, jamais plus étroit que sa gâchette

## États

- **Ouvert** : le caret pivote, le menu se pose sous la gâchette — au-dessus si
  la place manque, Radix s'en charge.
- **Désactivé** : opacité réduite, plus de pointeur. Une entrée peut l'être seule.
- **Sans valeur** : `SelectValue` affiche son `placeholder`. Un menu vide sans
  texte se lit comme un champ cassé.

## Accessibilité

Radix pose les rôles, le parcours au clavier (flèches, début/fin, saisie au vol)
et la fermeture à Échap. La gâchette doit porter un `aria-label` quand aucun
libellé visible ne la nomme — dans une rangée à trois colonnes, l'intitulé
au-dessus ne lui est pas rattaché.
