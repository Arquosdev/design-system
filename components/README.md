# Composants

> Index généré par `npm run catalog` — ne pas éditer à la main.
> La source de chaque ligne est l'en-tête de la fiche du composant.

Chaque composant vit dans son dossier, avec sa fiche (`*.spec.md`) et une
implémentation par plateforme (`*.web.tsx`, `*.native.tsx`).

🖥️ web · 📱 mobile

## Générique

Une mécanique que n'importe quelle application aurait — bouton, modale, onglets. Elle vient de shadcn/Radix, ou elle le pourrait.

| Composant | Rôle | Plateformes | Statut |
| --- | --- | --- | --- |
| [Accordion](accordion/accordion.spec.md) | Grouper des champs sous un titre pliable, pour qu'une page longue reste parcourable. | 🖥️ 📱 | stable |
| [ActiveFilters](active-filters/active-filters.spec.md) | Montrer ce qui restreint la liste, et permettre de le défaire d'un clic. | 🖥️ | beta |
| [AiMark](ai-mark/ai-mark.spec.md) | Dire « c'est l'assistant » : son visage, qui cherche des yeux quand il travaille. | 🖥️ 📱 | beta |
| [AlertDialog](alert-dialog/alert-dialog.spec.md) | Demande de confirmer un geste qui ne se défait pas, en disant ce qu'il emporte, avant de l'accomplir. | 🖥️ | beta |
| [Avatar](avatar/avatar.spec.md) | Représenter une personne par sa photo, ou à défaut par ses initiales. | 🖥️ | stable |
| [Badge](badge/badge.spec.md) | Poser une étiquette courte qui qualifie l'élément à côté duquel elle se trouve. | 🖥️ 📱 | stable |
| [Banner](banner/banner.spec.md) | Informer d'une condition qui dure, en haut d'une zone, sans interrompre. | 🖥️ 📱 | stable |
| [Button](button/button.spec.md) | Déclencher une action. Le poids visuel dit l'importance de l'action, pas sa nature. | 🖥️ 📱 | stable |
| [Card](card/card.spec.md) | Poser un groupe d'éléments dans une surface délimitée, avec un en-tête facultatif. | 🖥️ 📱 | stable |
| [Chart](chart/chart.spec.md) | Dessiner un chiffre de tableau de bord en graphique — barres, courbe, répartition, tableau croisé, classement, chiffre clé — dont chaque marque ouvre ce qu'elle compte. | 🖥️ | beta |
| [Checkbox](checkbox/checkbox.spec.md) | Cocher une option indépendante, ou plusieurs, dans un formulaire qui se valide. | 🖥️ | stable |
| [ColorField](color-field/color-field.spec.md) | Choisir une couleur de marque dans une zone de couleur, par son code, ou parmi des couleurs proposées. | 🖥️ | beta |
| [Combobox](combobox/combobox.spec.md) | Choisir dans une liste trop longue pour être parcourue, en la filtrant. | 🖥️ | beta |
| [Command](command/command.spec.md) | Atteindre n'importe quoi dans un écran dense, en tapant son nom. | 🖥️ | beta |
| [Creation](creation/creation.spec.md) | Redonne le bouton de création de l'en-tête là où l'on regarde ce qui manque, dans l'état vide et en fin de tableau. | 🖥️ | beta |
| [DateField](date-field/date-field.spec.md) | Saisir une date au clavier, ou la choisir dans un calendrier, et la rendre en ISO. | 🖥️ | beta |
| [Drawer](drawer/drawer.spec.md) | Ouvrir un panneau latéral pour régler ce qu'on regarde, sans quitter l'écran. | 🖥️ | beta |
| [EmptyState](empty-state/empty-state.spec.md) | Dire pourquoi une zone est vide, et ce qu'on peut y faire. | 🖥️ 📱 | stable |
| [Face](face/face.spec.md) | Le visage de l'assistant, un rond bleu et deux yeux, animé en grand, immobile en petit. | 🖥️ 📱 | beta |
| [FieldsSection](fields-section/fields-section.spec.md) | Ranger les champs d'une rubrique de fiche (libellé / valeur) en colonnes selon la largeur, sous sa tête. | 🖥️ | beta |
| [FileField](file-field/file-field.spec.md) | Joindre un ou plusieurs fichiers, en disant ce qui est permis et en refusant sur le champ ce qui ne l'est pas. | 🖥️ | beta |
| [FilterChips](filter-chips/filter-chips.spec.md) | Restreindre une liste à une de ses parties, par une barre de puces. | 🖥️ | beta |
| [GallerySection](gallery-section/gallery-section.spec.md) | Montrer des vignettes de photos dans une rubrique de fiche, sous la même tête que les autres rubriques. | 🖥️ | beta |
| [Icon](icon/icon.spec.md) | Poser une icône du vocabulaire Arquos, désignée par son rôle et non par son dessin. | 🖥️ 📱 | stable |
| [IconButton](icon-button/icon-button.spec.md) | Déclencher une action représentée par une icône seule, sans perdre son nom accessible. | 🖥️ 📱 | stable |
| [IconField](icon-field/icon-field.spec.md) | Choisir une icône parmi toutes celles de Phosphor, par une recherche en français et une grille. | 🖥️ | beta |
| [IndicatorsSection](indicators-section/indicators-section.spec.md) | Montrer en tête d'un onglet de fiche une rangée de chiffres clés, titrée « Indicateurs ». | 🖥️ | beta |
| [InfoTip](info-tip/info-tip.spec.md) | Expliquer un champ ou un titre dans une bulle sombre, ouverte depuis une petite icône à droite de son libellé. | 🖥️ 📱 | beta |
| [Input](input/input.spec.md) | Recueillir une valeur courte tapée au clavier, dans un formulaire. | 🖥️ 📱 | stable |
| [Label](label/label.spec.md) | Nommer un champ, et agrandir sa cible de clic à tout l'intitulé. | 🖥️ 📱 | stable |
| [ListSection](list-section/list-section.spec.md) | Montrer dans une rubrique de fiche une ligne par élément, sur une seule colonne, chacune avec son badge, son lien ou son chevron. | 🖥️ | beta |
| [Markdown](markdown/markdown.spec.md) | Mettre en forme un texte écrit en markdown, comme la réponse d'un assistant IA, pareil sur le web et le téléphone. | 🖥️ 📱 | beta |
| [MenuItem](menu/menu.spec.md) | Poser les entrées d'un menu déroulant à la densité d'un menu, en texte seul, la destructive isolée en bas. | 🖥️ | beta |
| [Meter](meter/meter.spec.md) | Montrer une proportion dans une série, quand plusieurs valeurs se comparent ligne à ligne. | 🖥️ | beta |
| [Metric](metric/metric.spec.md) | Dire un chiffre de tableau de bord en tête de la carte qu'il résume, en rangée avec ses voisins. | 🖥️ | beta |
| [MultiFilter](multi-filter/multi-filter.spec.md) | Restreindre une liste à plusieurs valeurs d'un critère, cochées dans un menu. | 🖥️ | beta |
| [PageBody](page-body/page-body.spec.md) | Poser le corps d'une page sous son en-tête, à la largeur et à la gouttière communes. | 🖥️ | beta |
| [PageHeader](page-header/page-header.spec.md) | Dire en haut d'un écran d'où l'on vient, ce qu'on regarde et ce qu'on peut en faire. | 🖥️ | beta |
| [PasswordInput](password-input/password-input.spec.md) | Recueillir un mot de passe, avec une bascule masqué / en clair. | 🖥️ 📱 | beta |
| [PhotoViewer](photo-viewer/photo-viewer.spec.md) | Regarder une photo en grand, et passer aux suivantes de la même série. | 🖥️ | beta |
| [Popover](popover/popover.spec.md) | Poser un petit panneau au-dessus de la page, ancré à ce qui l'a ouvert. | 🖥️ | beta |
| [Progress](progress/progress.spec.md) | Dire une proportion sobrement, d'une fine barre à la couleur de son seuil. | 🖥️ | beta |
| [RadioGroup](radio-group/radio-group.spec.md) | Choisir une seule option parmi quelques-unes, toutes visibles à la fois. | 🖥️ | stable |
| [RecordTable](record-table/record-table.spec.md) | Parcourir une collection d'enregistrements, en comparer quelques attributs, en sélectionner plusieurs et en ouvrir un. | 🖥️ | beta |
| [ScreenHeader](screen-header/screen-header.spec.md) | Poser l'en-tête d'un écran mobile, le même partout : la flèche de retour, des boutons d'icône, puis le titre dans le corps. | 📱 | beta |
| [SearchField](search-field/search-field.spec.md) | Filtrer en tapant ce qui est à côté ou dessous — une colonne de gauche, une rubrique, la liste d'un panneau. | 🖥️ | beta |
| [SearchPicker](search-picker/search-picker.spec.md) | Choisir un objet dans un référentiel qu'on ne déroule pas, en tapant dans le champ lui-même. | 🖥️ | beta |
| [SectionSkeleton](section-skeleton/section-skeleton.spec.md) | Montrer une rubrique de fiche qui charge dans son format (Indicateurs, Champs, Liste, Tableau, Galerie), sans carte, et une fiche entière qui charge (RecordSkeleton). | 🖥️ | beta |
| [SectionTable](section-table/section-table.spec.md) | Montrer la collection d'une rubrique de fiche, titrée et comptée, dans le tableau d'un bord à l'autre de la zone. | 🖥️ | beta |
| [SegmentedTabs](segmented-tabs/segmented-tabs.spec.md) | Basculer entre deux ou trois vues d'un même écran, ou choisir entre deux ou trois réponses courtes d'un formulaire. | 🖥️ 📱 | beta |
| [Select](select/select.spec.md) | Choisir une valeur dans une liste fermée, sans quitter la ligne où on est. | 🖥️ | beta |
| [SelectionBar](selection-bar/selection-bar.spec.md) | Offrir en bas de liste ce qu'on peut faire des enregistrements cochés. | 🖥️ | beta |
| [Sheet](sheet/sheet.spec.md) | Un panneau qui entre par le bord pour une tâche annexe, sans quitter l'écran. | 🖥️ | beta |
| [Skeleton](skeleton/skeleton.spec.md) | Occuper la place de ce qui charge, pour que l'écran ne mente pas en paraissant vide. | 🖥️ 📱 | stable |
| [Surface](surface/surface.spec.md) | Pose les rubriques d'une fiche sans carte (titre, filet doux, geste à droite, champs en colonnes selon la largeur) ; la carte ne sert plus qu'aux tuiles hors fiche. | 🖥️ | beta |
| [Switch](switch/switch.spec.md) | Basculer un réglage qui s'applique immédiatement. | 🖥️ | stable |
| [TableFooter](table-footer/table-footer.spec.md) | Dire sous un tableau combien il y a de lignes, et laisser changer de page et de nombre par page. | 🖥️ | beta |
| [Tag](tag/tag.spec.md) | Distinguer une valeur de référentiel par sa couleur, sans la juger. | 🖥️ 📱 | stable |
| [Text](text/text.spec.md) | Écrire du texte avec un préréglage typographique et un ton de couleur, sans jamais recomposer une taille à la main. | 📱 | beta |
| [Textarea](textarea/textarea.spec.md) | Recueillir un texte de plusieurs lignes — une observation, un commentaire. | 🖥️ | stable |
| [ThinkingDots](thinking-dots/thinking-dots.spec.md) | Dire que l'assistant réfléchit, par son visage qui cherche des yeux. | 🖥️ 📱 | beta |
| [Timeline](timeline/timeline.spec.md) | Montrer une suite d'étapes dans l'ordre, ce qui est fait, où l'on en est et ce qui reste. | 🖥️ | beta |
| [Toast](toast/toast.spec.md) | Annoncer sans quitter la page ce qui vient de réussir ou d'échouer. | 🖥️ | beta |
| [Toolbar](toolbar/toolbar.spec.md) | Réunir au-dessus d'une liste ce qu'on peut lui faire — filtrer, composer, exporter, changer de vue. | 🖥️ | beta |
| [Trail](trail/trail.spec.md) | Dire d'où l'on vient et ce qu'on regarde, en haut d'un écran ou d'une fiche. | 🖥️ | beta |

## Métier

Elle porte l'ascenseur : son vocabulaire, ses états, ses règles. shadcn n'a rien d'équivalent, et c'est normal.

| Composant | Rôle | Plateformes | Statut |
| --- | --- | --- | --- |
| [DataTable](data-table/data-table.spec.md) | Présenter des mesures en lignes et colonnes, quand la comparaison colonne par colonne est le sujet. | 🖥️ | beta |
| [FieldRow](field-row/field-row.spec.md) | Afficher un champ en lecture, et le passer en saisie d'un clic sans quitter la page. | 🖥️ 📱 | beta |
| [Gauge](gauge/gauge.spec.md) | Déprécié — montrait une proportion en anneau ; prendre `ProgressBar` (ou `Meter` dans une liste). | 🖥️ | déprécié |
| [InPlace](in-place/in-place.spec.md) | Corriger une valeur là où elle se lit, sans que rien ne bouge, avec « Enregistrer » et « Annuler ». | 🖥️ | beta |
| [NavList](nav-list/nav-list.spec.md) | Lister les rubriques d'un écran, avec ce que chacune contient, et dire laquelle est ouverte. | 🖥️ | beta |
| [PhotoTile](photo-tile/photo-tile.spec.md) | Montrer une photo attendue — prise ou non — avec ce qu'elle est censée montrer. | 🖥️ | beta |
| [RecordLayout](record-layout/record-layout.spec.md) | Poser la fiche d'un objet — ses rubriques en rangée sous l'en-tête, la zone dessous avec son propre défilement. | 🖥️ | beta |
| [StatTile](stat-tile/stat-tile.spec.md) | Déprécié — tuile isolée d'une mesure ; prendre `Metric` dans une `Surface` (tableau de bord) ou `IndicatorsSection` (fiche). | 🖥️ | déprécié |
| [StatusBadge](status-badge/status-badge.spec.md) | Dire où en est un objet (relevé, écart, devis, facture, contrat, appel, visite, demande de pièce, équipement), du même mot et de la même couleur dans toutes les applications. | 🖥️ 📱 | beta |

## Ajouter un composant

1. Copier `_TEMPLATE.spec.md` dans `components/<nom>/<nom>.spec.md` et le remplir.
2. Écrire `<nom>.web.tsx` et/ou `<nom>.native.tsx` — uniquement les plateformes déclarées.
3. `npm run catalog` pour régénérer cet index et `dist/catalog.json`.
