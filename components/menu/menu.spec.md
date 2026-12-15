---
name: MenuItem
status: beta
layer: generique
role: Poser les entrées d'un menu déroulant à la densité d'un menu, en texte seul, la destructive isolée en bas.
keywords: [menu, actions, déroulant, entrée, contextuel, séparateur]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# MenuItem, MenuLabel, MenuSeparator, MenuSub, MENU_CONTENT

## Quand l'utiliser

Dans tout menu déroulant : le menu « Actions » d'une fiche, le menu « … » d'une ligne, le
menu de compte, un menu contextuel. Le contenant est un `PopoverContent` qui reçoit
`MENU_CONTENT`.

## Quand NE PAS l'utiliser

- **Pour choisir une valeur dans une liste qu'on filtre** : `Combobox` ou `Command`, qui ont
  déjà la même densité.
- **Pour un choix exclusif de vue** : une barre d'onglets secondaire (`SubTabs`).

## Anatomie

- Contenant : arrondi 8, ombre de fenêtre (`shadow-pop`), un seul contour, rembourrage 4 px.
- Entrée : 28 px (`--arq-control-sm`), texte 13 px (`text-description`), **en texte seul**.
- **Aucune icône devant un libellé, dans aucun menu** (Louis, 15/12/2026, ticket 1246t8z9gn1 :
  « il faut les enlever […] une cohérence globale »). Le menu « Actions » d'une fiche l'était
  depuis le 09/12/2026 (les icônes « ça fait un peu jouet alors qu'on est sur un outil pro », sur
  le modèle du menu de l'app Claude) par un `gutter={false}` que chaque appelant devait poser ;
  ceux qui l'avaient oublié gardaient leurs icônes. `MenuItem` n'a donc plus de prop `icon` ni
  `gutter` : la règle est dans le composant.
- `selected` : une entrée d'un CHOIX (la largeur d'un widget, un type de contrat). `true` pose une
  coche au bout de la ligne, `role="menuitemradio"` et `aria-checked`. Avec le chevron d'un
  sous-menu, c'est le seul signe qu'un menu porte.
- `MenuSeparator` : un filet de 1 px `borderSoft`, de bord à bord.
- `destructive` : rouge ; toujours en bas, après un séparateur (Louis, 12/11/2026).
- `MenuLabel` : le titre d'un groupe d'entrées, en légende grise (`text-caption`, graisse 600),
  au retrait des entrées. Il nomme, il ne se clique pas : le menu « Exporter » des Visites
  range ainsi « Visites » et « Registre de sécurité », chacun en Excel, CSV et PDF (ticket 1246t8z8pza).

## Sous-menu

`MenuSub` est une entrée qui ouvre un SOUS-MENU, un chevron au bout (Louis, 14/12/2026 : « en 2
temps […] comme fait Claude »). L'entrée porte le geste commun, le sous-menu ses variantes :
« Exporter » › Excel, CSV, PDF, Photos, plutôt que quatre lignes « Exporter … ». Il s'ouvre à
GAUCHE par défaut (un menu d'en-tête est déjà au bord droit), au survol, au clic ou aux flèches.
Un seul ouvert à la fois : le menu parent tient l'état (`open`, `onOpenChange`).

## Exemple

```tsx
<PopoverContent align="end" className={MENU_CONTENT}>
  <MenuItem onClick={modifier}>Modifier l’équipement</MenuItem>
  <MenuItem onClick={fusionner}>Fusionner l’équipement</MenuItem>
  <MenuSub label="Exporter">
    <MenuItem href={excel}>Excel</MenuItem>
    <MenuItem onClick={photos}>Photos</MenuItem>
  </MenuSub>
  <MenuSeparator />
  <MenuItem destructive onClick={supprimer}>Supprimer l’équipement</MenuItem>

{/* Un choix : la coche au bout de l'entrée choisie. */}
<MenuItem selected={largeur === 'demi'} onClick={() => choisir('demi')}>Demi-largeur</MenuItem>
</PopoverContent>
```
