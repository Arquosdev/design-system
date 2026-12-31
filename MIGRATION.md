# Monter une app vers la version courante

## Une liste de l'application dans une correction en place (31/12/2026, ticket 1246t8zc2v9)

**Nouveau** (web) : `useListInPlace` et `AncreDeListe`, exportés pour un champ de l'application qui ouvre sa liste dans
l'`editor` d'un `InPlace`. Les deux boutons passent au pied de la liste, comme dans `Combobox`.
**À reprendre** : un `editor` qui ouvre une liste à lui. Elle couvrait « Enregistrer » et « Annuler ».

## La colonne à la largeur libre se serre davantage (31/12/2026, ticket 1246t8zc2rx)

**Change** (web) : une colonne `grow` de `RecordTable` et `SectionTable` descend à 144 px au lieu de 192 quand la place
manque. Avec les textes un cran plus grands, des tableaux de fiche dépassaient leur zone à 1440 px, volet ouvert.
**À reprendre** : rien.

## Une icône choisie par l'utilisateur (31/12/2026, ticket 1246t8zc2gt)

**Nouveau** (web) : `DrawnIcon`, une icône Phosphor en deux tons reçue en données, pour un objet dont l'utilisateur choisit
l'icône. `EmptyState` l'accepte dans `icon`, à la place d'un rôle.
**Nouveau** (web) : `IconField`, le champ où on la choisit : recherche, grille en deux tons, icônes chargées à l'ouverture.
**Change** (web) : dans `InPlace`, une icône posée devant le texte fait partie de la valeur ; la saisie part d'elle.
**À reprendre** : rien.

## Une valeur en pointillés peut ouvrir le panneau de droite (31/12/2026, ticket 1246t8zc1q4)

**Nouveau** (web) : `onEdit` sur `FieldRow` et `InPlace`. La valeur garde ses pointillés, et le clic ouvre le panneau de
l'appelant au lieu d'une saisie sur place. Pour une correction qui demande PLUSIEURS champs ; un seul se corrige sur place.
**À reprendre** : une valeur en pointillés dessinée à la main parce qu'elle ouvrait un panneau.

## Un point rouge dans un onglet (31/12/2026, ticket 1246t8zc1v4)

**Nouveau** (web) : `alerte` sur un segment de `SegmentedTabs` (il existait sur mobile) et sur un onglet de `SubTabs`.
**À reprendre** : un point posé dans `after`, ou « ● » dans `count`, devient `alerte`.

## Un petit visage de l'assistant ne bouge plus (30/12/2026, ticket 1246t8zc10d)

**Change** (web et mobile) : `Icon role="aiAssist"` est immobile par défaut, dans un menu et un bouton comme dans la barre.
`AiMark` en `sm` et `md` aussi, sauf `thinking`, qui dit que l'assistant travaille. `Face` et `AiMark size="lg"` restent animés.
**Nouveau** : `still` sur `Face`.
**À reprendre** : rien. `still` posé sur une icône ne sert plus, il peut s'enlever.

## Une valeur se corrige d'une seule façon, et rien ne bouge (30/12/2026, ticket 1246t8zc08c)

**Change** (web) : la correction d'un `FieldRow` se pose PAR-DESSUS la valeur, au pixel, sans pousser la page.
« Enregistrer » puis « Annuler » à chaque fois, choix simple compris ; quitter le champ n'enregistre plus.
`onSave` peut rendre une promesse : un texte rendu est le refus, dit sous le champ, qui garde la saisie.
`editor` reçoit `{ value, onValue }` au lieu de `onSave`. La prop `save` est retirée.
**Change** (mobile) : la correction d'un `FieldRow` monte dans un panneau au-dessus du clavier, mêmes boutons.
**Nouveau** (web) : `InPlace`, la même correction dans une cellule de tableau ; `kind="long"` et `defaultOpen` sur `FieldRow`.
**À reprendre** :
- `onSave={(v) => void corriger(v)}` devient `onSave={(v) => corriger(v)}`, la promesse résolue par la raison d'un refus ;
- le refus affiché à côté de la ligne, `save=` et le message « Enregistré » d'un champ s'enlèvent ;
- une valeur en pointillés dessinée à la main (`border-b border-dashed`) passe par `InPlace` ;
- un test qui enregistrait par un choix, `blur()` ou Tab clique « Enregistrer » ; un nombre est un `spinbutton`.

## Textes et contrôles un cran au-dessus (30/12/2026, ticket 1246t8zc0fm)

**Change** (web) : l'échelle des textes remonte. `caption` 13, `description` 14, `small` et `body` 15, `subhead` 17,
`title` 19, `titleLarge` et `headline` 22 (`display` reste à 32). Les contrôles suivent : `controlHeight` vaut
30 / 34 / 42, donc un bouton, un champ, un sélecteur et une entrée de menu font 30 px, en 13 px de texte (14 dans un menu).
La colonne d'informations d'une fiche passe à 360 px. **Le mobile ne bouge pas** : il a ses échelles
(`typography.native.ts`, `touchHeight`).
**À reprendre chez un consommateur** :
- une hauteur recopiée (`h-7`, 28, 32, 40) prend `--arq-control-sm`, `-md` ou `-lg` ;
- une borne de liste s'écrit en nombre d'entrées, `calc(15*var(--arq-control-sm))`, plus en pixels.

## La barre de navigation redevient grise (30/12/2026, ticket 1246t8zc0em)

**Change** (web) : les jetons `nav*` gardent leur nom et quittent le marine. Barre au gris 50, survol au 100, filet au
100, encres aux gris 800 et 600, champ blanc, anneau du clavier au bleu de la marque. `navBgActive` est le bleu pâle et
`textOnNavActive` le bleu de la marque, en gras ; `navDanger*` valent l'étiquette rouge des pages.
**À reprendre chez un consommateur** :
- un fond qui empruntait `nav-bg` pour être MARINE prend `brand-band` ;
- le bord entre la barre et la page se dessine : `border-nav-border`, plus `border-nav-bg` ;
- une pastille mélangée à la main au marine se refait sur le fond clair.

## Un geste refusé se voit grisé, et dit pourquoi au clic (30/12/2026, ticket 1246t8zbzhe)

**Change** (web) : un clic sur un `Button` ou un `IconButton` `inactive` annonce son `inactiveReason`
en bas de l'écran (`Toast`, ton `error`). Il était avalé en silence.
**Nouveau** (web) : `refusal` sur `FieldRow` et `InPlace`, la raison pour laquelle cette personne ne corrige pas la
valeur : texte simple, sans pointillé, et le clic l'annonce. `actionReason` sur `EmptyState` grise son geste
de même, et le bouton de création doublé dans un état vide est grisé avec celui de l'en-tête.
**À reprendre chez un consommateur** : garder `onSave` et passer `refusal`, plutôt que retirer
`onSave` quand le droit manque ; ne plus annoncer soi-même la raison d'un bouton `inactive`.

## Le visage de l'assistant (30/12/2026, ticket 1246t8zc0bx)

**Change** (web et mobile) : la constellation de points devient un visage, deux yeux qui clignent. L'icône `aiAssist` est
ce visage en deux tons, dans la couleur du texte comme les autres. `AiMark` et `ThinkingDots` sont le rond bleu
plein : plus de tuile carrée, plus de points, plus de prop `color`.
**Nouveau** : `Face`, le rond bleu, et `still` sur `Icon` (`aiAssist` immobile).
**À reprendre chez un consommateur** :
- une barre de navigation pose `<Icon role="aiAssist" still />` ;
- un bouton rond qui portait `aiAssist` en blanc sur le bleu prend `Face` à sa taille.

## Le nuancier : onze couleurs, dix tons (30/12/2026, ticket 1246t8zbzhf)

**Change** (web et mobile) : `palette` porte onze couleurs (`blue`, `indigo`, `purple`, `pink`, `red`, `orange`,
`amber`, `lime`, `green`, `teal`, `grey`) de dix tons, 50 à 900, à la même clarté d'une couleur à l'autre. Les
états et `tagPalette` s'y prennent : état = fond 100, bordure 200, encre 700 ; étiquette de type = 50, 200, 600.
Chaque type garde sa teinte. La marque ne bouge pas (`primary`, `warning`, `brand`), ni la barre marine.
**Nouveau** : `successBorder`, `dangerBorder`, `warningBorder`, `infoBorder` ; `dangerMark`, le rouge d'une
jauge ou d'un point ; `callBg` / `onCallBg`, un dépannage fait au planning.
**À reprendre chez un consommateur** :
- LES NUMÉROS CHANGENT DE SENS : le bleu de la marque est `blue[600]` (500 avant), l'orange `orange[300]` (500) ;
- `palette.marine` n'existe plus : le marine des titres est `blue[900]`, `colors.brand` ;
- une barre ou un point rouge passe de `bg-danger` à `bg-danger-mark` ;
- une bordure `border-success/20` posée sur `bg-success-bg` devient `border-success-border` ;
- une couleur recopiée en dur (carte, PDF, email, `TONS` du téléphone) se relit ici ;
- `bgSubtle` est blanc : une surface qui comptait sur lui pour se détacher prend `bgMuted`.

## Les icônes en deux tons (30/12/2026, ticket 1246t8zbzhp)

**Change** (web et mobile) : `Icon` dessine une chose en deux tons (Phosphor « duotone ») : le
trait, et la même couleur à 20 % dedans. `default` était en gras, `subtle` au trait ; `active` reste
plein. Les signes (flèches, chevrons, « + », croix, coche, points, loupe…) restent au trait. Aucune
couleur, aucune taille ne bouge.
**Nouveau** : `LINE_ICONS`, `glyphWeight` et `glyphStroke` (`src/icons.ts`), et
`scripts/check-icones.mjs`, à lancer sur ses propres dossiers.
**À reprendre chez un consommateur** : retirer `weight="active"` des icônes qui accompagnent un
titre ou une ligne ; il ne reste que sur un état (onglet sélectionné, statut, lecture et pause).

## La recherche sur la page, à la hauteur d'un bouton (30/12/2026, ticket 1246t8zbvyh)

**Change** (web) : `SearchField` et `searchFrameClass()` passent de 34 à 28 px sur la page, texte de 13 px,
loupe de 14 px. `tone="nav"` ne bouge pas. **À reprendre** : un test ou un calcul qui attendait 34 px sur la page.
Un texte d'attente de recherche est « Rechercher », sans complément ; ce qu'on cherche va dans `label`.

## Une icône pour les agents (30/12/2026, ticket 1246t8zbqzc)

**Nouveau** (web et mobile) : le rôle `aiAgent`, un petit robot, pour un agent qui travaille seul.
`aiAssist` (la constellation) reste l'assistant à qui l'on parle. Rien à reprendre.

## Un champ peut porter son propre éditeur (29/12/2026, ticket 1246t8z8rm5)

**Nouveau** (web) : `editor` sur `FieldRow`, qui remplace l'éditeur du `kind` quand on clique la
valeur. Pour un choix qui s'enrichit : `SearchPicker` et « + Nouveau … » au lieu de
« Autre, saisir une valeur… ». Rien à reprendre.

## Les boutons en relief (29/12/2026, ticket 1246t8zbx5x)

**Change** (web et mobile) : `Button` `default`, `IconButton` `solid` et l'action principale de
`SelectionBar` portent un dégradé, un filet, un trait clair en haut et une micro-ombre. Taille,
arrondi, texte et marges ne bougent pas. `destructive`, `outline`, `secondary` et l'état `inactive`
prennent la même forme (`relief-destructive`, `relief-outline`, `relief-secondary`,
`shadow-control-inactive`), et avec `outline` ce qui se dessine comme lui : barre d'outils, loupe,
`Select` en `sm`, `MultiFilter`, pied de tableau. La plaque grise n'a plus de `border`.
**Nouveau** : les classes `relief-primary` et `relief-brand` (à côté du `bg-…` de même nom ; `cn`
les retire quand un autre `bg-…` suit) ; `relief`, `reliefColors` et `reliefNative` (`primary`,
`pressed`) dans les jetons. `check-contraste` mesure le blanc sur le haut du dégradé.
**À reprendre chez un consommateur** :
- web : un bouton principal dessiné à la main (`bg-primary` sur un `button` ou un lien) passe par
  `Button` ou `buttonVariants`. Une page qui remplace `--primary` par une autre couleur règle aussi
  `--arq-relief-top`, `--arq-relief-top-hover` et `--arq-relief-bottom-hover` si le blanc n'y est
  plus lisible (`lib/portal/apparence.ts`).
- web : un bouton blanc dessiné à la main (`bg-bg … shadow-control`) ajoute `relief-outline` ;
- mobile : un bouton que `Button` ne sait pas rendre étale `reliefNative.primary`, `.danger`,
  `.outline` ou `.inactive`, et `.floating` s'il flotte (sur le web, `--arq-relief-drop` remplace
  l'ombre portée).

## Clavier, lecteur d'écran et valeurs en dur (20/12/2026, ticket 1246t8zawet)

**Change** (web) : le focus revient TOUJOURS à ce qui a ouvert un panneau, une boîte de dialogue ou
un menu, souris comprise ; après un clic, l'élément est marqué `data-focus-rendu` et `focus-ring`
n'y dessine pas d'anneau. `sansAnneauALaSouris` garde son nom et ne coupe plus le retour du focus.
`Drawer` est bâti sur le `Dialog` de Radix (`aria-modal`, focus enfermé, Échap, retour du focus),
au rang `panneau` de l'empilement (60 → 50) ; son voile-bouton n'existe plus, le clic dehors ferme
toujours. Les onglets vides sont en `textMuted`. Le panneau « Actions » de `SelectionBar` est un
`Popover`. `Combobox` ne s'ouvre plus au seul focus (la flèche bas l'ouvre ; ouvert d'emblée avec
`autoFocus`). La valeur modifiable d'un `FieldRow` se nomme « Libellé : valeur, modifier »
(`editLabel`, field-row.logic.ts) et reprend le focus après Entrée ou Échap.

**Nouveau** : `Menu`, `MenuTrigger`, `MenuContent` (le `DropdownMenu` de Radix, au dessin de
`PopoverContent` + `MENU_CONTENT`) : rôles `menu`/`menuitem`, flèches, Début, Fin. `MenuItem`,
`MenuSeparator`, `MenuLabel` et `MenuSub` y prennent leur rôle d'eux-mêmes ; posés dans un
`PopoverContent`, ils gardent leur dessin et répondent aux flèches haut et bas. `id` sur `Combobox`
et `DateField` ; l'erreur de `DateField` est reliée au champ (`aria-describedby`). `onRetry` sur
`EmptyStateError` web, comme sur le mobile. `SEARCH_THRESHOLD` vit dans combobox.logic.ts (même
valeur, 12, toujours exporté par `web`) ; `RADIO_MAX` (6) à côté. Mobile : les choix de `FieldRow`
font 44 points et s'annoncent en boutons radio cochés ; l'aide (`InfoTipButton`) se touche sur 44.
Contrôles : `check-valeurs` (z-*, duration-*, cotes `[NNpx]`, palette brute, sur web, natif et
`_lib` ; dérogation « valeur-en-dur-ok: raison »), `npm run clavier` (focus et rôles au rendu) ;
`check-champs` et `check-tableaux` sont livrés dans le paquet.

**À reprendre chez un consommateur** :
- web : `onReessayer` → `onRetry` sur `EmptyStateError` (`app/(app)/error.tsx`,
  `components/error-boundary.tsx`) ; l'ancien nom reste accepté.
- web : les menus composés à la main dans un `PopoverContent` passent à `Menu` + `MenuTrigger` +
  `MenuContent` pour gagner les rôles d'un menu (`components/record/actions-menu.tsx`,
  `app/(app)/maintenance/planning/ajout.tsx`, `app/(app)/contracts/configuration/type-picker.tsx`).
- web : un `Drawer` qui portait une marge ou un `z-` pour passer devant autre chose est à revoir à
  l'œil (`components/column-panel.tsx`, `components/list/condition-filters.tsx`).
- mobile V2 : rien d'obligatoire (`onRetry` y était déjà).

## `SearchPicker` : choisir dans un référentiel en tapant dans le champ (19/12/2026, ticket 1246t8za6y8)

**Nouveau** (web) : `SearchPicker`, le champ où l'on tape pour choisir un objet que l'appelant cherche
(souvent en base), liste dessous à sa largeur, pied toujours visible pour « + Nouveau … ». Même tête
que `Combobox`. **À reprendre chez un consommateur** : une gâchette qui ouvre un popover contenant un
second champ de recherche (`Command` + `CommandInput` dans un `Popover`) devient ce composant.

## Le geste seul d'une ligne est un texte bleu cliquable (19/12/2026, ticket 1246t8za6ne)

**Change** (web) : dans la colonne « Actions » de `RecordTable` (donc `SectionTable`), un geste seul
n'est plus un bouton en contour mais la variante `link` du bouton, sans hauteur ni retrait : une ligne
à geste n'est plus plus haute qu'une ligne sans geste. Grisé, il reste un texte, gris (`INACTIVE_LINK`,
nouveau, que `Button` pose pour `variant="link"` inactif). Le menu « ⋮ » ne change pas.
**À reprendre chez un consommateur** : un geste posé à la main dans une cellule prend le même dessin.

## La valeur d'état d'un `FieldRow` est un `Badge` (17/12/2026, ticket 1246t8z9y0j)

**Change** (web) : `tone` dessinait sa propre pastille, sans bordure et en gras ; elle prend la forme
du `Badge` (22 px, fine bordure de la teinte, graisse moyenne). **À reprendre chez un consommateur** : rien.

## « Retour » mène à la page précédente : `TrailBackProvider` (17/12/2026, ticket 1246t8z9ung)

**Nouveau** : `TrailBackProvider value={{ href, onClick } | null}`, posé UNE fois par l'application
autour de ses pages. Tous les `Trail` qu'il contient, ceux de `PageHeader` compris, y lisent où mène
« Retour ». **Sans lui, rien ne change** : « Retour » mène au dernier cran, comme avant. `back` sur
un `Trail` l'emporte toujours. **À reprendre chez un consommateur** : rien d'obligatoire.

## `SegmentedTabs` sert aussi à répondre dans un formulaire (16/12/2026, ticket 1246t8z9pq3)

**Nouveau** (web) : `kind="choice"`, le même dessin annoncé en boutons radio (`radiogroup`, `radio`,
`aria-checked`), et `value` accepte le vide : rien n'est choisi, la question attend sa réponse.
**Change** : les flèches emmènent le focus avec la sélection, et un groupe sans choix s'atteint au
clavier (son premier segment). **À reprendre chez un consommateur** : deux boutons dessinés à la main
côte à côte (`role="radiogroup"` et une grille de deux colonnes) deviennent ce composant.

## La flèche d'une ligne qui se déplie est à la hauteur de son nom (16/12/2026, ticket 1246t8z9jt8)

**Change** : dans `RecordTable` (donc `SectionTable`), le bouton de `detail` mesurait 24 px sur une
ligne de texte plus basse, et pendait 3,5 px sous le nom. Il se centre sur la première ligne du nom.
Une ligne qui se déplie n'est plus haute que les autres. **À reprendre chez un consommateur** : rien.

## Un bouton dans des lignes de champs garde ses marges (15/12/2026, ticket 1246t8z9jeh)

**Change** : `FIELD_COLUMNS`, `FIELD_COLUMNS_NARROW`, `DETAIL_FIELD_ROWS` et `FieldSurface flat`
retiraient le retrait de côté de TOUS leurs enfants directs. Un `Button` posé à même ces lignes
avait donc son texte collé aux bords. Ils ne visent plus un `Button` (`data-arq="button"`).
**À reprendre chez un consommateur** : rien. Une classe à soi qui retire un retrait aux enfants
(`[&>*]:px-0`) est à relire de même : elle vise ses lignes, jamais tout ce qu'on y posera.

## `GroupLink` aligne son « + » à gauche du texte (15/12/2026, ticket 1246t8z9gqu)

**Change** : `GROUP_LINK` (donc `GroupLink`, et tout lien qui prend la classe) est en
`inline-flex items-center gap-xs whitespace-nowrap`, grisé quand il est désactivé. Une icône posée
devant le texte (« + Ajouter un indice ») passait AU-DESSUS : le socle de Tailwind pose un `svg` en
bloc. **À reprendre chez un consommateur** : un lien `GROUP_LINK` qui se tronquait (`truncate` sur
le lien) met son texte dans un `span` `truncate`, l'ellipse ne s'applique pas au texte nu d'une
boîte flexible. Le geste d'un titre de rubrique est ce lien, jamais un `Button` en contour.
## `MenuItem` : tout menu est en texte seul (15/12/2026, ticket 1246t8z9gn1)

**Change** : `MenuItem` et `MenuSub` perdent leurs props `icon` et `gutter`. Aucune entrée de menu
ne porte d'icône, ni de place gardée pour elle : le texte part du bord de l'entrée, comme dans le
menu « Actions » d'une fiche depuis le 09/12/2026. **Nouveau** : `selected` sur une entrée d'un
choix pose une coche au bout de la ligne, `role="menuitemradio"` et `aria-checked`.
**À reprendre chez un consommateur** : retirer `icon=` et `gutter={false}` de chaque `MenuItem`
(le typage les refuse ; passés quand même, ils ne tombent pas sur le DOM) ; une coche posée en
icône sur l'entrée choisie devient `selected`. Un menu dessiné à la main suit la même règle.

## Les champs disent au navigateur quoi remplir (15/12/2026, ticket 1246t8z9ef9)

**Change** : `Input`, `Textarea`, `PasswordInput`, `DateField`, l'éditeur en ligne de `FieldRow`
et `Combobox` posent toujours un `autocomplete`. Sans lui, Chrome devinait une carte bancaire sur
« Numéro d'équipement », « Numéro de série », « Numéro de contrat » et deux dates (lues comme
l'expiration). Par défaut : `email`, `tel`, `current-password` selon le type, `off` pour une
recherche, et `NO_AUTOFILL` (`transaction-amount`) pour tout le reste. **`off` ne suffit pas** :
Chrome l'ignore pour une carte, mesuré avec `--show-autofill-type-predictions`.
**À reprendre chez un consommateur** : retirer un `autoComplete="off"` posé sur un champ de
saisie (il annule le défaut et laisse revenir la carte) ; un `<input>` nu prend
`autoComplete={NO_AUTOFILL}`, exporté avec `defaultAutoComplete`. Une valeur explicite (`name`,
`new-password`, `one-time-code`) gagne toujours.

## `SheetContent` : un panneau ouvert par-dessus un autre le fait reculer (15/12/2026, ticket 1246t8z9dy1)

**Nouveau** : un `Sheet` rendu dans un `SheetContent` s'ouvre par-dessus lui ; celui du dessous
recule de 32 px vers la gauche (`2xl`) par étage posé sur lui, comme un intercalaire, et porte
`data-covered="true"`. Le
voile du second l'assombrit. **À reprendre chez un consommateur** : rien ; un panneau imbriqué
existant prend l'effet tout seul. Un test qui mesure la position d'un panneau doit le faire quand
rien n'est ouvert par-dessus.

## `Trail` porte « Retour » devant le fil (15/12/2026, ticket 1246t8z9dz9)

**Change** : tout `Trail` qui a au moins un cran (donc tout `PageHeader` à `parent`) rend, sur la
même ligne, « ‹ Retour », un trait vertical doux, puis le fil. Le lien mène au DERNIER cran ; la
prop `back` donne une autre adresse, `back={false}` le retire. La ligne garde sa hauteur (20 px).
**À reprendre chez un consommateur** : retirer un bouton de retour posé à côté d'un fil, devenu
un doublon ; un test qui compte les liens d'un fil en trouve un de plus.

## `SheetBody` : deux lignes de champ se suivent à 12 px dans tous les panneaux (15/12/2026, ticket 1246t8z9by2)

**Change** : toute boîte d'un `SheetBody` (lui compris) qui empile des `FieldRow mode="input"`
(deux qui se suivent) prend `row-gap: md`, quel que soit l'écart posé par l'écran : 12 px d'une ligne à l'autre,
20 px d'une case à la suivante avec le retrait `xs` de la ligne, l'écart que Louis a choisi. Un panneau qui collait ses lignes (aucun écart) ou les serrait (`gap-xs`) s'aère ; un panneau qui
les écartait davantage (`gap-base`, `gap-lg`) se resserre à la même mesure. **À reprendre chez un
consommateur** : rien d'obligatoire ; un écart posé sur une boîte de champs ne sert plus à rien
et peut s'effacer. Une boîte de champs en `display: block` n'a pas d'écart de rangée : la passer
en `flex flex-col`.

## `announce` : un message qui reste (15/12/2026, ticket 1246t8z9bxe)

**Nouveau** : l'option `persistent` d'`announce`. Le message reste jusqu'à ce qu'on prenne son
action ou qu'on le ferme, sans délai. Pour ce qui ne se rattrape pas en relisant l'écran : la page
restée ouverte pendant une mise en production, dont l'enregistrement ne part plus avant
« Recharger ». Aucune cote ne change, rien à reprendre chez un consommateur.

## La barre de navigation passe en marine (14/12/2026, ticket 1246t8z9arb)

**Change** : les jetons `nav*` décrivent désormais une barre MARINE, comme le bandeau de myArquos
(maquette validée par Louis, « 2 · Menu marine ») : `navBg` #00234F (un peu plus foncé que la
maquette, à sa demande), `navBgHover` blanc à 8 %,
`navBorder` blanc à 14 %, `textOnNav` marine 50, `textOnNavMuted` marine 200. **`navBgActive`
change de sens** : c'était le fond blanc d'une entrée active cernée d'un filet, c'est le marine
clair (marine 600) de l'entrée active, avec son encre blanche. **Nouveau** : `textOnNavHeading`
(titres de groupe), `textOnNavActive`, `navFieldBg` / `navFieldBorder` (le champ posé dans la
barre), `navKbdBg` / `textOnNavKbd` (le ⌘K), `navDangerBg` / `navDangerBorder` / `textOnNavDanger`
(l'étiquette d'alerte au format sombre de myArquos), `navFocus` et l'utilité `focus-ring-nav`, à poser sur
la barre : tout `focus-ring` dedans prend un anneau bleu pâle (le bleu d'action n'y fait que 2,15).
**À reprendre chez un consommateur** : tout ce qui est posé sur `nav-bg` avec une encre de page
(`text-text`, `text-text-muted`, `border-border-soft`, `bg-info-bg`) devient illisible ou
déplacé ; un écran qui empruntait `bg-nav-bg` pour un gris pâle (portail, connexion) doit prendre
un autre jeton.

## `RecordTable` : une étiquette d'une colonne libre n'est plus coupée (14/12/2026, ticket 1246t8z9apx)

**Change** : le contenu d'une colonne `grow` ne se rogne plus que sur le côté (`overflow-x: clip`),
centré sur la ligne. Une étiquette (22 px) y perdait ses 4 px du bas, et une liste d'étiquettes
qui passait à la ligne y cachait tout ce qui suivait la première ligne (Paramètres › Droits et
Utilisateurs). Rien n'y passe plus à la ligne : ce qui dépasse se coupe au bord, comme un texte.
Aucune cote ne change, la hauteur d'une ligne reste la même. Rien à reprendre chez un consommateur.

## `SearchField` : le champ de recherche en ligne (14/12/2026, ticket 1246t8z9apu)

**Nouveau** : `SearchField`, le champ toujours ouvert qui filtre une colonne de gauche, une rubrique
ou la liste d'un panneau. Loupe, cadre pâle de 34 px, texte `small` : la forme du bouton
« Rechercher » du menu principal, dont le cadre est exporté (`searchFrameClass(tone)`) pour que ce bouton
le prenne au lieu de le recopier. `tone="nav"` (et `searchFrameClass('nav')`) pour une barre de
navigation : ses couleurs viennent des seuls jetons `nav*`, et suivent la barre quand elle passe en marine. Entrée (`onEnter`) et flèche bas (`onArrowDown`) quand
l'appelant les branche, Échap et une croix effacent. `searchKeyAction` porte la règle du clavier.
**À reprendre chez un consommateur** : tout `Input` de recherche dessiné à la main (loupe posée
par-dessus, texte d'attente « Chercher… ») et tout `ToolbarSearch repliable={false}` qui filtre
une rubrique passent à `SearchField`.

## Fiche : « Actions » est le seul bouton ; un bouton à texte n'a pas d'icône (14/12/2026, ticket 1246t8z99we)

**Change** : `headerActionsDefects(…, { record: true })` refuse désormais TOUT bouton à texte à côté
d'« Actions » sur une fiche (le secondaire de l'onglet, l'action seule en bleu). La règle des icônes
s'inverse : un bouton à texte n'a pas d'icône, sauf `add` (une création) et `expand` / `collapse`
(un menu) ; un bouton d'en-tête sans icône n'est plus un écart, un bouton avec une autre icône l'est.
**Nouveau** : `buttonIconDefect` et `TEXT_BUTTON_ICONS`, pour qu'un consommateur juge ses boutons
comme `HeaderActions`. `FileField compact` ne montre plus d'icône d'import (la roue reste pendant
l'envoi). **À reprendre chez un consommateur** : retirer l'icône des boutons à texte, et faire
entrer les gestes d'une fiche dans son menu « Actions ».

## `RecordTable` : un seul trait au-dessus de l'en-tête, toujours (14/12/2026, ticket 1246t8z96yh)

Changement de cote : chaque cellule d'en-tête porte un trait haut de 1 px (l'en-tête gagne
**1 px**), coloré seulement quand rien d'autre n'en tire un sur son bord (le filet posé autour du
tableau, une barre au-dessus). Rien à reprendre chez un consommateur : un écran qui pose déjà son
filet le garde, un écran qui n'en posait pas en reçoit un, et un en-tête collé en haut de la page
qui défile (la Facturation) garde le sien quand le filet de l'enveloppe est parti.

## Non publié · Les sélecteurs à onglets glissent (15/12/2026, ticket 1246t8z9byf)

**Change** : `SegmentedTabs` (web et mobile), `RecordRail` et `SubTabs` ne dessinent plus leur marque
sur le choix courant. La rangée la dessine une fois (le segment blanc, le trait de 2 px) et la fait
glisser du choix quitté au choix pris, au rythme de la barre du bas de myArquos. Coupé par
`prefers-reduced-motion` sur le web, par « Réduire les animations » sur le téléphone. **Nouveau** :
le jeton `glide` (280 ms, sortie cubique) : `duration-(--arq-duration-glissement) ease-glissement`
sur le web, `glide.duration` et `Easing.bezier(...glide.bezier)` sur le téléphone ; `SegmentedTabs
tone="marine"` (mobile), pour le bandeau marine de myArquos, et son jeton `brandBandVeil`. **À reprendre chez
un consommateur** : un sélecteur exclusif dessiné à la main (une rangée de boutons dont un seul est
« actif ») passe à `SegmentedTabs` ou `SubTabs` ; un test qui cherchait le fond blanc ou le trait SUR
l'onglet courant le trouve désormais sur `[data-role="segment-glissant"]` ou
`[data-role="trait-glissant"]`.

## Non publié · Dépannage : « En attente d'acceptation », et « Accepté » au lieu de « En route »

Louis, 14/12/2026 (ticket 1246t8z97z2, demandé par Sachot). **Nouveau** : le statut
`serviceCall.awaitingAcceptance` (« En attente d'acceptation », bleu ; au portail « Technicien
désigné »), code `a_accepter`. **Change** : `onTheWay` se dit « Accepté » (au portail, toujours
« Technicien en route »). **À reprendre chez l'appelant** : `a_accepter` n'existe pas en base, il
se déduit de `en_route` et de l'acceptation ; un écran qui passe le code brut `en_route` d'un
dépannage pas encore accepté dira « Accepté » à tort.

## `MenuSub` : une entrée qui ouvre un sous-menu (14/12/2026, ticket 1246t8z90pj)

**Nouveau**, rien ne change pour l'existant : `MenuSub` (menu.web), une entrée de menu à chevron
qui ouvre ses variantes à côté, à gauche par défaut. Le menu « Actions » de la fiche équipement
y range « Exporter » › Excel, CSV, PDF, Photos.

## `Timeline` : un seul format de ligne (14/12/2026, ticket 1246t8z95mp)

Rupture, sur maquette choisie par Louis. Chaque étape est une ligne : la nature, le nom en
bleu, **`status` en mot gris à droite, sur TOUS les états** (il ne s'affichait que sur l'étape
en cours, en pastille), et **`detail` dessous, sur tous les états**, en orange si `alert`.
Trois pastilles (pleine grise, anneau bleu, creuse) au lieu de cinq teintes ; l'étape `here`
est une bande bleu pâle aérée, sans son nom ni « · cette fiche » (`hereLabel` n'est plus que
dit au lecteur d'écran).

À reprendre chez un consommateur :
- `TimelineStep.note` disparaît : l'état passe en `status` (un mot), ce qui suit en `detail` ;
- `TimelineItem.note` devient `status` ; un élément abandonné prend `dropped` ;
- `status` est du TEXTE : un `StatusBadge` ou un `Badge` passé là redonnerait la pastille de
  couleur que la règle retire ;
- `name` ne porte plus de « n° » : le numéro seul.

Ajout, le même jour : **`orientation="horizontal"`**, une étape par colonne (au plus 18 rem), pour une zone large. Le retrait de la bande de l'étape `here` passe à `md` (12 px) : à `sm`, Louis la trouvait collée au contenu.

Puis, le même jour : **la bande bleu pâle de l'étape `here` est retirée** (Louis : « j'aime pas le fond bleu de l'étape en cours »). L'étape qu'on regarde reste en gras, sans son nom.

## `Timeline` : ce qui vit dans une étape, en petites lignes sous elle (14/12/2026, ticket 1246t8z95gx)

Ajout. **`TimelineStep.items`** (`TimelineItem[]` : `key`, `label`, `name`, `href`, `note`) pose
sous une étape une petite ligne grise par pièce qui en fait partie, sans pastille, quel que soit
l'état : « Devis n° 20592 · accepté » sous l'affaire. Rien à monter : une étape sans `items` se
rend comme avant.

## `HeaderActions` : le contexte de la page ne compte pas comme un bouton (14/12/2026, ticket 1246t8z94y8)

Un contrôle posé dans un élément `data-header-context` (l'agence d'une page de réglages, « Agence :
Nantes 5 », quand aucune barre d'outils ne la porte) n'entre plus dans la règle des boutons
d'en-tête : il dit OÙ l'on est, il n'agit pas sur l'objet. Rien à monter : un en-tête sans cet
attribut se mesure comme avant.

## `Toast` : un succès en vert, un échec en rouge (13/12/2026, ticket 1246t8z94xx)

Ajout. **`ToastTone`** gagne `success` : la paire `success-bg` / `on-success-bg` et le glyphe
`compliant`. `error` passe sur la paire `danger-bg` / `on-danger-bg` avec le glyphe `warning`
(il était sombre comme le reste). `info`, le défaut, reste sombre et neutre, avec le glyphe
`info`. Un message long reste plus longtemps (une seconde plus 50 ms par signe, 8 s au plus).
Chaque bandeau porte `data-tone`.

À reprendre chez un consommateur : tout `announce` qui dit qu'un geste a RÉUSSI passe
`{ tone: 'success' }` ; un `Banner` qui annonce un geste qui vient de réussir ou d'échouer
(« … enregistrée », « Impossible de … ») devient un `Toast` du même ton. Un `Banner` garde ce
qui DURE (un état de la page) et le refus à lire pour corriger un formulaire.

## `FieldRow info` et `InfoTip` : l'aide d'un champ en bulle (13/12/2026, ticket 1246t8z94wh)

Ajout. **`FieldRow info`** (lecture et `mode="input"`, web et natif) pose une icône d'info à
droite du libellé ; au survol, au focus clavier, au clic ou au toucher, une bulle sombre dit
l'aide. **`InfoTip`** est la pièce seule, pour un titre. `hint` reste, mais pour un ÉTAT sous le
champ seulement (« Préavis plus court que le contrat ») : une explication passe en `info`.

À reprendre chez un consommateur : toute phrase d'aide posée sous un champ (`hint`, un `<p>`
gris sous un `FieldRow`, une ligne d'aide d'un panneau) passe en `info` sur le libellé.

## `Select` : la liste ne dépasse jamais l'écran (09/12/2026)

La liste d'un `Select` (mode `popper`) prend au plus la hauteur qui reste du côté où elle
s'ouvre, et défile au-delà. Sur un écran bas, elle sortait par le haut et ses premières
entrées ne se cliquaient pas (« Panne » du type de demande, chez ASCAUM). Rien à reprendre.

`PopoverContent` suit la même règle : un menu (Actions, Exporter), un combobox ou une fenêtre
flottante prend au plus la hauteur disponible et défile au-delà. Le menu Actions d'une fiche
Équipement finissait à 467 px sur un écran de 420.

## En-tête : chaque bouton porte une icône qui dit son geste (09/12/2026, ticket 1246t8z8pyt)

Louis défait la règle du 12/11/2026 : `HEADER_ACTIONS` ne retire plus aucune icône (la classe
reste exportée, vide), et **`headerActionsDefects` refuse un bouton à texte sans icône**
(`HeaderControl.icon`, lu au rendu par `readHeaderControls` : le rôle du glyphe visible, `null`
sans glyphe). Le « + » (`add`) dit une création et seulement elle ; un autre geste prend le rôle
qui le dit. Le menu « Actions » garde son chevron, un outil son glyphe.

À reprendre chez un consommateur : tout bouton à texte posé dans un en-tête (`PageHeader.actions`,
`HeaderActions`) reçoit une `Icon` ; sans elle, la console le dit hors production. Les icônes que
l'ancienne règle masquait REPARAISSENT : relire qu'elles disent bien le geste.

## `MenuLabel` et l'icône `excel` (09/12/2026, ticket 1246t8z8pza)

Ajout, rien ne casse. **`MenuLabel`** titre un groupe d'entrées de menu (« Visites », « Registre
de sécurité » dans « Exporter »). Le rôle d'icône **`excel`** (`FileXls`) dit un classeur `.xlsx`,
à côté de `csv` et `pdf` : les trois formats d'export.

## `RecordTable` : une seule taille de texte dans les lignes (09/12/2026)

Les lignes écrivent en `text-description` (13 px) ; une cellule qui demandait `text-small`
(14 px) sortait d'un pixel au-dessus de ses voisines (date, numéro d'équipement des Visites).
Dans le `tbody`, `text-small` prend désormais la taille du tableau ; graisse et couleur restent
celles de la cellule. Rien à reprendre chez l'appelant.

## `TwoLineCell` : une cellule à deux lignes, nom et adresse (09/12/2026, ticket 1246t8z8nad)

Ajout, rien ne casse. **`TwoLineCell`** (`primary`, `secondary`) rend une cellule de
`RecordTable` ou de `SectionTable` sur deux lignes : la principale à l'encre de la ligne, la
seconde en `text-caption` grise, chacune tronquée et entière au survol. **`twoLines`** (logique)
dit la règle : un premier absent cède sa place au second, sans ligne vide. À reprendre chez
l'appelant : une colonne Immeuble qui recolle le nom et l'adresse (« nom · adresse ») ou qui
écrit l'adresse à défaut du nom passe par `TwoLineCell primary={nom} secondary={adresse}`.


## `RecordColumn.href` : l'objet lié d'une cellule mène à sa fiche (09/12/2026, ticket 1246t8z8naf)

- **`RecordColumn` prend `href: (row) => string | null`** et **`RecordTable` prend `link`** (le
  `Link` du routeur, `'a'` à défaut). La cellule devient un lien discret : couleur du texte,
  soulignement au survol, anneau de focus ; son clic ne remonte pas à la ligne.
- **`QUIET_LINK`** exporté : les classes de ce lien discret, pour un lien de cellule qu'un
  appelant dessine encore lui-même.

À faire chez un consommateur : rien n'est cassé. Un lien de cellule dessiné à la main
(`Link` + `stopPropagation` + `hover:underline`) peut passer par `href` sur sa colonne.

## `HeaderActions record` : sur une fiche, « Actions » est le bleu (09/12/2026, ticket 1246t8z8mg4)

- **`HeaderActions` prend `record`** : l'en-tête d'une fiche le pose, et la mesure y refuse tout bleu
  à côté d'« Actions » et un « Actions » en contour. L'étape suivante devient la première entrée du
  menu. `PageHeader` (les listes) ne le pose pas : la création y reste le bleu.
- **`menuIconsDefect(entries)`** : un menu « Actions » dont une entrée porte une icône (le menu est
  en texte seul). Exporté pour le menu d'actions de l'application, qui le dit en console hors
  production. `MenuItem` garde sa prop `icon` pour les autres menus, et prend `gutter={false}`
  pour une entrée en texte seul, sans place gardée pour l'icône.

## `HeaderActions` : la rangée d'actions d'un en-tête, mesurée (09/12/2026, ticket 1246t8z8mg4)

- **`Button` porte `data-variant`** (`default`, `outline`…) à côté de `data-size`. Rien ne
  change au rendu ; la mesure de l'en-tête lit la variante sans relire les classes.
- **`HeaderActions`** est le conteneur de la rangée d'actions (`data-actions-en-tete`,
  `HEADER_ACTIONS`) ; `PageHeader` le prend. Hors production, il mesure la rangée et dit en
  console un écart à la règle : au plus un secondaire, au plus un bleu, tout à droite, aucun
  geste qui détruit en bouton. Un en-tête d'écran qui pose sa rangée lui-même le prend aussi.
- **`MENU_CONTENT` grandit avec son contenu** : 224 px au moins (comme avant), 320 px au plus.
  Une entrée longue ne se coupe plus à 224 px.
- **`headerActionsDefects`, `headerControlKind`, `readHeaderControls`** exportés, pour qu'un
  test d'application juge comme lui.

À faire chez un consommateur : une rangée qui montrait deux boutons secondaires, ou une
suppression en bouton, parle désormais en console. Ranger le geste dans « Actions ».

## `ListRow` sans icône ni filet (09/12/2026, ticket 1246t8z8h9z)

**Retiré** : les props `icon` et `tone` de `ListRow` (Louis : l'icône de gauche « ça ne sert
pas à grand chose »), et le filet entre deux lignes d'une Liste (« il y a trop de lignes […] ça
complique la lecture ») : le seul filet d'une rubrique est celui de son titre. Les lignes se
séparent par leur espace (`py-sm`), le fond de survol reste. **À reprendre chez l'appelant** :
retirer `icon` et `tone` des `ListRow`, et tout filet posé entre deux lignes ou deux champs
d'une rubrique ; seul un Tableau garde ses traits de ligne.

## Squelettes de fiche au format des rubriques (09/12/2026, ticket 1246t8z8h9z)

`SectionSkeleton` (un squelette par format : Indicateurs, Champs, Liste, Tableau, Galerie)
et `RecordSkeleton` (des rubriques empilées, 32 px entre deux). `RecordZone` occupée les
montre à la place de ses deux grands blocs arrondis. Une app remplace ses blocs
`h-24 rounded-block` de fiche par `RecordSkeleton sections={[…]}`. Aucune API retirée.

## Quatre formats de rubrique de fiche (09/12/2026, ticket 1246t8z8h9z)

Ajouts, rien ne casse. `IndicatorsSection` et `Indicator`, `FieldsSection`, `ListSection`,
`ListRows` et `ListRow`, `GallerySection` ; `RecordSection` prend `format` et pose
`data-format` ; `SectionTable` pose `data-slot="record-section"` et `data-format="table"` sur
sa rubrique (et `aria-label` quand le titre est un texte). Le type `SectionProps` est exporté.
Une application qui veut tenir la règle « quatre formats et rien d'autre » vérifie que toute
rubrique de fiche porte `data-format`.

## Non publié · `RecordSection` et `FieldColumns` : une fiche sans carte

Louis, 09/12/2026 (ticket 1246t8z8h9z) : « On enlève la notion de carte ». **Nouveau** :
`RecordSection` (titre au niveau de la colonne, filet `border-soft` dessous, geste à droite,
`SECTION_RULE`) et `FieldColumns` / `FIELD_COLUMNS` (lignes de champs en colonnes CSS d'au
moins 340 px, écart de 64 px, jamais coupées, sans filet entre elles ; `FIELD_COLUMNS_NARROW`
pour une colonne étroite). **Change de rôle** : `Surface`, `FieldSurface`, `SURFACE_TABLE`,
`Group` et `SurfaceFooter` ne servent plus dans une fiche, seulement aux tuiles hors fiche
(tableau de bord, portail, accès) ; ils seront retirés quand plus rien ne s'en servira.
**À reprendre chez l'appelant** : une rubrique de fiche prend `RecordSection` ; ses champs
`FieldColumns` ; un tableau posé dans une carte passe à plat sous le titre ; les pieds
« Afficher N champs vides » et les liens « N à renseigner » cèdent à un bouton unique « Tout
afficher » / « Masquer les vides » porté par la fiche. **Une cote à vérifier** : la colonne
du libellé passe de 200 px (`FIELD_ROWS`) à 190 px, celle de `FieldRow`.

**`SectionTable` change de titre** : plus en `title` (18 px) mais au niveau des titres de la
colonne (`GROUP_TITLE`), geste à droite, et le haut du tableau sert de filet sous le titre.
**Aucun décompte** à côté d'un titre de rubrique, tableaux compris (« Contrats 4 » devient
« Contrats ») : `count` reste accepté et ignoré. Aucune phrase d'explication de l'interface
sur une fiche (« Pointillés : un clic corrige la valeur ») : l'aspect d'une valeur se lit seul.

**Nouveau** : `RecordRail subEnd`, un geste au bout de la seconde rangée d'onglets (le bouton
« Tout afficher » des champs vides) ; sans seconde rangée, au bout de la principale, avant `fin`.
Deux rôles d'icône : `showEmpty` (œil) et `hideEmpty` (œil barré), web et mobile.

**`GROUP_TITLE` passe à l'encre principale**, 14 px, graisse 600 (`text-small-bold text-text`) :
tout titre de rubrique, de groupe et de `SectionTable`, colonne de droite comprise.

`FieldRow` (lecture, web) porte `data-empty` quand sa valeur est vide : une fiche qui masque
ses vides le lit, sans rien changer à l'appelant.

## Non publié · `FieldRow` : l'état « saisie », le bleu d'un autre objet, « Ajouter »

Louis, 09/12/2026 (1246t8z8h34). **Nouveau** : `FieldRow mode="input"` (`FieldRowInputProps`),
le champ OUVERT d'un panneau sur la grille de la fiche — libellé à gauche sur 190 px, le
contrôle en enfant, `htmlFor`, `required`, `error`, `hint` ; `href` et `onOpen` en lecture,
pour une valeur qui est un autre objet (en `primary`, un clic l'ouvre) ; `ADD` et
`emptyText(editable)` dans la logique ; `scripts/check-champs.mjs`, le garde du libellé
au-dessus. **Change** : une valeur vide qui se corrige dit « Ajouter » au lieu de « Non
renseigné » (web et natif) ; un test qui cherchait « Non renseigné » sur une ligne
corrigible cherche « Ajouter ». **À reprendre chez l'appelant** : tout libellé posé
au-dessus de son champ (`<Label>` dans une colonne) devient `FieldRow mode="input"`.

## Non publié · `MultiFilter`, un filtre de liste à cases à cocher

Quentin, 11/12/2026 (Cockpit, tous les tableaux). **Nouveau** : `MultiFilter`, une gâchette au
format de `SelectTrigger size="sm"` et une case à cocher par valeur ; rien de coché = tout montrer,
recherche au-delà de douze valeurs. `matchesFilter(values, valeur)` dit si une ligne passe.
Rien ne change pour l'existant.

## Non publié · `SheetContent size="double"`, deux formulaires côte à côte

Quentin, 08/12/2026 (back-office, pop-ups des composants d'un relevé). **Nouveau** : la largeur
`panelDouble` (1400, `w-panel-double`) et `SheetContent size="double"`, pour un panneau qui pose
deux formulaires côte à côte, chacun avec ses photos. Bornée par l'écran comme les deux autres.
Rien ne change pour l'existant.

## Non publié · `Timeline`, la frise du parcours, et le statut « À faire » d'une facture

Ticket 1246t8z7nv7, 03/12/2026. **Nouveau** : `Timeline`, une liste ordonnée d'étapes (faite, en
cours, à venir, abandonnée, fin), chacune avec sa nature, son nom en lien (`link` pour le `Link`
de Next), la mention « cette fiche » sur la fiche ouverte, un statut et une ligne de détail
(`alert` la passe en teinte d'avertissement). Sans nom, la nature porte le lien. Le trait entre
deux étapes prend la bordure marquée, déclarée `bordure: frise` à `check-bordures`. **Nouveau
statut** : `invoice.toBill` (« À faire », ton avertissement), alias `a_faire`. Rien ne change
pour l'existant.

## Non publié · `SheetFooter` range ses boutons à droite

Louis, 02/12/2026 (1246t8z7g5t). **Change** : le pied d'un panneau passe de `justify-between` à
`justify-end` ; « Annuler » et l'action se groupent à droite, le bleu en dernier. **À reprendre
chez l'appelant** : un geste à part (Supprimer, Retirer…) ou un texte d'état posé avant les
boutons prend `mr-auto` pour rester à gauche ; un pied qui forçait `justify-between` le retire.

## Non publié · Une seule ombre de carte, sans bordure, et la tête de carte à marges égales

Louis, 02/12/2026 : le blanc sur blanc ne ressortait pas, sans vouloir de fond gris. **Change** :
`shadow-surface` passe à quatre couches teintées du marine, un peu plus présentes ; `Card`,
`AccordionItem`, `StatTile` et `DataTable` perdent leur bordure et prennent cette ombre.
`CardHeader` centre ses enfants (`items-center`, il les alignait sur la ligne de base) ; ses
marges ne bougent pas, `px-base py-md`, qui se lisent égales à l'œil. **Nouveau** :
`CardActions`, les gestes d'une tête de carte, rentrés dans la ligne du titre. **À reprendre
chez l'appelant** : toute carte dessinée à la main (`rounded-block border border-border-soft …
shadow-block`) devient `rounded-block bg-bg shadow-surface`, sans bordure ; `shadow-block`
n'est plus porté par aucun composant.

## Non publié · Les graphiques (`Chart`) et les teintes de série

Tableau de bord à composer, 01/12/2026 (ticket 1246t8z6ytj, décision 0160 de la web). **Nouveau** :
`ChartBars` (colonnes ou barres couchées, empilées ou non), `ChartLine`, `ChartShare`,
`ChartPivot`, `ChartRanking`, `KeyFigure` et `ChartLegend`, dont chaque marque porte son `href`
et se rend en lien (`linkAs` pour le `Link` de Next), avec une bulle au survol et au focus. Huit
jetons de couleur : `chart1` à `chart6`, `chartComparison`, `chartGrid`. Rien ne change pour
l'existant ; **à reprendre chez l'appelant** : les barres dessinées en `div` des tableaux de bord
prennent ces composants.

## Non publié · `SegmentedTabs fit="content"` : quatre segments sur un téléphone

« Ma journée » de myArquos, 16/11/2026 (Louis : Aujourd'hui · En retard · Autour · Lots). En
parts égales, « Aujourd'hui » et « En retard 66 » se coupaient pendant que « Lots 6 » gardait du
vide. **Nouveau** : la prop `fit` (`equal` par défaut, ou `content`, web et mobile) ; en
`content`, chaque segment part de la largeur de son texte et le reste se partage. Rien à faire
chez l'appelant : le défaut ne change pas.

## Non publié · `TABLE_HEAD`, et les menus de formulaire en graisse 400

Balayage d'uniformité du 15/11/2026 (Louis : « il faut vérifier partout »). **Nouveau** :
`TABLE_HEAD` (`text-caption font-medium text-text-muted`), le texte d'un en-tête de colonne,
lu par `RecordTable` ; un tableau dessiné par l'appelant le prend plutôt que de recomposer un
préréglage. **Change** : `SelectTrigger size="md"` et le champ de `Combobox` passent de la
graisse 500 à 400, celle d'`Input` ; `size="sm"`, posé parmi les boutons, garde la leur.
**À reprendre chez l'appelant** : les en-têtes de colonne et les titres de bloc dessinés à la
main (`TABLE_HEAD`, `GROUP_TITLE`), et les totaux sous un tableau, à la taille de ses cellules.

## Non publié · `FIELD_PAIR` : une paire libellé / valeur à l'échelle de la colonne d'informations

Louis, 14/11/2026 : « les libellés au centre semblent plus gros que ceux de droite […]
Uniformise. Je préfère le format de la partie droite, en taille ». **Nouveau** : `FIELD_PAIR`
(`label`, `value`, `row`), exporté par `@arquos/design-system/web` depuis un module sans
`'use client'`. **Changent de cote** : `FieldRow`, libellé et valeur en 13 px graisse 400 (la
valeur était en 14 px graisse 500), ligne de 32 px à une ligne seule (elle en faisait 38) ; les
lignes d'une carte de champs (`FIELD_ROWS`) passent du retrait de 10 px à la ligne de 32 px.
`FieldRow` porte `data-slot="field-row"`, `DetailRow` `data-slot="detail-row"`. **À reprendre
chez l'appelant** : toute paire libellé / valeur dessinée à la main prend `FIELD_PAIR`.

## Non publié · L'en-tête d'un panneau à la hauteur du bandeau de tête

`SheetHeader` et l'en-tête de `Drawer` font au moins `--arq-bandeau-tete` (60 px, bordure
comprise), contenu centré : leur filet tombe au pixel de celui d'une liste (Louis, 14/11/2026).
Ils faisaient 61 px. Rien à faire chez l'appelant, sauf retirer une hauteur ou un rembourrage
qu'il aurait posé sur `SheetHeader`.

## Non publié · Les contrôles de saisie à la taille du bouton : 28 px, texte de 12 px

Louis, 14/11/2026 : « tous les inputs sont un peu gros par rapport au reste de l'application,
les boutons, les textes ». **Changent de cote** : `Input`, `PasswordInput`, `SelectTrigger`
`size="md"` (le défaut), `Combobox`, `DateField`, `ColorField` et l'éditeur de `FieldRow`
passent de 32 px en 14 px (`controlHeight.md`, `small`) à **28 px en 12 px**
(`controlHeight.sm`, `caption`), la taille du `Button` par défaut ; `Textarea` passe en 12 px.
La prop `size` de `DateField` est sans effet (dépréciée). **À reprendre chez l'appelant** :
toute cote recopiée de l'ancien champ (un déclencheur dessiné à la main à côté d'un `Input`,
une hauteur de ligne de formulaire, un calcul sur `--arq-control-md`) passe à
`--arq-control-sm` et `text-caption`. Un champ plus grand voulu quelque part se déclare chez
l'appelant, avec sa raison.

## Non publié · `PAGE_TITLE` : un seul format de titre d'écran

Louis, 14/11/2026 : « que toutes les pages aient le même format de titre. Y compris les pages
de paramètres ». **Nouveau** : `PAGE_TITLE` (`text-headline text-brand`), exporté par
`@arquos/design-system/web` depuis un module sans `'use client'` (une page serveur peut
l'importer par `@arquos/design-system/components/_lib/page-title.ts`). Le `h1` de `PageHeader`
le lit ; rendu identique. **À reprendre chez l'appelant** : tout `h1` écrit à la main prend
`PAGE_TITLE` et rien d'autre en classe de texte ; le nom d'une fiche quitte `IDENTIFIER`
(graisse 500) pour `PAGE_TITLE` (700).

## Non publié · Une seule police, DM Sans : plus de DM Mono

Louis, 14/11/2026 : « arrêter d'utiliser la police DM Mono, n'utiliser que la police DM Sans ».
**`IDENTIFIER` vaut `font-medium tabular-nums`** : DM Sans 500, chiffres de même largeur ;
rien à faire chez l'appelant qui l'emploie. **Retirés** : `fontFamilyMono`,
`fontFamilyMonoNative`, `--arq-font-mono`, l'entrée `fontFamilyMono` de `tokens.json`, et la
prop `mono` du `Text` natif. Le thème Tailwind pose `--font-mono: initial` (la classe
`font-mono` ne produit plus rien, celle du design system comme celle de Tailwind) et
`--default-mono-font-family: var(--font-sans)` (code, pre, kbd et samp en DM Sans).
**À reprendre chez l'appelant** : retirer ses `font-mono` (un chiffre à aligner prend
`tabular-nums`) et le chargement de DM Mono (`next/font`, `@expo-google-fonts/dm-mono`) ; un
appelant qui veut garder une mono à lui la redéclare dans son propre `@theme`, après l'import,
comme le fait déjà le back-office. La cellule d'identité de `RecordTable` ne remet plus
d'approche ni de famille à une absence : elle n'a plus rien à défaire.


## Non publié · `EmptyState` : `hint` obligatoire, et la cellule d'identité tient la graisse 500

**`hint` devient obligatoire** dans le type web d'`EmptyState` (Louis, 14/11/2026 : un petit
texte sur chaque état vide). **À reprendre chez l'appelant** : tout `EmptyState` sans `hint` ne
compile plus ; lui écrire la ligne qui dit ce qui apparaîtra ici ou comment en ajouter. Le natif
ne change pas.

**La cellule d'identité de `RecordTable` ramène à 500 toute graisse plus forte** de ce que
l'appelant y rend (`font-semibold`, `font-bold`) : DM Mono n'est dessinée que jusqu'à 500, et un
600 demandé était un faux gras. Rien à faire chez l'appelant ; ses `font-semibold` d'identité
deviennent inutiles. Le compteur de `SegmentedTabs` reste aussi à 500 dans le segment courant.

## Non publié · Trois rôles d'icône : `merge`, `newVersion`, `moveTo`

**`merge`** (Phosphor `ArrowsMerge`) réunit deux objets en un seul
(« Fusionner l'équipement ») : le contraire exact de `split`. **`newVersion`**
(`FileArrowUp`) dépose une version neuve d'un document déjà là ; pas `import`,
qui nomme l'écran des imports. **`moveTo`** (`FolderOpen`) range ailleurs
(« Déplacer » vers une autre rubrique) ; `folder` fermé reste l'objet dossier.
Rien à faire chez l'appelant ; les entrées de menu qui restaient nues les
prennent.

## Non publié (branche design-cartes) · DM Mono pour les codes seulement, chargements dessinés, menus

`RecordTable` n'applique plus `IDENTIFIER` à toute identité : seulement avec `identity.mono`
(un code). **À reprendre chez l'appelant** : poser `mono` sur les identités qui sont des codes.
Nouveaux : `Button loading`, `AlertDialogAction loading`, `FileField loading`, `SkeletonRows`,
`MenuItem`, `MenuSeparator`, `MENU_CONTENT`. `Sheet` et `Drawer` : filet de 1 px et ombre
légère, titre 600, croix fantôme.

## Non publié (branche design-cartes) · `TableFooter`, et le total quitte le titre

Nouveau : `TableFooter`, le pied d'un tableau (40 px, `--arq-control-lg`) : pagination
« ‹ 1 / 34 › » à gauche, total au centre, « 25 par page » à droite. `PageHeader` ignore
désormais `count` (gardé dans le type, posé en `data-compte`). **À reprendre chez
l'appelant** : le total d'une liste passe dans `TableFooter summary` ; un test qui lisait le
compte à côté du titre le lit dans le pied.

## Non publié (branche design-cartes) · Les menus : un seul contour, entrées de 28 px

`PopoverContent` et `SelectContent` perdent leur `border` : l'anneau de `shadow-pop` suffit (un
double trait se voyait). À la densité d'un menu (`Command size="sm"`, `Combobox`), une entrée
fait 28 px en 13 px, la loupe 14 px ; les bornes de liste suivent (260 et 316 px). **À reprendre
chez l'appelant** : une borne de hauteur calculée sur l'ancienne entrée de 24 px.

## Non publié (branche design-cartes) · La colonne d'informations (`RecordZone aside`)

Nouveau : `RecordZone` accepte `aside` (la colonne de 340 px à droite) ; `DetailGroup`,
`DetailRow` et `DETAIL_FIELD_ROWS` composent son contenu en lignes. Rien ne change sans `aside`.

## Non publié (branche design-cartes) · `IDENTIFIER`, l'identifiant en DM Mono

Nouveau : la classe `IDENTIFIER` (DM Mono, 500, approche resserrée). `RecordTable` la pose sur
toute colonne d'identité (le `mono` de l'identité est ignoré) ; une précision en `text-small` ou
`text-caption` dans la cellule reste en DM Sans. **À reprendre chez l'appelant** : le nom d'une
fiche et les cartes d'identité prennent `IDENTIFIER` ; l'app doit charger DM Mono 500.

## Non publié (branche design-cartes) · Onglets sans compte, trait de 2 px, focus au clavier

`RecordRail` et `SubTabs` n'affichent plus de compte (le `count` est ignoré) ; le trait de
l'onglet actif n'est plus rogné à 1 px par la rangée qui défile ; le focus est un anneau fin
dans l'onglet, au clavier seulement (Louis, 12/11/2026). **À reprendre chez l'appelant** : un
test qui cherchait le compte dans un onglet (« Notes 3 »).

## Non publié (branche design-cartes) · `SubTabs`, la barre d'onglets secondaire

Nouveau : une rangée qui fait choisir UNE vue parmi plusieurs (sélection exclusive) est une
barre d'onglets secondaire, du dessin des sous-rubriques de `RecordRail`, et non des
`FilterChips` ni des boutons (Louis, 12/11/2026). **À reprendre chez l'appelant** : toute rangée
de pastilles ou de `SegmentedTabs` à sélection exclusive qui change la vue d'un contenu.

## Non publié (branche design-cartes) · `FieldSurface flat`, le bloc de champs seul

Nouveau : `flat` pose les lignes d'une `FieldSurface` à plat (sans ombre, sans retrait de
côté, entre deux filets), pour une rubrique qui n'a qu'un bloc de champs. Rien à faire
chez l'appelant qui ne s'en sert pas.

## Non publié (branche design-cartes) · La densité et la page en cartes façon Supabase

Validé par Louis le 12/11/2026 sur la fiche Équipement. Ce qui change sans rien à faire :
l'échelle de texte (corps 14, sous-titre 16, titre 18, nom de fiche et titre de liste 20,
nouvelle taille `description` 13), l'arrondi `block` (8), l'ombre `pop` des fenêtres, le fond
`navBg` ; `Button` à 28 px et 12 px (le secondaire contouré d'une ombre), `Badge` et `Tag`
d'une seule forme (22 px, arrondi 6), `IconButton` 28 × 28, `SegmentedTabs`, `FilterChips` et
la barre d'outils à la hauteur des boutons, `Label` à 13 px, `RecordTable` à 13 px et en-tête
blanc, `RecordRail` blanc avec des sous-onglets du dessin des onglets (plus de pastilles) et
des chevrons de débordement, `EmptyState` centré (les deux densités), `Sheet` sans arrondi,
boîte de dialogue et palette à 12 px.

À faire chez l'appelant : retirer toute surcharge de ces dessins ; une page qui empile des
blocs prend `Surface`/`FieldSurface`/`Group` (nouveaux), une rubrique qui n'est qu'un tableau
reste à plat. Une cote recopiée d'ici dans un calcul (hauteur d'entrée, de bouton) est à revoir.

## Non publié · `SectionTable` : 24 px sous les onglets

Le titre d'un `SectionTable` tombe à 24 px (`pt-xl`) du haut de la zone, et non plus 20
(Thomas, 10/11/2026 : « mets 24 de partout »). Une rubrique dessinée à la main sous une
barre d'onglets prend le même `pt-xl` ; voir « Composer une page » dans `CLAUDE.md`.
Il devient aussi son propre conteneur (`@container w-full`) : ses boutons passent enfin à droite
du titre sur grand écran, même quand la page autour ne déclare pas de conteneur.

## Non publié · `FieldRow` : `tone`, une valeur d'état en pastille

Nouveau (Thomas, 04/11/2026) : `tone="success" | "warning" | "danger"` dessine la VALEUR
en pastille (« Conforme », « À vérifier »), toujours cliquable pour se corriger. Ignoré quand
la valeur est vide. Rien à faire chez l'appelant.

## Non publié · `FlatSurfaces`, les blocs à plat à la Attio

Nouveau (Thomas et Louis, 04/11/2026) : dans un `<FlatSurfaces>`, `Card`,
`AccordionItem` et `DataTable` perdent cadre, fond et ombre ; un filet en tête de
chaque bloc les sépare, et déborde de `spacing.base` de part et d'autre pour que le
titre du bloc tombe sur la verticale de la page et que deux blocs voisins (écart
sous 32 px) joignent leurs filets. La tête d'une `Card` perd son filet, son titre
passe au corps `body` semi-gras. Hors de la zone, rien ne change. Un conteneur
dessiné à la main (`rounded-block border … shadow-block`) n'en sait rien : le reprendre.

## Non publié · `shadow.ring`, l'ombre « anneau »

Nouveau jeton (Thomas, 04/11/2026) : `0 0 0 1px` d'ombre bleu nuit à 8 %, puis un halo de
8 px à 7 %. Un bloc blanc sur fond blanc ressort sans filet ; à poser à la place de
`border border-border-soft shadow-block` (`border-0 shadow-ring`). Rien d'autre ne change.

## Non publié · Les rubriques d'une fiche en rangée sous l'en-tête (`RecordRail`)

Thomas, 04/11/2026 : tous les menus de page passent à l'horizontale, comme les
onglets d'une fiche Intercom ou Linear. `RecordLayout` n'a plus deux colonnes :
`RecordRail` est une rangée d'onglets sous l'en-tête (40 px, filet dessous),
la zone prend toute la largeur. Mêmes props, même `NavItem` : rien à changer
chez l'appelant. Ce qui change à l'écran :

- la recherche de champ (`recherche`) est une loupe au bout de la rangée, et
  non plus un champ de 284 px ;
- une entrée à `children` ne se déplie plus : son onglet s'allume quand on est
  chez elle ou chez l'un des siens, et les enfants se lisent en pastilles dans
  une seconde rangée, sur le gris de la surface ;
- plus de variante « étroite » : la rangée défile de côté à toute largeur ;
- `RecordRailSkeleton` est une rangée, à la même hauteur.

Les tests qui cherchaient le rail par `[data-role="defilement-du-rail"]` le
trouvent toujours : c'est la rangée qui le porte. Ceux qui mesuraient sa
largeur ou son défilement vertical sont à relire.

## Non publié · Les boutons et les contrôles à la Intercom : 6 px d'angle, 32 px de haut

Thomas, 04/11/2026, relevé sur Refero (écrans de l'app Intercom : réglages,
canaux, questionnaire d'accueil) : angles nettement arrondis, boutons bas, 14 px
semi-gras, marges serrées. Les teintes restent celles d'Arquos. Ce qui change :

- `radius.control` passe de 4 à 6 px. Les blocs gardent 4 px.
- `controlHeight` descend : `sm` 28, `md` 32, `lg` 40 (au lieu de 30, 36, 44).
  Tout ce qui s'écrit `h-(--arq-control-md)` suit de lui-même : boutons, boutons
  d'icône, champs, sélecteurs, barres d'outils, ligne de titre. `Input`,
  `Toolbar` et `PasswordInput` écrivaient `h-9` : ils lisent le jeton.
- `Button` : marges intérieures 12 px (`px-md`), 8 pour `sm`, 16 pour `lg`.
- **Le mobile ne bouge pas** : il lit `touchHeight` (36 / 44), nouveau jeton,
  tenu par la cible tactile. `controlHeight` est l'échelle du web.

**À reprendre chez l'appelant** : toute hauteur de 36 écrite à la main pour
s'aligner sur un bouton (`h-9`, `size-9`, `h-[36px]`) passe à
`h-(--arq-control-md)` ; sinon elle dépasse de 4 px. Un cercle d'avatar en
`size-9` n'est pas concerné.

## Non publié · les flèches de `PhotoViewer` sont fixes

Elles étaient posées de part et d'autre de la photo, donc suivaient sa largeur :
d'un format à l'autre, le bouton changeait de place (Louis, 02/11/2026). Elles
sont ancrées aux bords de l'écran, au milieu de sa hauteur. Rien à faire chez
l'appelant.

## Non publié · `DateField` dit au formulaire qu'il refuse sa frappe (`onRefus`)

`onValue` rend `null` pour un champ vidé comme pour une frappe refusée (date
impossible, inachevée, hors bornes) : un formulaire qui enregistre une date
FACULTATIVE effaçait donc en silence « 31/02/2026 » (audit ergonomie du
29/10/2026 d'Arquos web). Le nouveau rappel `onRefus(refus | null)` remonte la
raison dès la frappe, et `null` quand le champ n'a plus rien à reprocher ou
disparaît. **À reprendre chez l'appelant** : tout formulaire qui enregistre une
date facultative refuse d'enregistrer tant qu'un de ses champs de date refuse.

## Non publié · `SheetFooter` passe à la ligne au lieu de déborder

Deux boutons trop larges pour un téléphone (375 px) sortaient du panneau par la
droite : le pied passe à la ligne (`flex-wrap`). Rien à faire chez l'appelant.

## Non publié · `FieldRow` : « Annuler » en `outline`, et plus aucun tiret long affiché

Le bouton « Annuler » de l'éditeur en place (menu, saisie, date) était en
`secondary`, le bleu pâle qui dit « sélectionné » : il passe en `outline`, comme
tout bouton qui n'est pas l'action principale. Les libellés perdent leur tiret
long : « Choisir » (au lieu de « — choisir — »), « Autre, saisir une valeur… »,
« Rechercher : <libellé> », « Photo source : <nom> », « Schéma de mesure :
<nom> » (audit ergonomie du 29/10/2026, fiche d'un écart). **À reprendre chez
l'appelant** : un test qui cherchait l'un de ces libellés à la lettre.

## Non publié · `Drawer` se borne à la largeur de son conteneur

Le tiroir garde ses 460 px, et ne les dépasse plus : `max-w-full`. Sur un
téléphone (375 px), il sortait de l'écran par la gauche de 85 px, et dans le
tiroir des filtres l'opérateur et le début des valeurs ne se lisaient plus
(audit ergonomie du 29/10/2026). Rien à faire chez l'appelant.

## Non publié · `RecordRail` : la tête reste, seule la liste défile, dans un fondu

La recherche de champ et les onglets forment une tête hors du défilement ; seules
les entrées défilent, dans une boîte à elles (`data-role="defilement-du-rail"`),
avec un fondu en haut quand la liste a défilé et en bas quand elle continue,
comme le rail principal (Louis, 28/10/2026 : les entrées se lisaient au-dessus et
au-dessous de la recherche collée). **À reprendre chez l'appelant** : un test qui
lisait ou réglait le `scrollTop` du `nav` du rail doit viser cette boîte.

## Non publié · `PhotoViewer` agrandit d'un clic, et `PhotoTile` porte la loupe

Dans la visionneuse, un clic agrandit la photo deux fois et demie depuis le point
cliqué, un glisser la déplace (bornée à son cadre, `clampPan`), un second clic la
rend entière (Louis, 28/10/2026). Une vignette cliquable de `PhotoTile` prend le
curseur loupe. Rien à faire chez l'appelant ; une vignette écrite à la main qui
ouvre la visionneuse prend `cursor-zoom-in` pour dire la même chose.

## Non publié · l'identité de `RecordTable` se borne à 28rem sans largeur réglée

Sans `widths`, le tableau se met en page au contenu et la cellule d'identité ne
passe pas à la ligne : un constat d'écart de trois cents caractères la rendait
large de 2 133 px, et, figée à gauche, elle couvrait toutes les autres colonnes
même en faisant défiler (Louis, 28/10/2026, en production : « Colonnes 6 » et
seul « Constat » à l'écran). Elle se coupe désormais en points de suspension à
28rem. Avec des largeurs réglées, rien ne change. Rien à faire chez l'appelant.

## Non publié · `Combobox` cherche STRICTEMENT, et non plus en flou

Chaque mot tapé doit se lire dans le libellé, accents et capitales ignorés ; le
libellé qui commence par la frappe passe devant, puis celui dont un mot commence
par elle, puis celui qui la contient. Le tri flou de `cmdk` gardait une option
dès que les lettres tapées s'y trouvaient dans l'ordre, à n'importe quelle
distance : « année » trouvait « Contrat de maintenance » (Olivier, 28/10/2026).
Les `keywords` trouvent toujours leur option, rangée derrière tout libellé.
`matchScore` est exporté de la logique. Rien à faire chez l'appelant, sauf un
test qui taperait des lettres éparses pour trouver une option.

## Non publié · trois rôles d'icône : `subtract`, `showSidebar`, `hideSidebar`

**`subtract`** (un moins, l'inverse d'`add`) pour la quantité au pouce, et
**`showSidebar`** / **`hideSidebar`** pour déployer ou réduire la barre de
navigation, web et mobile (Plan de recette V2, « Règles d'ergonomie du web »,
21/10/2026). Rien ne change pour les appelants existants. **À reprendre chez
l'appelant** : le « − » tapé dans un bouton de quantité (myArquos,
`app/maintenance/piece.tsx`) ; le web a repris le sien et son rail.

## Non publié · `Button` natif `sm` se touche sur 44 points

Le petit bouton du mobile se dessine toujours à 36, mais sa zone de toucher
déborde de 4 points en tout sens (`hitSlop`), comme le petit `IconButton` : il
se touchait sur 36, sous la cible tactile de 44 (Plan de recette V2, « myArquos ·
Ergonomie du terrain », 21/10/2026). Rien à faire chez l'appelant ; un
`hitSlop` passé par l'appelant l'emporte toujours.

## Non publié · `RecordLayout` se replie sur SA largeur, pas sur celle de la fenêtre

Le rail passe en rangée d'onglets quand la FICHE fait moins de 640 px, et non plus
quand la fenêtre en fait moins de 768 (Recette V2, 16/10/2026) : un panneau ouvert à
côté (l'assistant) réduisait la zone à 90 px dans une fenêtre de 1 024. Le cadre porte
une boîte de plus (le conteneur mesuré, puis les colonnes) ; la `className` de
l'appelant va toujours au cadre extérieur. Rien à faire chez l'appelant, sauf un test
qui chercherait le rail et la zone comme enfants DIRECTS du cadre.

## Non publié · `RecordColumn.hint`

Une infobulle sur l'en-tête d'une colonne, pour dire ce qu'elle mesure (Recette
V2, 16/10/2026). Facultative : rien à faire chez l'appelant.

## 2.36.0-refonte.12 · `AlertDialog`, la boîte de confirmation

Composant neuf (Ergonomie du web, ticket 62, 16/10/2026) : une question qui ne se
défait pas, centrée, au-dessus d'un voile, sur Radix `AlertDialog`.
`AlertDialogAction` prend `tone="danger"` pour une suppression. Rien à faire chez
l'appelant ; à reprendre : une suppression ouverte dans un `Sheet` presque vide
passe dans une `AlertDialog`.

## Non publié · Les cartes ressortent, le rail de fiche est blanc

**Ombre `block`, neuve** (Thomas, 13/10/2026) : une carte ou un bloc posé sur le fond.
`Card` la porte. `card` reste l'ombre d'un contrôle en relief (curseur, onglet actif,
déclencheur). Sur mobile, `Card` et `Accordion` la portent sur deux couches (l'ombre
dehors, le rognage dedans) ; une carte dessinée à la main prend `...shadowNative.block`. À reprendre chez l'appelant : un bloc dessiné à la main
(`rounded-block border border-border-soft bg-bg`) ajoute `shadow-block`.

**Le rail de `RecordLayout` passe en blanc** (`bg-bg`, Louis, 13/10/2026) ; son filet
droit le sépare toujours de la zone. Rien à faire chez l'appelant.

## Non publié · `ToolbarSearch` ne montre plus « / »

Le repère du raccourci a quitté le champ ouvert (Louis, 13/10/2026) ; la touche
« / » l'ouvre toujours. Rien à faire chez l'appelant.

## Non publié · `PhotoTile` prend une `action`

Un geste sur la photo, en haut à droite de la vignette. Rien à faire chez l'appelant.

## Non publié · Une colonne bornée s'ancre à gauche

**`PageBody`** a désormais `align="start"` par défaut, et **`PageHeader`** borné ne
centre plus sa ligne de titre (Louis, 13/10/2026). À reprendre chez l'appelant : une page
qui doit rester centrée (portail client) passe `align="center"` ; les `mx-auto` écrits à
la main autour d'une colonne de page se retirent.

## Non publié — Une facture annulée par avoir

**Statut neuf `invoice.credited`** (« Annulée par avoir », gris) : une facture
qu'un avoir émis solde, ni due ni en retard. Rien ne change pour les appelants
existants.

## Non publié · Le rôle d'icône `mobileApp`

L'application de terrain (un téléphone, Phosphor `DeviceMobile`), pour la page
qui fait installer myArquos. Rien à faire chez l'appelant.

## Non publié · Une carte de téléphone tait les valeurs absentes

**`RecordTable`** ne montre plus « Type : — » sur la carte d'une ligne, sous
640 px. Rien à faire chez l'appelant, si son « — » est une chaîne ou un élément
qui ne porte que lui.

## Non publié · Une colonne bornée se centre, avec son titre

**`PageBody`** centre sa colonne (`width` `page` ou `reading`) ; `align="start"`
l'ancre à gauche contre un rail de rubriques. **`PageHeader`** prend `width` pour
aligner son titre sur cette colonne. **À reprendre chez l'appelant** : une page
sans rail passe la même `width` à son `PageHeader` ; une page à rail qui emploie
`PageBody` passe `align="start"`.

## Non publié · La carte terrain dans la fiche `card`

La fiche `card` écrit la variante mobile de myArquos (blanche, sans bordure,
rayon `xl`, ombre `shadowNative.card`, sur fond `bgMuted`). Rien à faire chez
l'appelant.

## Non publié · Un contenant ne porte jamais la bordure marquée

**`scripts/check-bordures.mjs`** (dans `npm run check`) refuse `border-border`
sur un contenant : bloc `rounded-block`, séparateur `divide-border`, trait
`border-t/b/l/r`. Un contenant prend `border-border-soft` ; la bordure marquée
reste aux contrôles. Un contrôle en forme de bloc se déclare par le commentaire
« bordure: contrôle ». La citation de `Markdown` passe au trait doux.
**À reprendre chez l'appelant** : lancer le script sur ses dossiers
(`node node_modules/@arquos/design-system/scripts/check-bordures.mjs app components`).

## Non publié — FileField : `taille="grande"`, et le focus commun

**`FileField`** accepte `taille="grande"` (zone haute et centrée) et prend le
focus de tout le produit (`focus-ring-within`) au lieu de l'anneau collé. Rien
à faire chez l'appelant.

## Non publié — ToolbarSearch repliée en loupe

**`ToolbarSearch`** se replie en loupe tant qu'on ne cherche pas, et s'ouvre au
clic ou à « / ». **À reprendre chez l'appelant** : la poser après
`ToolbarSpacer`, avec les outils, plutôt qu'en tête de barre ; un test qui
remplit le champ l'atteint toujours par son nom (`getByRole('searchbox')`),
mais doit cliquer la loupe s'il cherche le texte d'attente. `repliable={false}`
retrouve le champ toujours ouvert.

## Non publié — IconButton mobile : `solid` et `rond`

Le bouton à icône mobile prend la variante **`solid`** du web (pleine, encre
blanche), la variante **`surface`** (blanche sans bordure) et l'option
**`rond`**. Rien à faire chez l'appelant.

## Non publié — Un rôle d'icône « locateMe »

**`locateMe`** (la flèche de navigation) : se recentrer sur sa position, sur
une carte. Rien à faire chez l'appelant.

## Non publié — Un seul focus pour les champs

**`PasswordInput`** prend le contour de `Input` (2 px décalé de 2 px, la
`focus-ring-within`) au lieu de l'anneau collé de 2 px : l'email et le mot de
passe d'un même formulaire se ressemblent enfin au focus. Un champ en erreur
colore ce contour en rouge sur `Input`, `Textarea` et `PasswordInput` (la
classe `ring-danger` ne faisait plus rien depuis que le focus est un contour).
Rien à faire chez l'appelant. **À vérifier chez l'appelant** : un champ posé
sans bordure dans un cadre qui porte le focus éteint le sien avec
`focus-visible:outline-none`, plus avec `focus-visible:ring-0`.

## Non publié — Toast : « Annuler » pendant cinq secondes

**`useToast().announce`** accepte `action` (`{ label, onAction }`) et `onClose`.
Un message porteur d'une action reste 5 s ; `onClose` part quand il se ferme
sans que l'action ait été prise. Rien à faire chez l'appelant : l'ancienne
signature `{ tone }` reste valable. Types neufs exportés : `ToastAction`,
`AnnounceOptions`.

## Non publié — Des icônes d'objet qui ne se confondent plus

**`contract`** dessine une signature (il partageait la feuille de `document`),
**`sector`** un polygone (il partageait la carte de `map`), et le rôle neuf
**`planning`** un calendrier de semaine. **À reprendre chez l'appelant** : le
Planning qui empruntait `recent` (l'horloge qui recule, « historique ») passe à
`planning`.

## Non publié — ScreenHeader (mobile)

**Composant neuf, `ScreenHeader`** : l'en-tête d'un écran poussé de myArquos,
la flèche de retour et des boutons d'icône sur une rangée, puis le titre dans
le corps, aligné à gauche. **À reprendre chez l'appelant** : un en-tête dessiné
à la main (titre centré entre « Retour » et un lien texte) passe par
`ScreenHeader`, et l'action principale qu'il portait en haut à droite descend
dans le pied fixe.

## Non publié — Le web sous 640 px

**`FieldRow`** : sous 640 px, le libellé passe au-dessus de la valeur.
**`SelectionBar`** : sous 640 px, les actions passent derrière un bouton
« Actions » qui les ouvre en colonne. **`ToolButton`** : l'icône seule sous
640 px (le libellé reste pour un lecteur d'écran). **`PageHeader`** : les
actions prennent leur ligne, alignées à gauche, sous le titre. **`ToolbarSearch`**
ne montre plus « / » sur un écran tactile. **`RecordTable`** : sous 640 px, une ligne
devient une carte (l'identité, puis deux colonnes nommées) ; une colonne
marquée `phone` y passe en priorité. Rien à faire chez l'appelant ; un
test qui lit le texte d'un `ToolButton` à 375 px le trouve toujours (masqué,
pas retiré).

## Non publié — Rôles d'icône pour myArquos

**`today`** (le calendrier coché : la journée du technicien), **`print`**,
**`home`** et **`rating`** (l'étoile de la note). Rien ne change pour les
appelants existants. **À reprendre chez l'appelant** : un `CalendarCheck`,
`Printer`, `House` ou `Star` importé de Phosphor dans une app passe par
`<Icon role=…>`.

Puis dix-huit autres le 11/10/2026 (audit A5-09, plus aucun import de Phosphor
dans myArquos) : **`view`** (Eye, voir une photo), **`zoomIn`**
(MagnifyingGlassPlus), **`listen`** (SpeakerHigh), **`play`** et **`pause`**,
**`flash`** et **`flashOff`** (Lightning, LightningSlash : le flash de l'appareil
photo, pas la synchronisation), **`undo`** (ArrowCounterClockwise),
**`loading`** (Spinner, que l'appelant fait tourner), **`pending`** (Circle) et
**`partial`** (CircleHalf), et sept zones du formulaire de relevé :
**`zoneBottom`** (ArrowLineDown), **`zoneTop`** (ArrowLineUp), **`door`**
(DoorOpen), **`secondEntrance`** (Copy), **`cabin`** (Elevator), **`mechanism`**
(Gear) et **`controls`** (Sliders). Rien ne change pour les appelants existants.

## Non publié — Un focus, un état vide, un squelette

**`focus-ring` et `focus-ring-within`** (utilitaires Tailwind) : le seul style de
focus clavier, contour de 2 px décalé de 2 px ; les composants du système les
prennent. **`EmptyState`** : `hint` devient facultatif, `density="section"`
(web) pour une rubrique, l'action passe en contour. **`Skeleton`** prend
`borderSoft`, visible sur une page grise. **À reprendre chez l'appelant** :
`focus-visible:ring-2`, `focus-visible:outline-2…` → `focus-ring` ; un `<p>`
« Aucun… » → `EmptyState density="section"` ; un `animate-pulse` fait main →
`Skeleton`.

## Non publié — Rubriques instantanées : liens, squelette, retour en haut

**`NavItem.href`** (web) : une entrée avec une adresse est un vrai lien (Cmd+clic
pour un onglet), le clic simple reste à `onChoose`. **`useRecordZone()`** : le
rail d'une application dit que la zone charge ; elle remonte en haut et montre
un squelette. Rien ne change pour les appelants existants. **À reprendre chez
l'appelant** : le rail d'une fiche qui navigue par l'adresse passe `href`,
allume la rubrique visée au clic et appelle `setBusy` pendant la navigation.

## Non publié — PageHeader : statut et chiffre d'une fiche

**Deux props neuves, `status` et `figure`** (web) : le statut d'une fiche et le
chiffre qui la résume, sur la ligne du titre. Au-delà de 640 px, la ligne ne se
replie plus (titre tronqué sur deux lignes, actions à droite) ; la gouttière
descend à 16 px sur un téléphone. Rien ne change pour les appelants existants.
**À reprendre chez l'appelant** : le statut et le montant d'une fiche quittent
leur rubrique pour l'en-tête.

## Non publié — ToolbarSearch, la recherche d'une liste

**Nouveau composant, `ToolbarSearch`** (web), en tête de `Toolbar` : champ
contrôlé, « / » pour y aller, Échap pour vider. La `Toolbar` prend une
gouttière de 16 px sur un téléphone (24 px au-delà). **À reprendre chez
l'appelant** : chaque liste pose sa recherche et la garde dans l'adresse.

## Non publié — PageBody et la largeur de page

**Nouveau composant, `PageBody`** (web), et **nouveau jeton `width.page`**
(960 px, `max-w-page`) : le corps d'une page de réglages ou de configuration,
à la largeur et à la gouttière communes (16 px, 24 px au-delà de 640 px). Rien
ne change pour les appelants existants. **À reprendre chez l'appelant** : tout
`max-w-[…] px-xl pt-lg pb-xl` écrit à la main sous un `PageHeader`.

## Non publié — deux préréglages appuyés, et la hiérarchie en cinq rôles

**`smallBold`** (14/600) et **`captionBold`** (12/600), web (`text-small-bold`,
`text-caption-bold`) et mobile : ils remplacent `text-small font-semibold` et
`text-caption font-semibold`, les recombinaisons les plus répandues du web.
Rien ne change pour les appelants existants. **À reprendre chez l'appelant** :
aucune graisse ni approche posée à côté d'un préréglage (`text-title font-bold`
devient `text-title`) ; la page Fondations › Typographie dit les cinq rôles.

## Non publié — StatusBadge, et Tag passe au point coloré

**Nouveau composant, `StatusBadge`** (web et mobile), et sa table
`status-badge.logic.ts` : le statut d'un relevé, d'un écart, d'une gravité, d'un
devis, d'une facture, d'un contrat, d'un appel, d'une visite, d'une demande de
pièce et l'état d'un équipement, un mot et une couleur par statut. La couleur
suit le sens, le même pour tous les objets (bleu prévu, ambre en cours ou à
faire, vert abouti, rouge bloqué, gris clos). `statusKey` ramène un code de la
base ou un mot de Bubble à la clé. **À reprendre chez l'appelant** : toute table
statut → ton recopiée dans l'app (`couleursDeStatut`, `STATUTS_DEVIS.ton`,
`StatusPill`) laisse la place à `<StatusBadge object=… status=… />`.

**`Tag` change d'allure, pas d'API** : un point de couleur et le mot, sur un
fond neutre à bordure douce, au lieu d'un aplat teinté. Une catégorie ne se lit
plus comme un état. La prop `colors` est dépréciée (seule son encre sert, au
point) : les statuts de relevé qui la passaient prennent `StatusBadge`. **`Tag`
existe désormais sur le mobile.**

## Non publié — un rôle d'icône pour la documentation

**`documentation`** (web et mobile), le livre ouvert de Phosphor : le même
dessin pour la Documentation dans le rail du web et dans la barre d'onglets
de myArquos. Rien ne change pour les appelants existants.

## Non publié — un rôle d'icône pour l'aide

**`help`** (web et mobile), le point d'interrogation de Phosphor : l'entrée
« Aide et support » du rail et l'aide de myArquos. Rien ne change pour les
appelants existants.

## Non publié — Markdown : les liens sortants d'une réponse de modèle

**Nouvelle prop `externes`** (web et mobile), `lien` par défaut : rien ne change
pour les appelants existants. Avec `externes="texte"`, un lien qui sort de
l'application se montre en texte suivi de son domaine, sans se cliquer.
**À reprendre chez l'appelant** : l'assistant (web et mobile) le pose, parce que
son texte vient d'un modèle qui lit des contenus saisis par d'autres.

## Non publié — AiMark, la marque de l'assistant

**Nouveau composant, `AiMark`** (web et mobile) : la constellation `aiAssist`
en blanc sur le dégradé du bouton de l'assistant (aplat `primary` sur le
mobile), en trois tailles, et animée avec `thinking`. Rien ne change pour les
appelants existants. **À reprendre chez l'appelant** : un titre « Assistant IA »
sans signature, et un `ThinkingDots` posé à côté de la place d'une réponse.

## Non publié — trois rôles d'icône pour l'assistant

**`thumbsUp`, `thumbsDown`** (l'avis sur une réponse) et **`scrollDown`**
(revenir au bas d'un fil), web et mobile. Rien ne change pour les appelants
existants.

## Non publié — Markdown, le texte d'une réponse mis en forme

**Nouveau composant, `Markdown`** (web et mobile) : titres, listes (un niveau
d'imbrication), tableaux, citations, code et liens, sur un seul analyseur que
les deux plateformes partagent (`markdown.logic.ts`, testé sans navigateur).
Un lien se rend par `renderLink` (web) ou s'ouvre par `onLink` (mobile) : seuls
les chemins, adresses web, courriels et téléphones sont des liens. `texteBrut`
rend le texte nu, pour copier. Rien ne change pour les appelants existants.
**À reprendre chez l'appelant** : un rendu de markdown écrit à la main.

## Non publié — FieldRow sépare ce qui s'affiche de ce qui s'édite

**Nouvelle prop `display`** (web et mobile) : le texte de la ligne en lecture,
quand il diffère de la valeur éditée — « 3 000,00 € » pour `3000`. `value`
reste la valeur brute, que l'éditeur reçoit. Rien ne change pour les appelants
existants. **À reprendre chez l'appelant** : une unité mise dans le libellé
(« Prix (€) ») pour contourner le manque, et toute valeur mise en forme passée
en `value` à une ligne éditable — son éditeur s'ouvrait vide.

## Non publié — IconButton `solid`

**Une quatrième variante, `solid`** (web) : pleine et marine, pour l'action
d'un compositeur — envoyer un message. Rien ne change pour les appelants
existants. **À reprendre chez l'appelant** : un `IconButton` dont le
`className` peignait `bg-brand` à la main.

## Non publié — quatre rôles d'icône

**`recalculate`** (deux flèches qui tournent), **`split`** (une flèche qui se
sépare), **`restore`** (la boîte d'archive d'où sort une flèche) et
**`emergencyPhone`** (une sirène, pour la téléalarme), web et mobile. Rien ne
change pour les appelants existants. **À reprendre chez l'appelant** : le bouton
« Recalculer » sans icône, l'entrée « Scinder » sans icône, une remise en base
qui empruntait `archive`, et la téléalarme qui empruntait `phone`.

## Non publié — FileField, un contrôle de fichier

**Nouveau composant, `FileField`** (web) : une zone qu'on clique ou sur
laquelle on dépose un fichier, qui dit les formats et le poids permis, et qui
refuse sur le champ, avec la raison, un fichier du mauvais type ou trop lourd.
Un choix refusé vide le champ natif, si bien qu'un formulaire envoyé tel quel
(`name`) ne part jamais avec. Deux formes : `zone` (le cadre en pointillés) et
`compact` (un bouton, quand l'appelant liste lui-même ce qu'il a joint). Rien
ne change pour les appelants existants. **À reprendre chez l'appelant** : un
`<input type="file">` rendu invisible dans une zone dessinée à la main.

## Non publié — le champ natif est une pilule

**`Input` (mobile seulement)** : arrondi `full` sur une ligne (comme le
`Button` et les `SegmentedTabs` natifs), `xl` sur plusieurs lignes, et un
retrait de `base` (16) au lieu de `sm`. **Une cote bouge** : le texte commence
8 points plus à droite. **À vérifier chez l'appelant** : un champ posé dans
une rangée serrée, ou un `style` qui recopiait l'ancien retrait. Le web ne
change pas.

## Non publié — FieldRow connaît l'email

**Un sixième genre, `kind="email"`** (web et mobile) : clavier d'adresse, ni
correcteur ni majuscule, et une adresse mal formée refusée dans la ligne, avec
la raison, avant d'être envoyée. Rien ne change pour les appelants existants.
**À reprendre chez l'appelant** : un email édité en `kind="text"` passe en
`kind="email"`. Aucune cote ne bouge.

## Non publié — l'en-tête de RecordTable colle sur une fiche

**L'en-tête reste visible quand c'est la page ou la zone d'une fiche qui
défile**, plus seulement quand le tableau défile lui-même. Aucune prop ne
change. **À retirer chez l'appelant** : un contournement qui bornait la hauteur
du tableau ou recopiait un en-tête pour le garder visible. Aucune cote ne bouge.

## Non publié — RecordTable a une densité

**Nouvelle prop `density`** (`'standard'` par défaut, ou `'compact'`) : le mode
compact serre le retrait vertical des cellules du corps (10 px par côté →
jeton `xs`, 4 px), pour une table qu'on lit d'un bout à l'autre. Rien ne
change pour les appelants existants : la valeur par défaut est la hauteur
d'aujourd'hui. **À vérifier chez l'appelant** : une cote d'ici qui recopie la
hauteur d'une ligne de `RecordTable` ne vaut que pour `standard`.

## Non publié — Banner sait dire que ça a marché

**Un quatrième ton, `success`** (web et mobile), sur la paire de jetons
`success-bg` / `on-success-bg` : un état réussi qui DURE sur la page, comme la
confirmation laissée à un fournisseur au bout d'un formulaire public. Rien ne
change pour les appelants existants. **À reprendre chez l'appelant** : un
bandeau écrit en `tone="info"` avec l'icône `compliant` pour dire un succès
passe en `tone="success"`.

## Non publié — ColorField, un sélecteur de couleur

**Nouveau composant, `ColorField`** (web) : une zone de couleur, une barre de
teinte, le code hexadécimal et dix couleurs proposées, toutes lisibles avec un
texte blanc. Il remplace partout un `Input` où l'on tapait `#RRGGBB` à la main,
et jamais un `<input type="color">`. Rien ne change pour les appelants
existants.

## Non publié — la barre de sélection est sombre

**`SelectionBar` passe du blanc au sombre** : fond `text`, encre `bg`, comme
l'infobulle d'une entrée de rail réduit (Louis, 09/10/2026 : « comme ça, ça
ressort vraiment bien »). `SelectionAction` suit : encre claire, survol `bg/10`,
l'action principale reste en `primary`.

**À vérifier chez l'appelant** : tout enfant de la barre qui n'est pas une
`SelectionAction` et qui écrit sa propre encre (`text-text`) devient sombre sur
sombre. Aucune cote ne bouge.

**Et deux dessins changent** : `aiAssist` devient une constellation de points
dessinée par le design system (et `ThinkingDots` l'anime pendant que
l'assistant réfléchit) ; `send` passe de `ArrowUp` à `PaperPlaneRight`.

## Non publié — un contenant a la bordure douce, un contrôle la bordure marquée

**`Card`, `Accordion`, `StatTile` et `DataTable` passent de `border-border`
(#C8D3DA) à `border-border-soft` (#EAEEF1)**, la teinte des lignes de
`RecordTable`. Louis, le 06/10/2026 : les cadres étaient « trop foncés », il
préférait « les lignes des tableaux, plus douces ». La règle : ce qui CONTIENT
prend la bordure douce ; ce qui SE MANIPULE — champ, bouton, case, menu —
garde la bordure marquée, qui dit où cliquer.

**À vérifier chez l'appelant** : un bloc dessiné à la main avec
`border-border` à côté d'une carte se voit maintenant plus dur qu'elle. Aucune
cote ne bouge.

**Et la fiche de `Button` change de conseil** : `secondary` (le bleu pâle) ne
sert plus à une action. Un seul bouton plein par page, l'action principale ;
tout le reste en `outline`. Le bleu pâle dit déjà « sélectionné » dans une
navigation, et un bouton qui le porte se lit comme un état.

## 2.36.0-refonte.4 — un seul rayon, 4 px, hors cercles

**`radius.block` et `radius.control` valent tous deux 4 px.** Louis, le
27/09/2026, sur la page Immeubles : le bloc était à 3 px, les boutons à 5, la
recherche à 8 — « je trouve pas ça cohérent ». La règle est l'unicité ; la
valeur, 4 px, se lit comme un arrondi voulu tout en restant proche des angles
du site, et tombe sur la grille de 4 px. Un essai à 3 px (refonte.3) a
précédé.

**Ce qui bouge** : tout ce qui porte `rounded-control` ou `rounded-block` —
`Button`, `IconButton`, `Input`, `Textarea`, `PasswordInput`, `Select`,
`Combobox`, `DateField`, `Badge`, `Tag`, `Banner`, `Toast`, `FieldRow`,
`NavList`, `SegmentedTabs`, `Card`, `Accordion`, `DataTable`, `StatTile`,
`PhotoTile` — et, côté natif, les sept composants qui lisent
`radius.control`. Dix emplacements qui écrivaient leur propre rayon le
reprennent : les menus de `Select` et de `Popover`, la palette `Command`, la
`SelectionBar` et la visionneuse de photos passent sur `rounded-block` (8 et
12 px auparavant), la `Checkbox` et les squelettes sur `rounded-control`.

**Ce qui ne bouge pas** : les cercles (`rounded-full` : interrupteur, bouton
radio, avatar, compteur) et les jetons `sm` à `3xl`, que plus aucun composant
web n'emploie.

**À vérifier chez l'appelant** : un rayon écrit en dur (`rounded-md`,
`rounded-[4px]`) à côté d'un composant se voit maintenant. Aucun calcul de
cote ne dépend d'un rayon.

## 2.36.0-refonte.2 — une option de `Combobox` se trouve par ses mots-clés

**`ComboboxOption.keywords`, facultatif et additif** : d'autres mots par
lesquels l'option se trouve, en plus de son libellé. Ils servent à chercher,
jamais à afficher, et passent tels quels à `cmdk`. Rien ne change pour qui ne
les donne pas.

Né dans le panneau de filtres de l'application web le 26/09/2026 : un filtre
se cherche aussi par les valeurs qu'il offre — « hors parc » trouve « Contrat
de maintenance ». C'était une demande de Louis du 29/08/2026 (« certains
utilisateurs se plaignent de trouver difficilement des filtres basiques »),
perdue quand le panneau est passé à une palette par filtre.

```tsx
<Combobox options={[{ value: 'contract', label: 'Contrat de maintenance', keywords: ['Au contrat', 'Hors parc'] }]} … />
```

## v2.15.0 — les dates s'éditent, et elles sortent en ISO

**`DateField` est neuf, et `FieldRow` a un `kind="date"`.** C'est additif des
deux côtés : rien d'existant ne change de comportement, aucune cote ne bouge.

**Ce que ça débloque.** La déclaration d'objets de `web` porte **treize
attributs `format: 'date'` sur cinq objets** — relevé, affaire, sollicitation,
écart — et **pas un seul ne s'éditait**, parce que le design system n'offrait
aucun champ de date.

**Pourquoi ils avaient été figés, et c'est la partie à lire deux fois.**
Jusqu'au 06/09/2026, le formulaire de `web` rendait un `Input` NU pour un
attribut de date, et il écrivait. Son PostgreSQL est réglé sur
`DateStyle = ISO, MDY` : « 12/09/2026 » entrait donc comme le **9 décembre**,
sans un mot, sans erreur — tandis que « 31/12/2026 » faisait lever une erreur
brute. **Les jours 1 à 12 d'un mois corrompaient en silence, les suivants
plantaient.** Sept champs de la création d'une affaire étaient dans ce cas, et
la parade a été de rendre toutes les dates non modifiables.

**Le contrat qui lève la parade** : ce qui s'affiche est `JJ/MM/AAAA`, ce qui
entre et ce qui sort est `AAAA-MM-JJ`. `onValue` ne rend jamais une frappe
partielle, jamais une date impossible, jamais une chaîne à interpréter — de
l'ISO valide, ou `null`. `2026-09-12` n'a pas de seconde lecture.

```tsx
import { DateField, todayISO } from '@arquos/design-system/web';

<DateField value={miseEnService} onValue={setMiseEnService}
           ariaLabel="Date de mise en service" max={todayISO()} />

// Dans une fiche, à corriger sur place
<FieldRow label="Date de mise en service" value="1978-03-04"
          kind="date" onSave={enregistrer} />
```

**Sur `FieldRow kind="date"`, la seule chose à savoir** : c'est le seul genre
dont l'affichage n'est pas le stockage. `value="1978-03-04"` affiche
« 04/03/1978 », `onSave` rend `'1978-03-04'`. L'ISO est la bonne façon de le
passer, et le français est accepté aussi — les deux écritures se distinguent
sans ambiguïté, l'ISO met l'année devant.

> **À VÉRIFIER DANS UNE APP QUI MONTE : un `switch` EXHAUSTIF sur `FieldKind`.**
>
> `FieldKind` gagne un membre — `'date'` — et un `switch` exhaustif avec un
> `never` en défaut signalerait alors un cas manquant. **Vérifié dans `web` le
> 07/09/2026 : il n'y en a aucun.** Le seul usage y est `kind?: FieldKind` comme
> annotation de type (`app/(app)/equipment/[id]/sections/fields-section.tsx:31`),
> qui s'élargit sans rien casser. `mobile` n'a pas été vérifié.

> **Et prendre `todayISO()`, jamais `new Date().toISOString().slice(0, 10)`.**
>
> Le second convertit vers UTC : à Paris en été, le 12 septembre à minuit en
> sort comme le 11, et il borne alors la veille. C'est la même faute que celle
> que le composant existe pour fermer, écrite dans l'appel plutôt que dans le
> composant. `todayISO` est exporté par les deux points d'entrée.

**Une leçon au passage, et elle vaut pour tout le dépôt.** La première version
du calendrier fondait ses cases hors bornes (`disabled:opacity-50`) : **2,06 pour
1 au rendu, et `npm run check` en vert.** Les deux contrôles sont aveugles à ce
motif — le lecteur de classes ne fond pas une opacité, axe exempte ce qui porte
`disabled` — exactement comme pour le libellé à 2,34 du 01/09/2026. La paire
nommée `inactiveBg`/`onInactiveBg` (5,99) est vérifiée à la source, où l'opacité
n'a pas de prise. **`opacity-50` sur du texte indisponible est un motif à
proscrire, pas seulement à corriger là où on le trouve.**

Et il reste un angle mort : `check-contraste-rendu.mjs` n'ouvre pas les
surfaces flottantes. Le contenu d'un popover — ce calendrier, un menu — n'est
mesuré par personne au rendu.

**Un manque qui reste, et qui n'est pas celui-là.** Le `value` de `FieldRow`
sert à la fois d'affichage et de valeur initiale de l'éditeur : il faudrait un
couple `display`/`edit`. Les dates y échappent parce que leurs deux écritures se
distinguent ; **un montant n'y échappera pas** — `web` contourne aujourd'hui en
mettant l'unité dans le libellé, « Prix de base minimum (€) ». À traiter quand
un champ en aura besoin.

## v2.14.0 — le menu d'un `Combobox` a la densité d'un menu

**Ça se voit, et c'est ce que Louis demandait.** Les entrées d'un `Combobox`
passent de 35,6 à 24 pixels de haut, et sa liste de 240 à 248.

Louis, le 30/08/2026 : « je les trouve grossiers, avec un padding de tous les
côtés inutile ».

**La cause.** `Command` a deux tailles depuis la v2.10.0, et `sm` est la densité
d'un menu. Mais `Combobox` s'adresse directement à la primitive `cmdk` — il lui
faut son propre champ et son propre ancrage — donc il n'héritait de rien : ses
entrées, son état vide et ses intitulés rendaient à la densité de la PALETTE ⌘K.
La taille existait, il ne la déclarait pas. Le commentaire de `Command`
annonçait que ce contournement disparaîtrait « le jour où quelqu'un y
reviendra » ; `CommandSizeProvider` est ce jour.

**Et la liste ne coupe plus d'entrée en deux.** Une entrée valait 23,59 px — une
ligne de `small` plus ses deux `xxs` — donc aucun multiple n'était entier et la
borne restait approchée quoi qu'on écrive. L'entrée porte maintenant
`min-h-[24px]` (`min-`, pour qu'un libellé qui passe à la ligne puisse grandir),
et le compte se pose :

| | |
| --- | --- |
| `Combobox` | 10 × 24 + 4 + 4 = **248** |
| `Command size="sm"` | 11 × 24 + 4 + 4 = **272** (valait 268) |

Mesuré au rendu sur une liste de vingt et une marques : hauteur d'entrée 24,000,
liste 248, contenu 512, **dix entières visibles, reste 0,000**.

> **À VÉRIFIER DANS UNE APP QUI MONTE : tout calcul qui recopiait 23,59.**
>
> `web` borne la liste de son sélecteur d'agence à `max-h-[401px]`, écrit comme
> 17 × 23,59. Avec l'entrée à 24, ce compte devient faux — 401 / 24 = 16,71,
> donc une entrée coupée en deux, très exactement le défaut qu'on corrige ici.
> Corrigé côté `web` le 01/09/2026 (401 → 408).
>
> **La leçon dépasse ce cas.** `web` consomme le design system par
> `file:../design-system`, en lien symbolique : un commit d'ici arrive chez lui
> sans version ni palier. Une hauteur d'ici recopiée dans un calcul là-bas se
> casse en silence, et aucun contrôle des deux dépôts ne le voit — c'est une
> arithmétique juste sur une constante périmée.
>
> Donc : **toute modification d'une hauteur, d'une largeur ou d'un espacement
> qu'un écran pourrait avoir recopié se signale ici**, sous ce titre, même quand
> la valeur d'ici est juste. Chercher `max-h-[`, `h-[` et les multiplications
> par une constante dans l'app.

**Nouvel export** : `CommandSizeProvider`, pour déclarer la taille sans passer
par `Command`. À n'employer que dans ce cas — quiconque peut poser `<Command
size="sm">` doit le poser.

**Aussi dans cette version, deux points de documentation du lot 27 :**

- **`FieldRow` dit qu'il suppose une pile.** Son filet se retire avec
  `last:border-b-0`, ce qui désigne le bas de la colonne DROITE dans une grille à
  deux colonnes — le bas de la gauche gardait son filet et se lisait comme un
  champ manquant. Le composant ne peut pas deviner le nombre de colonnes ; sa
  fiche donne maintenant la classe que la grille doit poser.
- **Une huitième règle d'écran : « le bleu vif dit ceci se clique ».** Cinq
  familles piochaient dans le bleu sans qu'aucune ne dise ce qu'elle signifie —
  `bg-primary`, `text-primary`, `border-primary`, `bg-primary-dark`,
  `bg-brand/80`. Chacune a maintenant sa phrase, et la prose posée sur `infoBg`
  prend `textOnInfoBg`, le marine, qui ne promet pas un clic.

## v2.13.0 — les contrôles d'une même barre rendent la même hauteur

**Celle-ci se voit.** `Select`, `Combobox`, `FilterChips` et `ActiveFilters`
passent de 32 à 36 pixels de haut. Une app qui monte verra tous ses sélecteurs et
toutes ses pastilles de filtre grandir de quatre pixels.

**Pourquoi.** `Select` rendait 32, `IconButton` 36 ou 30, `Button` 36, 30 ou 44.
Aucune taille de bouton ne tombait sur celle d'un sélecteur : trois contrôles
côte à côte sur une barre de filtres ne pouvaient donc PAS s'aligner sans qu'un
écran écrive une hauteur à la main. C'est ce que la pagination de `web` fait
depuis le 30/08/2026 — un `size-[32px]` posé sur deux `IconButton`, assumé et
signé, avec un renvoi au lot 27.

Le 32 n'était pas une quatrième taille, c'était l'anomalie. Il disparaît.

**TRANCHÉ PAR LOUIS LE 01/09/2026.** Le lot 27.1 disait « il arbitrera sur
pièces », parce que ces quatre pixels repeignent tous les sélecteurs du produit
et que personne ne le lui avait décrit. La pièce lui a été montrée — une barre
de cinq contrôles alignés, capture `08-barre-alignee.png` — et il a répondu :
« je suis ok aussi ». **La question est close, ne pas la rouvrir.**

**Une échelle, trois valeurs** — `src/control.ts`, ce sont les trois tailles de
`Button`, qui étaient déjà l'échelle de fait :

| | | |
| --- | --- | --- |
| `sm` | 30 | l'action discrète — fin de ligne, barre de sélection, éditeur en place |
| `md` | **36** | **la référence** — bouton, sélecteur, ligne de titre qui vaut un bouton |
| `lg` | 44 | la cible tactile confortable |

S'écrit `h-(--arq-control-md)`, comme `z-(--arq-layer-flottant)` et
`duration-(--arq-duration-normal)`. Dix-huit hauteurs écrites en dur dans les
composants ont été remplacées, dont les sept `36px` que la tâche 14.10 relevait :
`Button`, `IconButton`, le bouton de recherche de `RecordRail`, son squelette, la
ligne de titre de `PageHeader`.

**Ce qui disparaît côté `web` le jour de la bascule** : le `size-[32px]` des deux
`IconButton` de la pagination. Ils s'alignent maintenant tout seuls.

**Ce qui NE bouge pas** : les tailles de surface — l'avatar (44), les boutons de
la visionneuse de photo (36 et 44), la largeur d'une feuille. Ce ne sont pas des
contrôles posés sur une barre, et les faire suivre une échelle de hauteur de
contrôle serait leur donner une règle qui ne les concerne pas.

## v2.12.0 — un bouton non cliquable le dit, et peut dire pourquoi

**Rien à changer** : `disabled` fait ce qu'il faisait. Ce qui s'ouvre est une
autre façon d'être indisponible, `inactive`, à prendre partout où une raison
existe.

Louis, le 01/09/2026, sur le bouton « Nouvel équipement » d'une liste sans
agence choisie : « il me paraît bizarre dans le format, on dirait que c'est un
bouton qui est cliquable. Est-ce qu'il ne faudrait pas un état de bouton non
cliquable […] en grisé ».

**Deux défauts, et le second ne se voyait pas.**

`disabled` pose `pointer-events-none` : le bouton ne reçoit ni survol ni focus,
donc il ne peut PAS porter d'infobulle ni ouvrir de `Popover`. La seule façon
d'apprendre pourquoi le geste est impossible était de le tenter — et il ne se
passait rien.

Et `opacity-50` gardait la couleur de la variante. Mesuré au rendu, dans Chrome :
libellé blanc sur du bleu fondu, **2,34 pour 1** ; libellé d'un `outline` fondu
sur blanc, **2,06**. Deux fois sous le seuil de 4,5 — et invisibles des deux
contrôles du dépôt, ce qui explique que personne ne l'ait vu : le lecteur de
classes ne sait pas fondre une opacité, et **axe exempte du contraste tout ce qui
porte `disabled` ou `aria-disabled`**.

**Ce que fait `inactive`.**

```tsx
// La raison en infobulle, quand le bouton est seul.
<Button inactive inactiveReason="Choisissez une agence pour créer un équipement">
  Nouvel équipement
</Button>

// La raison déjà écrite à l'écran : pas d'`inactiveReason`, elle serait lue deux fois.
<Button inactive>Nouveau client</Button>
```

- `aria-disabled` et non `disabled` : le bouton reste dans l'ordre de tabulation,
  reçoit le survol, et peut donc déclencher un `Popover` d'explication ;
- le clic est avalé par le composant — un `onClick` posé dessus ne part pas, et
  l'appelant n'a rien à se rappeler ;
- une plaque grise pleine, **la même pour les six variantes**. C'est ce que Louis
  demande : un bouton indisponible doit cesser de ressembler à la variante qu'il
  était, sinon il continue de promettre son geste.

`IconButton` porte le même état, avec la même surface. Son infobulle devient
« nom — raison » : le nom reste devant, sans texte visible la raison seule
laisserait chercher de quel bouton il s'agit.

**Deux jetons neufs**, `inactiveBg` (gris 100) et `onInactiveBg` (gris 600) —
`bg-inactive-bg` et `text-on-inactive-bg`. Mesurés : **5,99 pour 1**.

**Et un contrôle de plus, parce que la mesure manquait.**
`scripts/check-contraste.mjs` apparie maintenant les couples de jetons À LA
SOURCE — `successBg`/`onSuccessBg`, `infoBg`/`onInfoBg`, `inactiveBg`/
`onInactiveBg`… — et non plus seulement ce qu'une chaîne de classes écrit d'un
bloc. C'est le seul endroit d'où l'état inactif est visible : le rendu ne l'est
pas, axe l'exempte.

L'exception de `onInfoBg` — l'encre de l'état sélectionné vaut `primary`, voulu
par Louis le 31/08/2026 — est mesurée par ce contrôle, pas défaite : 5,56, au-
dessus du seuil.

**À prendre côté `web`** : `components/create-without-agency.tsx` passe de
`<Button variant="outline" disabled>` à `<Button inactive>`. La phrase visible
reste, sans `inactiveReason`. La bascule se fait avec le reste des apps, pas
avant.

## v2.10.3 — un bouton se reconnaît

**Rien à changer.** `Button` porte `data-arq="button"`, ce qui permet à un test
de dire si un bouton vient d'ici ou s'il a été redessiné à la main.

Écrit après un vert trompeur : un test comparait la hauteur, le rayon et le
corps de deux boutons pour vérifier qu'ils étaient les mêmes, et un bouton
recopié à la main passait, ses valeurs étant tirées des mêmes tokens. Il
divergeait pourtant dès qu'on le survolait ou le désactivait, états qu'une
mesure statique ne prend pas.

## v2.10.2 — quand une largeur est réglée, c'est la colonne qui décide

**Rien à changer**, et une app qui monte y gagne : le texte d'une cellule suit
enfin la largeur de sa colonne.

`RecordTable` enveloppe le contenu d'une cellule dans une boîte à points de
suite dès qu'une largeur est réglée, et cette boîte suivait bien la colonne. Le
rendu de cellule, lui, gardait le plafond qu'il se donne pour l'autre état —
celui où le tableau est en mise en page automatique et où, sans plafond, une
valeur très longue étirerait la colonne. Résultat : le texte se coupait au même
endroit à toute largeur. Mesuré sur une liste d'équipements, colonne portée à
566 pixels : l'enveloppe suivait à 542, le texte restait borné à 240, avec trois
cents pixels de blanc derrière lui.

L'enveloppe ramène maintenant son contenu à sa propre largeur. Le plafond du
rendu garde donc son rôle en mise en page automatique, et cesse de commander dès
qu'une colonne a une largeur à elle.

## v2.10.1 — la case à cocher est au milieu de sa ligne

**Rien à changer** : c'est une correction d'affichage dans `RecordTable`.

La case était posée en élément EN LIGNE, donc sur la ligne de base du texte de
sa cellule et non au milieu de celle-ci. Mesuré sur une liste de trente et un
mille appareils : centre de la ligne à 241 pixels, centre de la case à 238. Trois
pixels qu'on ne voit pas sur une ligne et qu'on voit sur vingt-cinq.

Le pixel qui reste après correction est la bordure basse de la ligne, comptée
dans sa boîte mais pas dans la zone où son contenu se centre. Le supprimer
demanderait de décaler la case vers le bas, c'est-à-dire de la décentrer.

## v2.10.0 — `Command` a deux tailles

**Celle-ci ne casse rien** : `size` vaut `default` si on ne la pose pas, et
`default` est exactement ce que ces pièces faisaient jusqu'ici. Rien à changer
dans une app qui monte.

Ce qui s'ouvre : `<Command size="sm">` habille un menu au lieu d'une palette.
Entrée de trente-six pixels au lieu de cinquante-deux, texte courant au lieu du
sous-titre, retraits de douze au lieu de seize, liste bornée à deux cent
quarante au lieu de quatre cents. La taille descend aux pièces par un contexte :
on la pose sur `Command`, pas sur chacune.

**À prendre dès que ces pièces vivent dans un `PopoverContent`.** À la taille
par défaut, l'invite de recherche se coupe dans une boîte de deux cent
quatre-vingts pixels et dix lignes remplissent l'écran. `Combobox` avait déjà
rencontré ce mur et l'avait contourné en s'adressant directement à `cmdk` ; ce
contournement peut maintenant se remplacer par la taille déclarée.

## v2.0.0 — l'API passe à l'anglais

**Celle-ci casse.** C'est la première, et elle est délibérée : jusqu'à la
`v1.32.1` l'API était en français (`lignes`, `colonnes`, `entete`, `rendu`)
au-dessus d'une base de données en anglais, ce qui obligeait à traduire à chaque
frontière. Voir `web/docs/decisions/0003-anglais-pour-le-code-francais-pour-l-ecran.md`.

La règle est désormais : **anglais pour ce qu'une machine lit** (props, types,
exports, rôles d'icônes, clés de métadonnées), **français pour ce qui se lit
comme de la prose** (libellés affichés, commentaires, specs, noms de stories).

### Qui doit bouger, et quand

| App | Épingle | Effet |
| --- | --- | --- |
| `web` | `file:../design-system` | migrée en même temps que ce changement |
| `fiche-equipement` | `github:…#v1.18.0` | **rien ne bouge** tant que l'épingle ne change pas |
| `mobile` | `github:…#v0.1.0` | **rien ne bouge** |
| `back-office` | `github:…#main` | déclare la dépendance sans l'utiliser : sans effet |

Aucune app en production ne casse aujourd'hui. Le coût est reporté au jour où
`fiche-equipement` (17 fichiers) et `mobile` (1 fichier) changeront d'épingle.

### Table de correspondance

| Avant | Après |
| --- | --- |
| `lignes` · `colonnes` · `ligne` | `rows` · `columns` · `row` |
| `cleDe` · `cle` | `rowKey` · `id` |
| `identite` · `entete` · `rendu` | `identity` · `header` · `render` |
| `valeur` · `valeurs` | `value` · `values` |
| `largeur` · `numerique` · `triable` | `width` · `numeric` · `sortable` |
| `tri` · `etat` · `sens` | `sort` · `state` · `direction` |
| `'croissant'` · `'decroissant'` | `'asc'` · `'desc'` |
| `onOuvrir` · `onChanger` · `onChoisir` | `onOpen` · `onChange` · `onChoose` |
| `nom` · `pluriel` · `libelle` | `name` · `plural` · `label` |
| `ton` · `titre` · `compteur` · `taille` | `tone` · `title` · `count` · `size` |
| `vide` · `actif` · `icone` | `empty` · `active` · `icon` |
| `ColonneRecord` · `EtatTri` · `SensTri` | `RecordColumn` · `SortState` · `SortDirection` |
| `libelleSelection` · `libellePagination` | `selectionLabel` · `paginationLabel` |
| `triSuivant` · `comparer` | `nextSort` · `compare` |
| `EmptyStateErreur` | `EmptyStateError` |
| `BannerTon` · `ToastTon` · `ToastContexte` | `BannerTone` · `ToastTone` · `ToastContext` |
| `FieldStatut` · `FieldSauvegarde` | `FieldStatus` · `FieldSave` |
| `'renseigne'` · `'manquant'` · `'a_verifier'` | `'filled'` · `'missing'` · `'to_check'` |
| `icones` et ses rôles (`supprimer`, `ecart`…) | `icons` (`delete`, `discrepancy`…) |
| front-matter `statut` · `couche` · `mots_cles` | `status` · `layer` · `keywords` |

Les **libellés affichés restent en français** : `NOT_TAKEN` vaut toujours
« Non prise », et les noms de stories (« Avec son intitulé », « Dans la fiche »)
n'ont pas bougé.


Ce document existe parce que la stratégie est **la base d'abord, la bascule
ensuite** : on ne touche pas aux apps pendant que le design system se construit,
et on applique tout d'un coup quand il est solide.

Une bascule groupée se fait à l'aveugle si personne n'a noté, au fil de l'eau, ce
qu'elle coûtera. C'est ce que ce fichier note.

## 2.25.0 — les douze premières implémentations natives, et le point d'entrée `native`

**Additif, rien ne casse.** Un point d'entrée `@arquos/design-system/native`
sert `Text`, `Icon`, `Button`, `IconButton`, `Badge`, `Card` (et ses six
parties), `SegmentedTabs`, `Input`, `Label`, `EmptyState` / `EmptyStateErreur`,
`Skeleton` et `Banner` en React Native, **aux mêmes noms que le web**. Chaque
fiche dit ce qui diverge sur mobile, dans une section « Mobile ».

Deux tokens arrivent avec : `colors.inactiveBg` / `colors.onInactiveBg` (la
plaque grise d'un contrôle inactif, 5,99 pour 1) et `controlHeight` (30 / 36 /
44). Ils existaient sur la branche `liste-et-proportion` et non sur `main` ;
ils sont repris tels quels pour que la fusion soit sans conflit.

**Ce que myArquos aura à reprendre**, compté le 22/09/2026 sur `main` du dépôt
mobile, et que la branche `refonte` reprend écran par écran :

| À reprendre | Compté | Vers quoi |
| --- | --- | --- |
| Écrans qui écrivent `palette.xxx` | **40 sur 47** | `colors.*`, la règle 4 |
| `fontSize` écrits à la main | **432**, dix tailles (16, 14, 12, 13, 15, 18, 11, 20, 22, 17) | `Text variant=…`, huit préréglages |
| `StatusPill`, `Tag`, `OpportunityTypePill` | 3 composants | `Badge` |
| `Button` (`label`, `primary`), `Card` (avec ombre), `SegmentedTabs` (bleu plein) | 3 composants | leurs homonymes natifs |
| `AppText` | 39 fichiers | `Text` |

**Les fichiers `.native.tsx` ne sont pas vérifiés par le `tsc` de ce dépôt**,
qui n'a pas `react-native` : `tsconfig.json` les exclut, et c'est le `tsc` de
l'app qui les vérifie en suivant le lien de fichier (`preserveSymlinks`).
Le jour où `react-native` entre en dépendance de développement, l'exclusion
tombe.

## 2.24.0 — le site vitrine a son propre espace

`colors.night` et les quatre jetons de la 2.23.0 (`textOnNight`, `textOnNightMuted`, `textOnNightSubtle`, `deviceFrame`) quittent `colors` pour `site.color` (`src/site.ts`). En CSS, `--arq-color-night` devient `--arq-site-color-night`, et les autres `--arq-site-color-*`. Le site arquos.eu est le seul consommateur ; l'application n'a rien à changer.

## La bonne nouvelle, mesurée

## Jusqu'à la v1.32.1 : rien ne cassait

Vérifié tag par tag depuis la `v0.1.0`, et toujours vrai **entre ces versions** :

| | Depuis v0.1.0 |
| --- | --- |
| Valeurs de token modifiées | **1** — `colors.success`, voir la règle 8 |
| Tokens retirés | **1** — `colors.night` et les jetons ajoutés en 2.23.0, déplacés dans `site.color` en 2.24.0 ; le site est leur seul consommateur |
| Exports retirés du point d'entrée web | **0** |

Tout ce qui est arrivé depuis est **additif**. Une app peut monter de treize
versions d'un coup sans qu'une ligne cesse de compiler.

Le coût de la migration n'est donc pas la rupture. C'est **l'adoption des
règles** : ce qui a été écrit depuis ne s'applique pas tout seul au code
existant, qui continue de fonctionner en restant à côté.

## Ce que chaque app aura à reprendre

Compté sur `main` de chaque dépôt, le 25/08/2026.

### `fiche-equipement` — épinglée en v1.40.0

### `specFile-equipement` — épinglée en v1.18.0

Reprise le 14/09/2026. La colonne « restant » ne compte plus que ce qui n'a pas
de token pour l'accueillir.

| À reprendre | Au 25/08 | Restant | Pourquoi |
| --- | --- | --- | --- |
| `text-text-subtle` sur du texte | 33 | **0** | 3,14 pour 1 sur blanc, il en faut 4,5 → `text-text-muted`. Les 3 occurrences qui subsistent portent une icône, ce que la règle autorise |
| Couleurs écrites en dur | 14 | **0** | La règle du dépôt : toujours un token |
| Tailles de texte en dur | 3 | **0** | Un préréglage, jamais une valeur → `text-overline` |
| Largeurs de saisie et de panneau en dur | 6 | **0** | Les tokens `largeur` — et deux de plus en v1.40.0, `lecture` et `rail` |
| Palette brute | 0 | 0 | Déjà repris |
| Teintes d'état non appairées | 0 | 0 | Déjà repris |

Restent **40 valeurs en pixels**, toutes de la géométrie de contrôle : hauteurs
de puces, de pastilles, de champs dessinés à la main. Ce n'est pas un token qui
leur manque — le design system écrit les siennes pareil (`h-[36px]` sur
`Button`, `size-[30px]` sur `IconButton`). C'est un composant. Ces valeurs
tomberont quand la fiche cessera de dessiner ses contrôles, pas avant.

### `myarquos-mobile` — épinglée en v0.1.0

| À reprendre | Combien | Pourquoi |
| --- | --- | --- |
| `palette.grey[400]` | **54** | C'est `textSubtle` : à réserver aux icônes et bordures |
| Couleurs écrites en dur | **46** | La règle du dépôt |
| Imports directs de Phosphor | **60 fichiers** | Passer par le rôle (`icons.delete`), pas par le dessin |

Le mobile ne consomme que les **tokens** — aucun composant. Sa montée de version
est donc sans risque : elle lui ouvre `shadow`, `shadowNative`, `fontFamilyNative`
et le vocabulaire d'icônes, qui lui étaient invisibles.

## Les règles à adopter, par ordre d'importance

**1. Les teintes d'état vont par paire.** `bg-success-bg` avec
`text-on-success-bg`, jamais avec `text-success` (2,77 pour 1). Idem pour
`danger`, `warning`, `info`.

**2. `textSubtle` n'est pas une couleur de texte.** 3,14 sur blanc — il vaut pour
une icône, un chevron, une bordure. Pour un texte discret, `textMuted` (5,34).
Les marques de réserve comptent comme du texte.

**3. Jamais la palette brute dans un composant.** `colors.primary`, pas
`palette.blue[500]`. La CI du design system le refuse chez lui ; les apps
devront suivre.

**4. Jamais une icône dessinée à la main.** Passer par le rôle —
`<Icon role="delete" />`, `icons.delete` côté mobile — et non par le nom
du dessin.

**5. Jamais une valeur de design en dur.** Ni hex, ni pixel, ni rayon.

**6. L'empilement passe par un niveau nommé.** `z-(--arq-layer-flottant)`, pas
`z-50`. Un nombre écrit à la main ne dit pas au-dessus de quoi il doit passer, et
c'est ainsi que quatre composants se sont retrouvés au même niveau.

**7. Les durées de transition sont des tokens.**
`duration-(--arq-duration-normal)`, pas `duration-200`.

**8. `colors.success` a changé de valeur** — vert 600 → vert 700
(`#17A679` → `#0C7C59`). **C'est la première et seule valeur de token modifiée
depuis la v0.1.0.** L'ancienne échouait dans ses deux rôles à 3,1 pour 1 :
illisible en texte sur blanc, illisible sous du texte blanc. Les apps n'ont rien
à faire — le vert s'assombrit tout seul — mais il faut le savoir en regardant
l'écran après la bascule.

**9. Les épaisseurs de bordure sont des tokens.**
`border-(length:--arq-border-epais)`, pas `border-[1.5px]`. La fiche l'écrit à la
main six fois.

## Un piège connu, à traiter pendant la bascule

**Les survols perdent leur cran.** Les rampes brutes permettaient de monter d'un
échelon pour un survol — `blue-100` au-dessus de `blue-50`. Les paires
sémantiques n'ont pas ce cran. Le web s'en sort à la luminosité
(`hover:brightness-95`), qui ne dépend d'aucune teinte nommée.

Le mobile n'a pas de survol, mais il a des états pressés : la question s'y posera
autrement.

## `leading-none` rendait une hauteur nulle — corrigé en v1.35.0

Jusqu'à la v1.34.0, le thème Tailwind publiait `--spacing-none: 0px`. Tailwind
résout `leading-none` contre l'espace des **espacements** dès qu'une clé de ce
nom y figure : toute classe `leading-none` rendait donc `line-height: 0`.

Le composant le plus touché est **`Label`**, qui la porte : sa hauteur tombait à
zéro et son texte débordait sur ce qui était posé dessous. Invisible tant que le
libellé est *à côté* du champ — la ligne est centrée sur le champ, plus haut.
Se voit dès qu'on l'empile *au-dessus*, la forme normale d'un formulaire.
Constaté dans la fiche équipement le 11/09/2026.

`--spacing-none` n'est plus publié dans le thème Tailwind (il reste dans
`--arq-space-none` et dans l'API TypeScript). Un espace nul s'écrit `p-0`,
`gap-0` : Tailwind le fournit déjà, et aucun `*-none` d'espacement n'était
employé dans les deux apps.

**À faire pendant la bascule :** retirer les `leading-<n>` ajoutés à la main
pour contourner le défaut. `fiche-equipement` en porte trois, dans
`src/app/fiche/sections/modifier.tsx`.

## Les radios vont jusqu'à six — v1.38.0

La limite était à cinq. Les listes fermées du relevé en comptent très souvent
six : « Type ouverture porte cabine » a cinq entrées dans la maquette et six
dans le jeu d'options réel, l'articulée s'y déclinant en manuelle et
automatique. Un écran de saisie basculait donc en menu déroulant le champ même
que sa maquette montrait en radios.

**À faire pendant la bascule :** rien n'est cassé — c'est une règle, pas une
API. Un écran qui choisit son contrôle d'après le nombre d'options doit
seulement remonter son seuil de cinq à six.

## « Autre » marche aussi sur un choix multiple — v1.43.0

`FieldRow` porte un drapeau `autre` depuis longtemps : il dit qu'un jeu
d'options est OUVERT — le relevé coche l'option « Autre » et écrit le texte dans
une colonne jumelle. L'éditeur à UN choix l'honorait ; l'éditeur à CASES
l'ignorait.

Conséquence mesurée sur la fiche équipement : trois champs — type d'alimentation
générale, contrôle d'accès de la boîte à boutons cabine, contrôle d'accès de la
gâche — n'offraient aucune saisie libre, et une valeur déjà saisie par le terrain
était **invisible** dans l'éditeur, donc perdue au premier enregistrement.

L'éditeur à cases montre maintenant une pastille « Autre » qui ouvre une saisie,
et il rend la valeur libre qu'il a reçue. `partagerLeChoixMultiple` fait le
partage entre ce que le catalogue reconnaît et ce qu'il ne reconnaît pas ; une
seule valeur libre est retenue, parce que la colonne jumelle n'en porte qu'une.

Depuis la **v1.45.0**, `partagerLeChoixMultiple` distingue en plus le MOT
« Autre » — que le relevé écrit dans la colonne pour dire « il y a un texte à
côté » — de la valeur saisie elle-même. Sans cette distinction, la saisie libre
s'ouvrait préremplie avec le mot « Autre » au lieu du texte réel, qui vit dans
sa propre colonne.

`partagerLeChoixMultiple` est exportée du point d'entrée web depuis la v1.44.0 :
un écran qui écrit son propre éditeur à cases applique ainsi la MÊME règle que la
ligne de champ, au lieu d'en écrire une seconde qui finira par en diverger.

**À faire pendant la bascule :** rien n'est cassé, c'est additif. Un écran qui
sert un champ à choix multiple ouvert doit seulement penser à passer `autre`.

## Ce que le design system ne verra pas pour vous

Le contrôle de contraste n'apparie que ce qui vit dans **la même chaîne de
classes**. Un fond posé sur le parent et une couleur sur l'enfant lui échappent —
trois défauts sont passés par là en une seule journée. Pendant la bascule,
**mesurer le rendu**, pas seulement lancer le contrôle.

## Où en est chaque app

| App | Épinglée | Écart |
| --- | --- | --- |
| `fiche-equipement` | `v1.35.0` | à jour |
| `myarquos-mobile` | `v0.1.0` | 32 versions, purement additives |

| `specFile-equipement` | `v1.18.0` | 3 versions, purement additives |
| `myarquos-mobile` | `v0.1.0` | 20 versions, purement additives |

Mettre à jour se fait en une ligne dans `package.json`, puis `npm install` :

```json
"@arquos/design-system": "github:Arquosdev/design-system#v1.21.0"
```

> Ne pas épingler `v1.15.0` ni `v1.18.0` : ces deux tags pointent à côté de
> `main` — voir l'historique de `check-version.mjs`. `v1.19.0` et au-delà sont
> sains.

## v2.16.0 — le site vitrine entre dans le design system (20/09/2026)

Additif, rien à reprendre dans les apps. Deux tokens et une page de vitrine :

- `colors.night` (`#04122A`), la surface de nuit du site arquos.eu. L'application ne s'en sert pas. *(Déplacé en 2.24.0 vers `site.color.night`.)*
- `fontFamilyMono` (DM Mono), pour les valeurs de données. `--arq-font-mono` en CSS, `--font-mono` sous Tailwind. L'application reste en DM Sans partout tant qu'elle n'en a pas l'usage.
- La page **Fondations → Marque et site vitrine** dit ce que le site ajoute à la charte sans la contredire : angles droits, plaques, lignes, mockups, jumeau 3D. Le code du site vit dans `Arquosdev/site`.

## v2.22.0 — l'action de la visionneuse passe sur la photo (21/09/2026)

**Rupture, un seul appelant.** `PhotoViewerAction` gagne un champ **requis** :

```diff
 action={{
   libelle: 'Agrandir',
+  icone: 'agrandir',
   onAction: (photo) => ouvrirAilleurs(photo.url),
 }}
```

Le bouton n'affiche plus son libellé : il est en icône, rond, posé dans le coin
bas-droit de la photo au lieu de l'en-tête. `libelle` reste requis — il nomme le
bouton pour les lecteurs d'écran et s'affiche en infobulle.

Le vocabulaire d'icônes gagne le rôle **`agrandir`** (`MagnifyingGlassPlus`) :
voir plus grand ce qu'on regarde déjà. La loupe et non un `+` nu, parce que le
`+` seul veut dire « ajouter » chez Arquos et qu'un dessin ne peut pas porter
les deux sens.

## v2.25.0 — la visionneuse porte plusieurs actions (22/09/2026)

**Rupture, un seul appelant.** `action` devient `actions`, au pluriel :

```diff
-action={{ libelle: 'Agrandir', icone: 'agrandir', onAction: agrandir }}
+actions={[
+  { libelle: 'Télécharger', icone: 'telecharger', onAction: telecharger },
+  { libelle: 'Ouvrir dans un nouvel onglet', icone: 'ouvrirAilleurs', onAction: ouvrir },
+]}
```

Les boutons se posent en rangée dans le coin bas-droit de la photo, ancrés à
droite : ajouter une action ne déplace pas les précédentes. Trois au plus — la
fiche du composant dit pourquoi le menu ne gagne qu'au-delà.

**Le vocabulaire d'icônes échange un rôle.** `agrandir` (`MagnifyingGlassPlus`)
disparaît — il n'avait qu'un usage, la fenêtre Bubble abandonnée le 22/09 — et
`ouvrirAilleurs` (`ArrowSquareOut`) le remplace : sortir de l'écran courant pour
voir la chose ailleurs, jamais grossir ce qu'on a déjà sous les yeux. Ajouté et
retiré en un jour, donc sans autre consommateur que la fiche équipement.

## v2.27.0 — le chevron d'une entrée dépliante va du bas vers le haut (22/09/2026)

Additif, rien à reprendre. `NavList` : le chevron d'une entrée à `enfants`
pointait vers la DROITE fermé et vers le BAS ouvert — la convention d'un chevron
de gauche, celui qui ouvre une branche d'arborescence. Posé à droite d'une ligne
il se lit comme un menu déroulant : **bas fermé, haut ouvert**. Thomas, le
22/09/2026 : « pointe vers le bas quand fermé et pointe vers le haut quand
ouvert ».

Le chevron d'un `titre` + `repliable`, lui, ne bouge pas : c'est un titre de
section, à gauche, et la convention d'arborescence y est la bonne.

La vitrine gagne la vue `EntreeDepliante` : `enfants` existait depuis la v2.18.0
sans qu'aucune story ne le montre, et c'est pour cela que ce chevron n'avait
jamais été regardé.

## v2.28.0 — toute la ligne d'une entrée dépliante referme (22/09/2026)

Additif, rien à reprendre. `NavList` : la ligne d'une entrée à `enfants` ne
basculait que si elle portait la PASTILLE. Depuis la v2.26.0, un enfant qui
porte la clé de sa mère éteint celle-ci tant que le groupe est ouvert — la ligne
ne refermait donc plus jamais. Thomas, le 22/09/2026 : « je dois pouvoir fermer
la rubrique photo en cliquant sur toute la zone de photos ».

La bascule se décide désormais sur « est-on DANS le groupe ? » — la rubrique
mère ou l'une de ses sections — et non sur la pastille. Dehors, la ligne mène,
même si le groupe était resté ouvert derrière soi.

## v2.30.0 — les choix multiples se reconnaissent, quelle que soit la forme reçue (22/09/2026)

Additif, rien à reprendre. `partagerLeChoixMultiple` reconnaissait une valeur
donnée par son LIBELLÉ mais la rendait telle quelle. L'appelant comparait
ensuite à `o.value` : sur un jeu où valeur et libellé diffèrent, aucune pastille
ne s'allumait dans l'éditeur en ligne, alors que la fiche montre le champ
renseigné. Les **neuf** champs à choix multiples de la fiche équipement étaient
dans ce cas, « type de came » compris.

`connues` sort désormais en **valeur de menu**. Reconnaître une valeur et la
rendre sous le nom du menu sont la même opération ; les séparer laissait à
chaque appelant le soin de la refaire.

Le choix UNIQUE en ligne ne bougeait pas : il passe par `menuDeChoix`, qui
traduisait déjà.

## v2.31.0 — la carte et l'accordéon posent la même barre (22/09/2026)

Additif. `CardHeader` passait `bg-muted` (#F6F7F9) là où le déclencheur
d'`Accordion` pose `bg-bg-subtle` (#FCFDFE). Les deux encadrent les mêmes blocs
dans un même écran, et deux gris à quelques pixels l'un de l'autre se lisent
comme un défaut. La carte prend la teinte de l'accordéon — c'est elle que la
fiche équipement emploie partout ailleurs, en-têtes de tableau compris.

## v2.32.0 — l'arc moyen de la jauge redevient visible (22/09/2026)

Correctif. `Gauge` peignait son palier `warning` avec `var(--color-accent)`.
Or `accent` est **réécrit** par la couche de compatibilité shadcn : elle définit
`--accent` comme une surface de survol (#E1ECFA, bleu très pâle) puis
`--color-accent: var(--accent)`, APRÈS la déclaration Arquos. La seconde
l'emporte, et l'arc se dessinait en bleu pâle sur une piste grise — invisible.
Mesuré dans la vitrine : à 54 %, aucun arc.

Le palier prend `var(--color-warning)`, qui porte exactement le même orange sous
un nom que rien ne dispute.

⚠️ **Le jeton `colors.accent` reste piégé.** Il vaut `core.orange` dans
`src/colors.ts` mais toute classe `bg-accent` / `text-accent` / `border-accent`
rend le bleu pâle de shadcn. Il fait par ailleurs doublon avec `warning`, qui
porte la même valeur. À retirer ou à renommer — décision en attente.

## v2.33.0 — le jeton `accent` est retiré (22/09/2026)

**Rupture, aucun appelant restant.** `colors.accent` valait `core.orange` et
mentait : la couche de compatibilité shadcn définit son propre `--accent` (une
surface de survol, #E1ECFA) puis `--color-accent: var(--accent)`, APRÈS la
déclaration Arquos. Toute classe `bg-accent` / `text-accent` / `border-accent`
rendait donc un bleu très pâle au lieu de l'orange annoncé.

Il faisait par ailleurs doublon : **`warning` porte exactement le même orange**,
sous un nom que shadcn ne dispute pas.

```diff
-className="border-accent"
+className="border-warning"
```

`--accent` et `--color-accent: var(--accent)` restent dans la feuille : ils
appartiennent à shadcn et servent aux états de survol de ses composants. C'est
le doublon Arquos qui disparaît, pas le mécanisme.

Les trois appelants connus ont été corrigés la veille de ce retrait : la jauge
(v2.32.0), l'encart des photos à reprendre et la case retenue du schéma de
synthèse de la fiche équipement.

## v2.34.0 — `--warning` n'est plus `undefined` (22/09/2026)

**Correctif urgent d'une régression de la v2.33.0.** Retirer `colors.accent` a
laissé une ligne le désigner encore, dans le bloc de compatibilité shadcn :
`['--warning', colors.accent]`. La feuille livrée portait donc
`--warning: undefined`, et comme `--color-warning: var(--warning)` la réécrit,
**toute classe `bg-warning` / `text-warning` / `border-warning` est devenue
invalide** — l'arc moyen de la jauge avec.

La ligne désigne `colors.warning`, qui portait déjà le même orange.

**Et le générateur refuse désormais d'écrire une valeur indéfinie.** Ni `check`,
ni la vitrine, ni le contrôle de contraste n'avaient vu passer `undefined` : une
variable invalide ne casse rien, elle rend l'élément invisible, ce qu'aucun
d'eux ne mesure. Le générateur, lui, le sait au moment où il écrit.

## Tag : un fond teinté, une palette refaite (04/11/2026)

`Tag` n'a plus de point sur fond neutre : le mot prend l'encre de sa teinte, sur le fond de la même teinte, sur le web comme sur le mobile.
`tagPalette` est refaite sur les rampes 100 et 800 de Tailwind. Aucune API ne change, mais toutes les pastilles changent d'aspect.

## Tag et Badge : la forme des badges d'Attio (04/11/2026)

`Tag` et les variantes douces de `Badge` prennent la forme des badges d'Attio : 20 px de haut, 4 px d'arrondi, une bordure fine de la teinte du fond, en graisse 500.
`tagPalette` gagne une clé `border` pour chaque teinte. Les encres sont assombries juste assez pour passer 4,5:1.

## RecordRail : le nom d'une entrée dans sa balise, la place du gras réservée (04/11/2026)

Le nom de chaque entrée du rail est dans un `span` à lui, séparé de son compteur. Dans la rangée des sous-entrées, la largeur du gras est réservée : choisir une entrée ne décale plus ses voisines.
