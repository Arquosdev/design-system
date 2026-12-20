---
name: Drawer
status: beta
layer: generique
role: Ouvrir un panneau latéral pour régler ce qu'on regarde, sans quitter l'écran.
keywords: [tiroir, panneau, filtres, colonnes, réglages, latéral, drawer]
platforms: [web]
replaces:
  web: []
  mobile: []

---

# Drawer

## Quand l'utiliser

Pour régler ce qu'un écran montre : les filtres d'une liste, les colonnes d'un
tableau, les options d'un export. Le réglage est long, il ne tient pas dans une
barre d'outils, et on veut garder l'écran sous les yeux pendant qu'on le change.

## Quand NE PAS l'utiliser

- **Pour créer ou modifier un enregistrement** : c'est un formulaire, il mérite
  sa page ou son `Sheet`. Un tiroir dit « je règle l'affichage », pas « j'écris
  dans la base ».
- **Pour une confirmation** : deux lignes et deux boutons n'ont pas besoin de
  460 px de large.
- **Pour un contenu qu'on lit** : un tiroir se referme, ce qu'on lit reste.

## Anatomie

- Pas de voile : la liste qu'on règle reste visible derrière
- Panneau : `w-panel` (460 px), borné à son conteneur, toute la hauteur, `colors.bg`, filet
  `borderSoft` à gauche et ombre `shadow-card`, au rang `panneau` de l'empilement
- En-tête : hauteur du bandeau de tête (`--arq-bandeau-tete`, 60 px bordure comprise, un
  plancher) ; titre en `subhead` graisse 600, détail en `small` discret, croix de
  `--arq-control-sm` (28 px)
- Corps : défile seul, `spacing.lg` de marge, `spacing.lg` entre les sections ; titre de
  section en `overline`, en capitales
- Pied : fixe, action discrète à gauche, action attendue à droite

## Trois règles qu'il porte

**Il se pose sur la zone de contenu, pas sur la page.** La navigation reste
visible : on règle un écran, on ne le quitte pas. Le parent doit être `relative`.

**Un clic dehors ferme, il ne valide pas.** Dans un panneau de filtres on clique
beaucoup ; enregistrer au clic extérieur ferait écrire par accident.

**Le pied ne défile pas.** Ce qui applique le réglage ne doit jamais se
chercher, même après vingt contrôles.

## Ouvert tant qu'il est monté

Pas de prop `open` : l'appelant monte le tiroir pour l'ouvrir et le démonte pour le fermer.
`onClose` dit qu'il faut le démonter (croix, Échap, clic dehors).

## Exemple

```tsx
{filtresOuverts && (
  <Drawer
    title="Filtres"
    detail="3 actifs · 29 disponibles"
    onClose={fermer}
    secondary={<Button variant="outline" onClick={vider}>Tout réinitialiser</Button>}
    primary={<Button onClick={appliquer}>Appliquer</Button>}
  >
    <DrawerSection title="Équipement">…</DrawerSection>
    <DrawerSection title="Immeuble" separated>…</DrawerSection>
  </Drawer>
)}
```

## Accessibilité

Bâti sur le `Dialog` de Radix, sans portail et NON modal (`modal={false}`) : `role="dialog"`,
nommé par son titre et décrit par son détail. À l'ouverture, le focus entre dans le panneau ;
le Tab peut en sortir, comme d'un panneau qui ne bloque pas la page ; Échap ferme (un menu ouvert dedans se ferme d'abord) ; à la fermeture, le
focus revient à ce qui l'a ouvert, sans anneau si on a fermé à la souris (`_lib/modalite`).
Un menu ou une liste ouverts dedans se posent dans le panneau (`ConteneurFlottant`), où la
molette les fait défiler.

**Non modal, et c'est voulu** (Louis, 20/12/2026). Modal, il bloquait toute la page : un clic
sur le rail ne faisait que fermer le panneau, il fallait cliquer une seconde fois. Un clic
dehors ferme désormais ET agit sur le rail ; sur la zone de contenu, un calque transparent
avale le clic, pour qu'un clic à côté d'un réglage n'ouvre jamais une ligne de la liste.
