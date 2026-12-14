---
name: MenuItem
status: beta
layer: generique
role: Poser les entrées d'un menu déroulant à la densité d'un menu, alignées, la destructive isolée en bas.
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
- Entrée : 28 px (`--arq-control-sm`), texte 13 px (`text-description`), icône 14 px en
  `text-muted` ; sans icône, la gouttière est gardée (« Fusionner l'équipement » reste aligné).
- `MenuSeparator` : un filet de 1 px `borderSoft`, de bord à bord.
- `destructive` : rouge, texte et icône ; toujours en bas, après un séparateur (Louis, 12/11/2026).
- `gutter={false}` : ni icône ni gouttière. **Le menu « Actions » d'une fiche est en texte seul**
  (Louis, 09/12/2026 : les icônes « ça fait un peu jouet alors qu'on est sur un outil pro », sur le
  modèle du menu de l'app Claude) : toutes ses entrées le passent, la suppression restant rouge,
  en dernier, sous un trait.
- `MenuLabel` : le titre d'un groupe d'entrées, en légende grise (`text-caption`, graisse 600),
  à la gouttière des entrées. Il nomme, il ne se clique pas : le menu « Exporter » des Visites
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
  <MenuItem icon="edit" onClick={modifier}>Modifier l’équipement</MenuItem>
  <MenuItem onClick={fusionner}>Fusionner l’équipement</MenuItem>
  <MenuSub label="Exporter">
    <MenuItem gutter={false} href={excel}>Excel</MenuItem>
    <MenuItem gutter={false} onClick={photos}>Photos</MenuItem>
  </MenuSub>
  <MenuSeparator />
  <MenuItem icon="delete" destructive onClick={supprimer}>Supprimer l’équipement</MenuItem>
</PopoverContent>
```
