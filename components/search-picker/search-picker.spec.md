---
name: SearchPicker
status: beta
layer: generique
role: Choisir un objet dans un référentiel qu'on ne déroule pas, en tapant dans le champ lui-même.
keywords: [recherche, choisir, selecteur, referentiel, client, immeuble, equipement, nouveau]
platforms: [web]
replaces:
  web:
    - components/reference-picker.tsx — une gâchette qui ouvrait une seconde case de recherche, plus étroite que le champ
    - components/gmao/devis.tsx — l'équipement d'un devis, choisi par un champ de filtre et une liste sous le champ
    - components/technical-field-picker.tsx — idem, pour une donnée technique
    - components/produits/choix-de-categorie.tsx — idem, pour une catégorie de produit
  mobile: []
---

# SearchPicker

Louis, 19/12/2026 (ticket 1246t8za6y8) : choisir une valeur dans un formulaire se faisait de trois
façons, parfois dans le même panneau. La règle : **on tape dans le champ lui-même, la liste
s'ouvre dessous, à la largeur du champ, et « + Nouveau … » reste en bas** (« n'oublie pas […]
toujours le bouton qui permet de créer un nouveau truc »).

## Quand l'utiliser

- Choisir UN objet parmi des milliers, que la base cherche : un client, un immeuble, un
  équipement, un fournisseur, une donnée technique.
- Choisir plusieurs objets en gardant la liste ouverte (`open`, `onOpenChange`) : les équipements
  d'une affaire.

## Quand NE PAS l'utiliser

- **Une liste connue, même longue** (heures, modèles, types) → `Combobox`, qui filtre lui-même.
  Les deux ont la même tête au pixel.
- **Douze choix ou moins** (`SEARCH_THRESHOLD`, `combobox.logic.ts`) → `Select`, ou `RadioGroup` de deux à six.
- **Filtrer ce qu'on voit** → `ToolbarSearch` (liste) ou `SearchField` (colonne, rubrique).
- **Aller quelque part** → la palette (`CommandDialog`).
- **Ajouter plusieurs lignes depuis un catalogue** → une palette d'ajout ou un panneau.

## Anatomie

Le champ : la tête de `Combobox` (bordure, ombre de contrôle, chevron). Fermé, il montre la valeur
retenue, sa précision en gris à droite. Ouvert, ce qu'on tape ; la valeur retenue passe en
filigrane. La liste : à la largeur du champ (320 px au moins), 316 px de haut au plus, onze lignes
entières ; le pied (`footer`) reste visible sous la liste qui défile.

## Comportement

- Le composant ne filtre rien : l'appelant cherche, après une pause de frappe, et rend ses
  `CommandItem`. `loading` met un squelette ; `empty` dit pourquoi rien ne répond, quand rien ne
  peut se créer.
- La liste s'ouvre au clic, à la frappe et à la flèche bas, jamais au seul focus : un panneau
  empilé qui rend le focus au champ ne la rouvre pas par-dessus.
- Flèches et Entrée choisissent dans la liste ; Tab mène au pied (« + Nouveau … ») ; Entrée sans
  ligne en surbrillance appelle `onEnterWithoutRow` (créer ce qui est tapé, quand rien ne répond) ;
  Échap ferme et oublie la frappe.
- Rouvert sans rien taper, l'appelant met la valeur retenue en tête : c'est elle qu'une Entrée
  réflexe garde, jamais un retrait ni une autre valeur.
