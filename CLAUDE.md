# Design system Arquos — pour les agents

> **La connaissance d'Arquos est dans ClickUp, pas ici.** Avant de coder, lire par le connecteur ClickUp : [Commencer ici](https://app.clickup.com/90151390837/docs/2kyq23kn-715/2kyq23kn-3435), la ligne de ce dépôt dans l'[Inventaire des systèmes](https://app.clickup.com/90151390837/docs/2kyq23kn-715/2kyq23kn-3395), et les [Décisions d'architecture](https://app.clickup.com/90151390837/docs/2kyq23kn-715/2kyq23kn-3015). Une décision nouvelle s'écrit là, jamais dans un fichier. Aucun fichier `.md` de documentation ne se crée dans ce dépôt : ce fichier ne contient que ce que l'outil exige pour y travailler.

Source de vérité unique du design : tokens et composants partagés. Consommé par
`Arquosdev/mobile` et `Arquosdev/specFile-equipement`.

## Les cinq règles

1. **Chercher dans `dist/catalog.json` avant d'écrire un composant.** Le rôle
   cherché y figure peut-être.
2. **Chercher chez shadcn/ui avant d'en créer un.** Voir « Partir de shadcn ».
3. **Jamais une valeur de design en dur.** Ni `#0D5AB7`, ni `16px`, ni `z-50`,
   ni `duration-200`. Toujours un token.
4. **Jamais la palette brute dans un composant.** `colors.primary`, pas
   `palette.blue[600]`. La CI le refuse.
5. **Ne pas mettre les apps à jour.** Elles restent sur leur version le temps
   que la base se construise ; la bascule se fera d'un coup. Toute PR qui change
   une règle ou une API s'inscrit dans `MIGRATION.md`.

Si le token ou le composant manque : ne pas l'inventer dans l'app, l'ajouter ici.

## Choisir un token

| | |
| --- | --- |
| Couleur | `colors.*` — jamais `palette.*` |
| Espacement | base 4 ; `base` (16) par défaut, `sm` (8) entre proches |
| Arrondi | `md` (8) ; `full` seulement sur un carré |
| Typographie | les préréglages (`typography.body`), jamais recombiner. Un titre de section DANS un formulaire : `overline`, en capitales |
| Icône | un **rôle** (`<Icon role="delete" />`), jamais un dessin |

| Hauteur de contrôle | `h-(--arq-control-sm)` (30, la hauteur des boutons et des champs), jamais `h-[30px]` |
| Empilement | `z-(--arq-layer-flottant)`, jamais `z-50` |
| Durée | `duration-(--arq-duration-normal)`, jamais `duration-200` |
| Bordure | `border-(length:--arq-border-epais)`, jamais `border-[1.5px]` |

Chaque token porte une description dans `dist/tokens.json` : la lire plutôt que
deviner d'après le nom. La page **Fondations → Tous les tokens** de la vitrine
donne les 95 entrées avec leurs trois écritures — TypeScript, classe Tailwind,
variable CSS.

**Trois pièges de couleur.**

- `textSubtle` **n'est pas une couleur de texte** (3,14 sur blanc). Icônes,
  chevrons, bordures. Pour un texte discret : `textMuted` (5,34).
- **Les teintes d'état vont par paire** : `bg-success-bg` avec
  `text-on-success-bg`. Jamais `text-success` dessus (2,77). Idem `danger`,
  `warning`, `info`.
- **Ne jamais ajouter de taille de police.** L'échelle est calibrée sur l'usage.

**Empilement — la règle qui tient l'échelle** : un élément flottant passe
au-dessus de la surface qui l'a ouvert. Toute surface pouvant contenir un menu se
place donc sous `flottant`.

| | | |
| --- | --- | --- |
| `panneau` | 50 | panneau latéral, tiroir |
| `flottant` | 60 | menu, sélecteur, infobulle |
| `plein-ecran` | 70 | visionneuse, palette |
| `notification` | 80 | ce qui reste visible quoi qu'il arrive |

## Modifier un token

1. Éditer `src/<fichier>.ts`
2. `npm run build` — régénère `dist/`
3. Prendre un **numéro de version libre** (la CI refuse un numéro déjà taggé)
4. Committer `src/` et `dist/` ensemble

## Publier

Le paquet est privé, sur GitHub Packages : `@arquosdev/design-system` (GitHub
impose la portée du propriétaire du dépôt). Les apps l'installent sous l'alias
`"@arquos/design-system": "npm:@arquosdev/design-system@<version exacte>"`,
donc leurs imports ne changent pas.

Un tag `v<version>` poussé publie (`.github/workflows/publier.yml`). Deux lignes,
jamais mêlées : `main` publie sous l'étiquette `production` (`2.x.y`), `refonte`
sous l'étiquette `refonte` (`2.x.y-refonte.n`). Le workflow refuse une version
qui ne porte pas la marque de sa ligne. Une app ne voit un changement qu'après
la publication ET la montée de son numéro épinglé.

## Saisir une valeur : quel composant

| La valeur… | Prendre |
| --- | --- |
| se tape, courte | `Input` |
| se rédige, longue | `Textarea` |
| se choisit parmi 2 à 6 visibles | `RadioGroup` |
| parmi 7 à 12 | `Select` |
| au-delà de 12 | `Combobox` |
| vraie/fausse, validée plus tard | `Checkbox` |
| vraie/fausse, **appliquée aussitôt** | `Switch` |
| **déjà affichée dans une fiche** | `FieldRow` |

Le seuil de 12 vit à un seul endroit : `SEARCH_THRESHOLD`, dans
`components/combobox/combobox.logic.ts`. `FieldRow` passe de `Select` à `Combobox`
au-delà, `MultiFilter` y ajoute sa recherche ; les fiches y renvoient sans recopier
d'autre chiffre.

**Le libellé est toujours À GAUCHE** (190 px), jamais au-dessus du champ sur un écran
large : dans un panneau, chaque ligne est un `FieldRow mode="input"` qui porte le
contrôle choisi ci-dessus. Une app le vérifie avec `scripts/check-champs.mjs <dossiers>`
(Louis, 09/12/2026, 1246t8z8h34 ; voir la fiche de `FieldRow`).

`Checkbox` et `Switch` ne sont pas interchangeables : la case attend un
« Enregistrer », l'interrupteur s'applique en basculant.

## Montrer des lignes : quel tableau

| Les lignes… | Prendre |
| --- | --- |
| font l'écran d'une liste (filtres, tri, sélection, pages) | `RecordTable` |
| font une **rubrique de fiche** (Contrats d'un client, États d'un équipement) | `SectionTable` |
| comparent des mesures d'un même objet | `DataTable` |

`SectionTable` est le tableau des fiches, sur le modèle des Contrats d'un client
(Thomas, 09/11/2026) : titre et compte, tableau d'un bord à l'autre, filet
au-dessus, densité des listes, icône obligatoire dans chaque en-tête. Une app le
vérifie avec `scripts/check-tableaux.mjs <dossiers>`.

## Charte de design (anciennement « Composer une page »)

La page de référence pour l'équipe est « Charte de design » dans ClickUp (dossier Design du document Documents), tenue à l'identique de cette section ; une règle nouvelle s'écrit aux deux endroits, datée (Louis, 12/11/2026).

Tirées des écrans revus avec Thomas (novembre 2026). Elles valent pour toute page
d'Arquos V2 : fiche, liste, Facturation, Pièces et stock. Deux principes les
tiennent ensemble : **cohérence** (une même chose se dessine toujours de la même
façon) et **minimalisme** (rien qui ne serve à lire ou à agir).

**Validé par Louis le 12/11/2026 sur la fiche Équipement** (essai « fiche en cartes »,
d'après Supabase) ; ces règles remplacent les blocs « à plat » de novembre.

**Remplacé sur les fiches le 09/12/2026 (voir « Des fiches sans cartes » plus bas).** **Page blanche, à plat ou en cartes.** Le fond de la zone est blanc ; le gris est réservé
à la barre latérale (`navBg`). Une rubrique qui n'est QU'UN tableau ou une liste en fait le
sujet de la page : à plat, d'un bord à l'autre, sans carte ni largeur maximale. Une rubrique
qui EMPILE des blocs (groupes de champs, un résumé suivi d'un tableau) les sépare par des
cartes (`Surface`, `FieldSurface`) : une carte sépare des blocs, elle n'encadre jamais un
élément seul. Son contour est son ombre (`shadow-surface`), sans bordure.

**Les cartes, 02/12/2026** — **remplacé sur les fiches le 09/12/2026** : les cartes ne restent que HORS d'une fiche (Louis, après Attio, Shopify, Mangomint et Polar). Fond blanc, cartes
blanches : TOUTE carte (`Card`, `AccordionItem`, `StatTile`, `DataTable`, `Surface`) se détache
par `shadow-surface` seule, sans bordure et sans fond gris ; traits et séparateurs gardent
`border-border-soft`, ce qui se clique `border-border`. Un groupe de CHAMPS garde son titre
au-dessus de sa carte (`Group`) ; une carte AUTONOME (widget, encart, panneau) le porte dedans,
bouton à droite (`CardHeader`, `CardActions`), avec la même marge À L'ŒIL en haut, en bas et à
gauche du titre : `px-base py-md`, l'interligne ajoutant ce qui manque en haut et en bas.

| Règle | Comment |
| --- | --- |
| **Une liste d'objets est toujours un tableau** | Plusieurs lignes qui partagent les mêmes colonnes : `RecordTable`, `SectionTable`, ou `DataTable` pour des mesures. Jamais une liste de cartes. Une carte ne sert qu'à un bloc de champs d'un même objet, ou à un petit résumé de liens vers d'autres objets (l'identité d'une fiche) |
| **Largeurs** | **Remplacé le 09/12/2026 : les champs se répartissent en colonnes d'au moins 340 px, 2 à 4 selon l'écran (voir plus bas).** Une rubrique de champs s'étend jusqu'à 1 440 px ; ses cartes prennent toutes la largeur de la rubrique (jamais deux cartes côte à côte, sauf les petites cartes de liens et les cotes par zone) ; ce sont les CHAMPS qui passent sur deux colonnes au-delà de 900 px de carte, jamais trois. Une rubrique à plat prend toute la largeur. Marge de page 24 px (sur la verticale du nom de la fiche et des onglets) |
| **Un seul titre d'écran, `PAGE_TITLE`** | Le `h1` de tout écran, titre de liste, nom de fiche, Tableau de bord, Paramètres et ses rubriques, pages de configuration, connexion, portail : `PAGE_TITLE` (`headline`, 22 px, graisse 700, `brand`). `PageHeader` et l'en-tête d'une fiche le lisent ; un écran qui pose son `h1` lui-même le prend aussi, sans lui ajouter de classe de texte. Le nom d'une fiche n'est pas en `IDENTIFIER` (Louis, 14/11/2026 : « la même police que les noms des pages »). La police vient du corps de page : DM Sans, ou celle de la marque dans le portail |
| **Trois niveaux de titre** | Nom de la fiche 22 px (`PAGE_TITLE`) ; titre de rubrique (19 px, `title`) masqué à l'écran quand il répète l'onglet, gardé pour le lecteur d'écran ; titre de groupe 13 px, graisse 600, gris (`GroupTitle`) — **remplacé le 09/12/2026 : titre de rubrique à l'encre principale, 15 px, graisse 600, filet dessous**, 8 px au-dessus de sa carte, 24 px entre deux groupes |
| **Le nom d'une fiche sur une ligne** | Trente-deux caractères de large au plus (`max-w-[32ch]`), « … » au-delà, le nom complet au survol (Louis, 12/11/2026) |
| **Les boutons d'en-tête, partout pareil** | Sur une FICHE, UN SEUL bouton : « Actions », le bleu, tout à droite (Louis, 14/12/2026, ticket 1246t8z99we : « Il faudrait un seul bouton d'action partout, toujours. Le bouton secondaire rentrerait dans le drop-down »). Plus de secondaire de l'onglet, plus d'action seule en bouton : même un geste unique est une entrée du menu. Le menu a deux parties séparées d'un trait : les gestes de toute la fiche (l'étape suivante en tête), puis ceux de l'onglet ouvert, sous le nom de l'onglet, qui changent avec lui ; les suppressions en dernier, en rouge, sous un trait. Seul un outil d'icône seule (la loupe) reste à côté de lui. Sur une LISTE, rien ne change : le bouton de création est le bleu, « Actions » en contour à sa gauche, au plus un secondaire. Jamais deux bleus, jamais une suppression en bouton ; le menu « Actions » est en texte seul, sans aucune icône. `HeaderActions` mesure la rangée au rendu et dit un écart en console (`headerActionsDefects`, `{ record: true }` sur une fiche, `menuIconsDefect`) |
| **Un bouton à texte n'a pas d'icône, partout** | Tous les boutons du produit, pas seulement ceux d'en-tête (Louis, 14/12/2026, ticket 1246t8z99we, règle validée le même jour : « un bouton qui a du texte n'a pas d'icône »). Trois exceptions : le « + » d'un bouton qui crée (« + Nouveau client », « + Nouvelle version », rôle `add`), le chevron d'un bouton qui ouvre un menu (« Actions ▾ », `expand` / `collapse`), et le bouton sans texte, qui n'a que son icône (loupe, croix : `IconButton`). La barre d'outils au-dessus des tableaux (Filtres, Colonnes, Exporter : `Toolbar`) garde les siennes. La roue d'un geste en cours (`loading`) est un état, pas une icône. Défait la règle du 09/12/2026 (« une icône sur chaque bouton », ticket 1246t8z8pyt). `buttonIconDefect` la juge, lu par `HeaderActions` au rendu et par le garde des consommateurs |
| **À droite du nom, trois pastilles au plus** | Dans cet ordre : 1) l'ÉTAT de l'objet, une seule, à la couleur d'état (vert terminé, bleu en cours, orange à faire, rouge en retard ou en défaut, gris clos ou brouillon) ; 2) UNE alerte qui demande d'agir, rouge ou orange, seulement s'il y en a une ; 3) le CHIFFRE clé en gris neutre, seulement pour un objet qui a un montant (facture, devis, contrat). Tout le reste (nature, type, étape) va dans la colonne d'informations. Jamais de texte gris nu ni de couleur décorative (Louis, 12/11/2026) |
| **La colonne d'informations** | À droite de chaque fiche, 360 px, sous le filet de la barre d'onglets principale (qui couvre toute la largeur) jusqu'en bas ; la seconde rangée d'onglets ne couvre que la zone de gauche ; l'en-tête de la fiche n'a pas de filet, il se fond dans la barre d'onglets ; filet vertical doux, défilement propre (`RecordZone aside`) : les Rattachements en lignes (icône de l'objet, rôle, nom en lien), puis l'essentiel en lignes de champs compactes (`DetailGroup`, `DetailRow`, `DETAIL_FIELD_ROWS`) : une sélection courte (8 lignes au plus) et un `GroupLink` « Voir tout » vers l'onglet du détail. Rien en carte dans la colonne ; un filet doux SOUS chaque titre de groupe, à la hauteur du filet de la barre d'onglets secondaire, la croix centrée sur le premier titre, aucun filet entre les lignes, et chaque libellé aligné sur la première ligne de sa valeur (Louis, 12/11/2026). **Affichée sur un écran assez large (1 280 px et plus)** ; une croix discrète en haut à droite de la colonne la ferme, le bouton fantôme « Informations » au bout de la barre d'onglets principale (`RecordRail fin`, jamais un onglet) la rouvre ; le choix se retient pour le visiteur (navigateur), sur toutes les fiches, sans préférence de compte ; aucune icône devant les libellés de la colonne ; plus étroit, son contenu devient automatiquement l'onglet « Informations », en cartes, les rattachements en petites cartes en grille. Colonne affichée, l'onglet Général disparaît s'il ne lui reste rien (Louis, 12/11/2026) |
| **Exception : un Général qui est un tableau de bord** | Une fiche qui a un vrai contenu de suivi (l'Équipement) garde son onglet Général, et c'est sur lui qu'on arrive : « à gauche ce qui bouge, à droite ce qui identifie ». Général montre l'état, ce qui est à traiter, la connaissance, les photos et les écarts ouverts ; la colonne porte les Rattachements, l'identité et le contrat, et rien de ce qui y est ne se répète dans Général. En mode onglet, ce contenu de colonne devient l'onglet « Informations », juste après Général, ses rattachements en cartes (Louis, 12/11/2026) |
| **Une seule police, DM Sans** | Aucune autre police nulle part : ni DM Mono, ni mono du système (Louis, 14/11/2026 : « arrêter d'utiliser la police DM Mono, n'utiliser que la police DM Sans »). Le jeton mono n'existe plus, et le thème Tailwind retire `font-mono` et met code et pre en DM Sans. Des chiffres qui doivent s'aligner (un numéro, un montant en colonne) prennent `tabular-nums`. L'identifiant principal de chaque objet, code ou nom, s'écrit en DM Sans 500 aux chiffres alignés (`IDENTIFIER`) : colonne principale de toute liste et de tout tableau de rubrique, nom de la fiche, rattachements de la colonne d'informations, cartes d'identité ; coupé dans un tableau, il se lit en entier au survol (13/11/2026) |
| **Un immeuble sans nom se dit par son adresse** | Partout où un immeuble est nommé (liste, en-tête, colonne, cartes, menus, ⌘K, fil d'Ariane, onglet du navigateur) : jamais « Sans nom », jamais une case vide |
| **Rien sous le nom de la fiche** | Plus de ligne d'informations sous le nom (« Adresse … · Téléphone … ») : les liens vers les objets parents sont les Rattachements de la colonne d'informations (en lignes), ou, en mode onglet, des cartes d'identité en tête de l'onglet « Informations » (icône de l'objet, libellé, nom, une ligne de précision) ; les rappels de champs ne se recopient pas. La ligne du nom garde ses pastilles (statut, rôles, alertes) (Louis, 12/11/2026) |
| **Actions de rubrique dans l'en-tête de fiche** | Le geste d'une rubrique ou d'une sous-rubrique (« Nouvelle affaire », « Nouvelle version ») est une entrée de la partie « onglet » du menu « Actions » de la fiche, et suit l'onglet actif (14/12/2026, ticket 1246t8z99we ; il était un bouton à gauche d'« Actions » depuis le 12/11/2026). La loupe de recherche de champ reste à gauche d'« Actions ». Un bouton qui ne concerne qu'un groupe reste à droite du titre de son groupe ; le geste d'un titre de groupe est un `GroupLink` (13 px, 500, `primary`) |
| **Densité** | **Un cran au-dessus depuis le 30/12/2026 (Louis, ticket 1246t8zc0fm : « tout était très petit »).** Texte courant 15, cellules de tableau 14 (lignes d'environ 36 px), libellés ET valeurs de champ 14 en graisse 400, lignes de champ de 32 px × 16 (`FIELD_PAIR`, l'échelle de la colonne d'informations, partout : `FieldRow`, cartes de champs, `DetailRow`, lignes dessinées par l'appelant ; Louis, 14/11/2026), barre d'onglets 36 px, légendes 13 |
| **Une seule loupe** | La recherche d'une liste et celle des champs d'une fiche ont le même dessin : un bouton d'icône secondaire de 30 × 30 (`IconButton` contour = le secondaire de `Button`, une ombre pour contour) (Louis, 12/11/2026) |
| **Boutons uniques** | 30 px, 13 px graisse 500, icônes 14, rembourrage 10 ; principal en relief (`relief-primary` à côté de `bg-primary`, `reliefNative` au mobile, 29/12/2026) ; secondaire blanc contouré d'une ombre, à dégradé gris très léger (`relief-outline`) ; « Supprimer » en relief rouge (`relief-destructive`) ; inactif gris et à plat (`shadow-control-inactive`) ; un seul bleu vif par page ; tout ce qui se clique sur une même ligne a cette taille (segments, recherche, menus, puces, boutons d'icône 28 × 28) |
| **Champs à la taille du bouton** | Tout contrôle de saisie (`Input`, `PasswordInput`, `SelectTrigger`, `Combobox`, `DateField`, `ColorField`, l'éditeur de `FieldRow`) fait 30 px en 13 px, comme le bouton par défaut ; `Textarea` écrit en 13 px (Louis, 14/11/2026 : « tous les inputs sont un peu gros »). Un champ plus grand se déclare chez l'appelant, avec sa raison |
| **Une mesure par rôle, partout** | Titre d'écran `PAGE_TITLE`, titre de bloc `GROUP_TITLE`, paire libellé / valeur `FIELD_PAIR`, en-tête de colonne `TABLE_HEAD`, cellule et totaux sous un tableau en 14 px, champ à la taille du bouton. Un écran ne recompose aucune de ces pièces. Exceptions voulues : une identité en 500 (`IDENTIFIER`), l'onglet et l'entrée du rail courants en 600, le menu `size="sm"` posé parmi les boutons, le numéro du jour d'un agenda (balayage mesuré du 15/11/2026) |
| **Pastilles uniques** | `Badge`/`Tag`/`StatusBadge` : 22 px, arrondi 6, fine bordure de la teinte, 13 px ; jamais de pilule ronde dessinée à la main |
| **Onglets** | Onglets principaux et secondaires d'un seul dessin (`RecordRail`, `SubTabs`) : texte, onglet actif en graisse 600 (place du gras réservée) et trait de 2 px au ras du filet, jamais rogné ; **aucun compte dans un onglet** ; le focus au clavier seulement (`focus-visible`), en anneau fin dans l'onglet ; chevrons quand la rangée déborde (Louis, 12/11/2026) |
| **Un tableau seul colle à la barre d'onglets** | Une rubrique qui n'est qu'un tableau commence directement sous la barre : son filet du bas, puis la ligne d'en-tête du tableau, sans bande blanche ; une rubrique en cartes garde ses 24 px sous la barre (Louis, 12/11/2026) |
| **Arrondis** | Commande (bouton, champ, pastille) 6 ; carte, menu, popover, info-bulle 8 ; boîte de dialogue, palette 12 ; un panneau collé au bord : 0 |
| **Créer depuis le corps de la page** | Le bouton de création de l'en-tête (« Nouvelle note », « Nouveau client ») se double dans l'état vide (son bouton, en secondaire). Rien à câbler : `PageHeader` et l'en-tête de fiche marquent leur zone (`data-actions-en-tete`), `EmptyState` y lit le bouton qui crée et le déclenche (Louis, 12/11/2026, d'après ClickUp et Notion). **Une ligne « + » discrète en fin de tableau, façon Airtable** (Louis, 13/11/2026), sous la liste principale et sous un tableau de rubrique qui propose une création ou un ajout : une ligne de 32 px portant l'icône `add` de 14 px puis son libellé en 13, en gris, alignés sur la première colonne et tenus à gauche quand le tableau défile ; au survol, fond très pâle et texte plus foncé ; le filet doux de toute ligne, rien de plus. C'est un lien de fin de tableau, pas un bouton — mais un vrai bouton couvre la ligne. Le libellé se compose comme celui de l'en-tête (« + Nouvel immeuble »), et c'est EXACTEMENT la même ligne partout, liste comme fiche. Elle ouvre le MÊME panneau que le bouton de l'en-tête, qui reste (`RecordTable` et `SectionTable` : `onAdd`, `addLabel`). Les lignes « + Nouveau … » d'avant, trop grosses, ne reviennent pas |
| **Rattacher un objet existant : un panneau latéral** | Rattacher ce qui existe déjà (un relevé à une affaire, un équipement à un contrat, des champs à une campagne, un contact, un fournisseur, un document…) se fait TOUJOURS par un panneau latéral à droite (`Sheet`), comme une création : titré par le geste (« Ajouter un relevé »), le champ de recherche en tête, les candidats en lignes dessous (un `RecordTable`, l'identité en `IDENTIFIER`), une case par ligne pour en prendre un ou plusieurs, « Ajouter » dans le pied et « Annuler » à sa gauche. Jamais un popover ni un champ posé sous un bouton (Louis, 13/11/2026 : le popover était « crado »). **Une création aussi** : « Nouveau relevé », « Nouveau devis » s'ouvrent dans le panneau latéral standard (`Sheet`), titré par le geste, ses champs dans le corps, « Annuler » puis « Créer … » dans le pied ; jamais dans un popover ni un menu (Louis, 13/11/2026) |
| **État vide unique** | `EmptyState` : centré, l'icône dans un carré blanc contouré, un titre court, une ligne qui dit ce qui viendra, le geste en secondaire. Jamais une phrase grise posée seule. **Jamais dans une carte ni un cadre** : une rubrique entièrement vide pose son état vide sur la page, sans cadre ni ombre ; un groupe vide d'une rubrique en cartes est CACHÉ, titre compris : pas de « 0 » dans un titre de groupe, pas de carte qui ne contient qu'une phrase d'absence (Louis, 12/11/2026) |
| **Un champ, une seule mise en page** | Libellé gris à gauche sur 190 px, valeur à droite, partout : fiche, panneau de création ou de modification, Réglages, portail ; au-dessus seulement sous 640 px. Pas d'icône devant un libellé. L'aspect de la valeur dit le clic : pointillés = valeur de l'objet, se corrige ; bleu = un autre objet, s'ouvre ; texte simple = calculé, se lit. Toute valeur propre à l'objet se corrige partout où elle s'affiche (colonne d'informations comprise), par un chemin d'écriture vérifié au serveur. Un vide qui se corrige dit « Ajouter ». `FieldRow` (lecture) et `FieldRow mode="input"` (saisie) ; `scripts/check-champs.mjs` (Louis, 09/12/2026) |
| **Modifier en ligne quand c'est pertinent** | Une valeur simple se corrige là où on la lit (pointillé de `FieldRow`). Un panneau reste pour plusieurs champs à la fois, une confirmation ou une création |
| **Un seul bandeau de tête, un seul filet** | Une page SANS fil d'Ariane : le nom de l'agence (barre latérale) et l'en-tête de la page (`PageHeader`) font exactement la même hauteur, `--arq-bandeau-tete` (60 px), contenu centré dedans ; leurs deux filets se rejoignent à la verticale de la barre et tombent au même pixel (listes, Facturation, Pièces et stock, À faire, Tableau de bord, Notifications). La hauteur se déclare UNE fois dans le design system ; égaliser les marges ne suffit pas, les deux contenus n'ayant pas la même hauteur, et une cote recopiée vieillirait en silence. Une page AVEC un fil d'Ariane prend le rythme de tête ci-dessous : cent pixels ne tiennent pas dans soixante, donc elle n'a pas de filet non plus et se fond dans ce qui suit, comme une FICHE (Louis, 13/11/2026) |
| **L'en-tête d'un panneau sur le bandeau** | `SheetHeader` et l'en-tête de `Drawer` font au moins `--arq-bandeau-tete` (60 px, bordure comprise) : le filet d'un panneau ouvert tombe au pixel de celui de la liste derrière et du nom de l'agence (Louis, 14/11/2026). Sur une fiche, l'en-tête n'a pas de filet : celui du panneau prolonge celui de la barre latérale |
| **Un seul fil d'Ariane** | `Trail`, et rien d'autre : une page à `PageHeader` le reçoit par sa prop `parent`, une fiche par son en-tête. Le dessin est celui des fiches — parent et page courante en `text` graisse 500, 12 px, chevron `textSubtle`, 20 px de haut. **Pas de bleu** : le parent était en `primary` sur les pages à `PageHeader`, en gris sur les fiches, et Louis a tranché pour le gris (13/11/2026) — « le discret, qui ne tire pas l'œil ». Un fil d'Ariane se lit quand on le cherche, il ne s'annonce pas |
| **Le rythme de la tête de page, partout le même** | Vingt pixels au-dessus du fil, douze entre le fil et le nom, seize sous le nom : `PAGE_HEAD` dans le design system, lu par `PageHeader` ET par l'en-tête d'une fiche. Aucun consommateur ne recopie ces cotes. Mesuré au rendu, à 1 280 et 1 440 px : le fil tombe de 20 à 40, le nom de 56 à 80, sur une fiche comme sur une page de paramètres. Ils étaient à seize pixels l'un de l'autre, et on le lisait en passant d'une page à l'autre (Louis, 13/11/2026) |
| **De l'air sous l'en-tête** | 16 px entre la ligne du nom (et ses pastilles, ses boutons) et la barre d'onglets principale, partout (Louis, 12/11/2026) |
| **Une seule marge de page, un seul squelette** | Tout ce qui commence à gauche (en-tête de fiche, barres d'onglets, contenu à plat ou en cartes, listes) tombe sur la même verticale : 24 px (16 sur un téléphone). Un état de chargement reproduit la page chargée, mêmes marges, mêmes largeurs, colonne comprise ; un seul gris de squelette, celui de `Skeleton` (Louis, 12/11/2026) |
| **Pas de phrase qui décrit** | Aucune ligne grise qui décrit, résume ou explique ce qu'on voit (« N éléments… », « Ces valeurs… », « Cliquez sur… ») au-dessus ou au-dessous d'un bloc, d'un tableau ou d'un bouton. Une information indispensable qui ne se lit nulle part ailleurs (refus, erreur, avertissement réglementaire, état) prend le `Banner` ; une information utile devient une donnée (colonne, pastille). Seul un état vide garde sa phrase (Louis, 12/11/2026) |
| **Pas de décompte à côté d'un titre** | Ni titre de page, ni titre de groupe, ni tableau de rubrique, ni onglet ne porte de compte (`PageHeader`, `GroupTitle` et `SectionTable` l'ignorent). Le titre d'une liste est seul (« Équipements ») ; seuls restent le total dans le pied du tableau, le compte d'un état vide et celui d'une barre de sélection (Louis, 12/11/2026) |
| **Le pied d'un tableau** | `TableFooter`, sous toute liste et tout tableau qui se pagine : 42 px (`--arq-control-lg`), filet doux au-dessus, sans fond, 13 px gris. À GAUCHE la pagination « ‹ 1 / 34 › » (boutons d'icône secondaires de 30 × 30, le compteur entre eux) ; au CENTRE le total, « 828 équipements », filtres compris, le mot tiré de la déclaration de l'objet et au singulier sous deux, à égale distance des deux groupes ; à DROITE « 25 par page », au format d'un bouton secondaire (28 px, 12 px, chevron 14). C'est le seul endroit où vit le total d'une liste (Louis, 12/11/2026) |
| **Le rond de l'assistant a sa place** | Il flotte en bas à droite, et l'application lui garde sa place depuis ses variables (taille, décalages), jamais une cote recopiée : le pied d'un tableau s'arrête 16 px avant lui, et toute zone qui défile garde en bas de quoi faire passer sa dernière ligne au-dessus de lui (Louis, 12/11/2026) |
| **Multiples de 4 seulement** | Toujours un token de `spacing` ; une cote qui n'en est pas un se compose de tokens (`calc(var(--spacing-sm)+var(--spacing-xxs))`) |
| **Filtrer : un seul chemin** | Une liste qui a des Filtres n'ajoute ni bouton ni pastille pour le même critère |
| **Choisir une vue, c'est un onglet** | Une rangée qui fait choisir UNE vue d'un contenu parmi plusieurs (sélection exclusive) est une barre d'onglets secondaire (`SubTabs`, le dessin des sous-rubriques de Maintenance), posée sous la barre principale ; jamais des pastilles ni des boutons. Les pastilles à sélection MULTIPLE restent des `FilterChips` ; une liste qui a déjà le panneau « Filtres » n'en ajoute pas (Louis, 12/11/2026) |
| **Un chargement ne s'écrit jamais, il se dessine** | Aucun « Chargement… », « Enregistrement… », « Envoi… » : ce qui charge prend la forme du contenu qui arrive (`Skeleton`), aux mêmes marges, d'un seul gris ; un menu ou des suggestions qui chargent montrent trois lignes (`SkeletonRows`) ; un geste court sur un bouton passe par `loading` (roue de 14 px à la place de l'icône, bouton désactivé, libellé inchangé ; aussi `AlertDialogAction`, `FileField`). Le texte reste pour le lecteur d'écran (Louis, 12/11/2026) |
| **Une seule barre de progression** | `ProgressBar` : 4 px, coins entièrement arrondis (piste et remplissage), couleur par seuil ; `Meter` la dessine aussi. Aucune barre dessinée à la main (Louis, 12/11/2026) |
| **Menus à la densité d'un menu** | `MenuItem` dans un `PopoverContent` + `MENU_CONTENT` : entrées de 30 px en 14 px, **en texte seul, sans prop `icon`** (Louis, 15/12/2026, ticket 1246t8z9gn1 : seuls la coche d'un choix, `selected`, et le chevron d'un sous-menu restent), filets fins (`MenuSeparator`), l'entrée destructive en rouge isolée en bas ; arrondi 8, ombre de fenêtre, rembourrage 4 px (Louis, 12/11/2026) |
| **Panneaux latéraux** | `Sheet` et `Drawer` collés au bord : arrondi 0, un filet de 1 px `borderSoft` à gauche et l'ombre légère (`shadow-card`), jamais l'anneau d'une fenêtre en plus ; titre 17 px graisse 600, pas de sous-titre qui décrit, croix en bouton d'icône fantôme de 30 px ; leurs boutons à 30 px (Louis, 12/11/2026) |
| **Le pied d'un panneau** | Les boutons groupés à DROITE, « Annuler » puis le bleu, toujours le dernier ; un geste à part (Supprimer, Retirer, Remettre par défaut, Éprouver la connexion) seul à gauche par `mr-auto` ; rien au milieu ; un bouton seul (« Fermer », « Terminé ») à droite en `outline`, bleu seulement s'il fait avancer le travail ; confirmer une suppression : `destructive` à la place du bleu ; jamais `ghost` ni `secondary`. `SheetFooter` et `AlertDialogFooter` le portent (Louis, 02/12/2026, 1246t8z7g5t ; remplace « Annuler à gauche, l'action à droite ») |
| **Un onglet vide n'apparaît pas** | Un onglet ou un sous-onglet qui n'a rien à montrer ne paraît pas, et la fiche s'ouvre sur le premier qui a du contenu ; le calcul se fait au serveur avec les données de la fiche, jamais en affichant puis en cachant. Exception : un onglet dont la rubrique propose une création (« Nouvelle note ») reste, avec son état vide (Louis, 12/11/2026) |
| **L'anneau de focus au clavier seulement** | `focus-ring` (`:focus-visible`), `focus-ring-within` (un champ enveloppé qui a `:focus-visible`) ; jamais `focus:` ni `focus-within:` sur ce qui se clique. Un panneau, une boîte de dialogue, un menu ou la palette refermés À LA SOURIS ne rendent pas le focus à leur gâchette (`_lib/modalite`) : sinon l'anneau restait autour du bouton après un clic (Louis, 12/11/2026) |
| **Les champs vides se replient** | **Remplacé le 09/12/2026** : vides masqués par défaut, un seul bouton « Tout afficher » au bout des sous-onglets (voir plus bas) |

### Des fiches sans cartes, quatre formats de rubrique (09/12/2026)

Décidé par Louis le 09/12/2026 (ticket 1246t8z8h9z). Louis : « on enlève la notion de carte […]
c'est plus cohérent avec le reste du logiciel », puis « il faut se forcer à limiter le nombre de
formats […] parfois c'est sur 2 colonnes, parfois sur une seule […] on s'y perd ». Remplace sur
les fiches les cartes du 12/11 et du 02/12. Copie de la Charte de ClickUp, à tenir à l'identique.

| Règle | Comment |
| --- | --- |
| **Aucune carte sur une fiche** | Ni ombre, ni fond, ni cadre autour d'une rubrique. Les rubriques s'empilent sur toute la largeur de la zone, le même espace entre deux rubriques partout |
| **Une seule tête de rubrique** | Toujours un titre, jamais de rubrique sans titre. Titre à l'encre principale (`text`), 15 px, graisse 600 : foncé, pour que la page ait une structure. Un filet doux dessous. Le geste (« Modifier », « Voir le plan ») ou le badge de la rubrique à droite du titre, tout à droite, au-dessus du filet. Même tête dans la colonne d'informations (`RecordSection`, `DetailGroup`) |
| **Une seule verticale** | Titre, filet, lignes et alertes commencent sur la verticale des sous-onglets. Un seul usage du filet : sous un titre de rubrique. Aucun filet entre les éléments d'une Liste ni entre les champs (Louis, 09/12/2026 : « il y a trop de lignes […] des lignes à deux usages […] ça complique la lecture »). Seul le fond de survol marque une ligne ; seul un Tableau garde ses traits de ligne |
| **Quatre formats (plus la Galerie des photos), et rien d'autre** | 1) Indicateurs (`IndicatorsSection`) : une rangée de chiffres clés (libellé, grand chiffre, sous-ligne), titrée « Indicateurs », au plus une par onglet, en tête ; la période va dans le libellé du chiffre (« Facturé sur 12 mois »). 2) Champs (`FieldsSection`) : libellé / valeur, le seul format en plusieurs colonnes. 3) Liste (`ListSection`, `ListRow`) : une ligne par élément, toujours sur une seule colonne, sans filet entre les éléments ni icône à gauche (Louis, 09/12/2026, sur « À traiter » : « ça ne sert pas à grand chose »), badge, lien ou chevron à droite (« À traiter », « Contrôles réglementaires », « Dans la maintenance »). 4) Tableau (`SectionTable`) : des données en colonnes. Une seule exception, réservée aux photos : 5) Galerie (`GallerySection`), des vignettes sous la même tête de rubrique (« Toutes les photos » à droite), choisie par Louis le 09/12/2026 parce qu'une photo se regarde. Ni tuiles, ni grille de liens |
| **Les colonnes suivent l'écran** | Les champs d'une rubrique se répartissent en colonnes d'au moins 340 px environ (`FieldColumns`) : 2 sur un portable de 1 440 px avec la colonne d'informations, 3 à 1 920 px, 4 à 2 560 px, 1 sur un téléphone. Un champ n'est jamais coupé entre deux colonnes |
| **Les vides masqués, un seul bouton** | Par défaut une rubrique ne montre que ses champs renseignés. Au bout de la rangée des sous-onglets, « Tout afficher » (dessin du bouton « Informations » : fantôme, icône d'œil, gris, bleu au survol) montre les vides de toutes les rubriques, chacun avec « Ajouter » ; il devient « Masquer les vides ». Plus de « N à renseigner », plus de pied « Afficher N champs vides » |
| **Une rubrique sans aucun champ renseigné disparaît** | Vides masqués, elle disparaît, titre compris ; « Tout afficher » la fait revenir. Un onglet qui ne montre plus rien le dit en une phrase |
| **Aucun décompte, aucune légende** | Pas de nombre à côté d'un titre de rubrique, tableau compris (« Contrats 4 », « Équipements 12 » : non). Pas de phrase qui explique l'interface (« Pointillés : un clic corrige la valeur ») : l'aspect d'une valeur se comprend sans légende |

### Un tableau de bord

Sur le modèle de la vue d'ensemble de Fingerprint et des rapports de Dock (Louis, 12/11/2026 :
« tout en lignes, on s'y retrouve pas »).

| Règle | Comment |
| --- | --- |
| **Une seule forme, huit blocs au plus** | La période (mois, « du … au », filtres) dans l'en-tête de la page, à droite du titre ; une rangée de 3 ou 4 cartes d'indicateurs ; le bloc principal pleine largeur (un graphique dans le temps, ou le tableau qui compte le plus) ; puis une rangée de cartes « top » |
| **Un indicateur est une carte** | `Surface` + `Metric` : libellé 13 px gris, valeur 22 px, et une précision : l'écart à la période précédente (`+12 %` en vert ou en rouge, puis « contre 412 000 € » ; un taux s'écarte en points). Rien à comparer (la période d'avant est vide) : pas d'écart, plutôt que « contre 0 ». Jamais une bande de grands chiffres sans carte |
| **Pas de colonne à droite** | Elle répétait le milieu et noyait l'information (Louis, 12/11/2026) : ce qu'elle portait d'utile entre dans une carte (un indicateur, une carte « top »), sans doublon |
| **Les mesures d'un graphique sont des onglets dans sa carte** | `SubTabs` en tête de la carte, le graphique dessous ; l'axe reste quand il n'y a rien à dessiner (jamais un état vide dans une carte) |
| **Une rangée = des cartes de même hauteur** | Grille en `stretch`, chaque carte remplit sa cellule, son pied collé en bas. Mêmes lignes de 36 px partout (une ligne par objet, jamais sur deux lignes), cinq lignes par carte « top », et le même pied (« 5 sur 298 · Tout afficher », ou ce que la carte totalise) ; on montre moins plutôt que d'avoir des hauteurs inégales |
| **Le rouge dit une alerte, pas une catégorie** | Une valeur hors de son objectif ; jamais une colonne entière en rouge parce que le tri met les mauvais en tête |
| **Commandes de l'en-tête** | 30 px, texte 13 (un `Select` ou un `DateField` y est ramené à cette taille) ; 8 px entre deux commandes voisines, 16 px entre deux groupes |

### Une page de travail (« À faire »)

Une boîte de travail, rangée comme une fiche (Louis, 12/11/2026, d'après les boîtes de Linear
et de Wrike ; ni lignes de comptes, ni grille de cartes, ni colonne de files à gauche).

| Règle | Comment |
| --- | --- |
| **Deux barres d'onglets** | Barre principale (`RecordRail`) : les groupes — Urgent (toujours en tête, un point rouge de 6 px tant qu'il contient quelque chose), puis les domaines ; barre secondaire : les files du groupe. Aucun nombre dans un onglet ; un groupe ou une file vides n'apparaissent pas ; tout vide, l'état vide de la page |
| **La file en tableau, collée sous la barre** | À plat, pleine largeur, ses colonnes propres ; le total dans le pied (`TableFooter`, « 50 sur 257 visites ») ; une ligne ouvre la fiche. L'action de la vue (« Ouvrir la liste », la liste filtrée) dans l'en-tête de la page, en secondaire |
| **Largeurs** | Les colonnes courtes (codes, noms, dates, durées, montants) au plus juste ; UNE colonne de texte long (lieu, constat, adresse) prend la largeur libre, sur une ligne, tronquée avec son info-bulle |
| **Le retard a sa colonne** | Alignée à droite, en texte courant ; seul un retard GRAVE est en rouge (une personne bloquée, un danger grave échu, une alerte sans prise en charge depuis un jour) — jamais toute une colonne |
| **Une file ne cache rien** | Elle montre tout ce qui attend une décision, jours d'avant compris, du plus récent au plus ancien ; un jour se choisit en filtre facultatif, pas en bandeau qui renvoie ailleurs |
| **Les gestes en lot** | Dans la barre de sélection standard (`SelectionBar`), une ligne comme plusieurs |
| **L'adresse porte la vue** | `?groupe=…&file=…` : la file se partage et on y revient |

### Une boîte de notifications

Ce qui s'est PASSÉ, lu ou non ; le travail à faire vit dans « À faire » (Louis, 12/11/2026).

| Règle | Comment |
| --- | --- |
| **Une liste, sans carte** | Façon Linear : groupée par jour (titres de groupe), lignes séparées d'un filet, d'un bord à l'autre ; sous-onglets « Non lues / Toutes » ; « Tout marquer comme lu » dans l'en-tête |
| **Deux lignes au plus** | Le point de non-lu, l'icône de l'objet (14 px, grise, sur la première ligne), le titre (gras tant qu'il n'est pas lu) puis l'aperçu en gris, chacun tronqué avec info-bulle ; à droite, en colonnes de largeur fixe, l'objet concerné en lien (absent quand le titre le nomme) et l'heure (13 px, gris, jamais à la ligne) |
| **Pas de file de travail** | Une alerte à traiter n'est pas une notification : elle est dans « À faire » › Urgent, avec ses gestes. La pastille du rail ne compte que les non lues |

### L'application mobile (myArquos), décidé le 13/12/2026

La refonte du téléphone, validée par Louis le 13/12/2026. Ces règles valent pour le seul téléphone ; le web garde les siennes.

| Règle | Comment |
| --- | --- |
| Trois en-têtes, chacun sa place | Un ONGLET (Mon travail, Équipements, Relevés) et une FICHE (équipement, relevé, visite, dépannage) ont le bloc marine à grand titre, recherche et onglets segmentés dessous. Une PAGE POUSSÉE sans objet à présenter (formulaire, sous-page d'un parcours, aide, assistant) a la barre marine fine (`EnTetePage` de myArquos). Une FEUILLE qui glisse du bas garde l'en-tête clair (`ScreenHeader`) |
| Le retour est TOUJOURS à gauche du titre | Sur une fiche comme sur une page poussée : le bouton rond du retour (ou de fermeture) à gauche, le titre à sa droite sur la même ligne, le ⋯ et les gestes ronds à droite. Jamais au-dessus du titre (Louis, 13/12/2026 : « il faut être clair sur une seule règle ») |
| 16 points entre le marine et la page | Le premier bloc blanc ne touche jamais le bas du marine : 16 points de fond gris entre les deux, sur tous les écrans (`ECART_SOUS_LE_BLOC`). Même marge sur les côtés (16) et dans les cartes (16) |
| Un panneau du bas se dessine d'une seule façon | Menu ⋯, choix, actions d'une photo, indicatif : collé aux bords gauche, droit et bas de l'écran, coins du haut à 12, poignée 36×5, voile noir à 40 %, contenu à 16 des bords et 16 au-dessus de la zone sûre du bas (`FeuilleDuBas` de myArquos) |
| Le pied d'un relevé a deux rangées | Les gestes secondaires (Photo compl., Écart) se partagent la largeur sur la première ; le bouton principal et la bulle de l'assistant sur la seconde (`PiedFixe` et sa prop `dessus`) |
| Un téléphone se saisit dans un vrai champ | Fond blanc, bordure, hauteur 44, coins à 12 ; l'indicatif écrit en chiffres (« +33 »), jamais en drapeau, choisi dans un panneau du bas |
| Un statut de fiche est une étiquette | Dans le bloc marine, le statut (« À accepter ») se pose en étiquette sur le voile blanc, à côté des pastilles rouges ; le délai à venir reste un texte orange |
| Aucun geste dans le bloc marine | Dépanner, Modifier, Appeler, Y aller… vont dans le ⋯ ; le bloc dit quoi, où et où on en est, et porte ce qui change la vue |
| 12 points d'arrondi pour ce qui se manipule | Bouton, champ (une ou plusieurs lignes), mot de passe, onglets segmentés, recherche, sélecteur, zone de saisie de l'assistant : `radius.lg`. Plus de pilule (décision du 07/10/2026 défaite). Restent ronds : bouton à icône seule, pastille, point, jauge, avatar, la barre d'onglets flottante |
| Le champ et son bouton d'envoi ont la même hauteur | Une zone de saisie sur une ligne fait la hauteur exacte du bouton qui l'accompagne, bordure comprise |
| Une étiquette de type a sa couleur | Dépannage, Visite, Relevé… chacun sa teinte, la même que sur le web, avec une fine bordure |
| Un immeuble sans nom se dit par son adresse courte | « 120 Av. Jean Jaurès, Nantes » : la rue et la ville, sans code postal, de la même façon sur toutes les listes |
| Un interrupteur est centré dans sa ligne | Un `Switch` posé nu dans une rangée se dessine trop haut sur iOS 26 : il s'enveloppe d'une vue |
| Les onglets suivent les modules | Mon travail seulement pour un technicien dont l'organisation a la GMAO ; un seul onglet : pas de barre, la bulle de l'assistant reste ; l'application s'ouvre sur Mon travail, sinon Équipements, sinon Relevés |
| Le fond d'une page est gris, ses blocs blancs | Fond `bgMuted`, cartes de lignes blanches ; une icône devant une ligne seulement quand les lignes d'une carte sont de natures différentes |

## Anatomie d'un composant

| Fichier | Contenu |
| --- | --- |
| `<name>.spec.md` | La fiche : rôle, **quand NE PAS l'utiliser**, props, états, accessibilité |
| `<name>.logic.ts` | Le métier sans React : vocabulaire, seuils, règles |
| `<name>.web.tsx` | Implémentation web |
| `<name>.native.tsx` | Implémentation React Native |

**Lire la fiche avant l'implémentation** : elle seule dit quand le composant est
le mauvais choix.

**Le métier ne s'écrit pas dans une implémentation.** Un mot, un seuil, une règle
vont dans `<name>.logic.ts` — testable sans navigateur. Les classes et styles
restent côté plateforme. Voir `CONVERGENCE.md`.

### Ajouter un composant

1. Chercher dans `dist/catalog.json`
2. Chercher chez shadcn/ui
3. Copier `components/_TEMPLATE.spec.md`, le remplir, déclarer sa `layer`
4. Écrire les implémentations des plateformes déclarées
5. Écrire sa story : `stories/<layer>/<name>.stories.tsx`, titrée
   `Composants/<Couche>/<Nom>`
6. Tester la logique si elle existe : `<name>.logic.test.ts`
7. `npm run catalog`

### Statut

| | |
| --- | --- |
| `stable` | API arrêtée. La changer passe par `MIGRATION.md`. |
| `beta` | L'API peut bouger. **État par défaut d'un composant neuf.** |
| `déprécié` | La fiche dit par quoi le remplacer. |

**Passer à `stable` demande les deux** : consommé en production, ET API stable
depuis deux versions. Ne pas promouvoir par confort.

### Les deux couches

- **`generique`** — une mécanique que n'importe quelle application aurait. Vient
  de shadcn/Radix, ou pourrait.
- **`metier`** — porte l'ascenseur : son vocabulaire, ses états, ses règles.

Le doute se tranche ainsi : **une application de comptabilité en voudrait-elle
telle quelle ?** Oui → `generique`.

Ce n'est pas de l'atomic design, et c'est délibéré : classer par taille répond à
une question que personne ne se pose en travaillant.

## Partir de shadcn

```bash
npx shadcn@latest add <composant>
```

Écrit dans `components/ui/`. Déplacer vers `components/<name>/<name>.web.tsx`,
habiller aux tokens, écrire la fiche.

**Garder** : les noms de variantes et de tailles (`default`, `secondary`,
`outline`, `ghost`, `destructive`, `link` ; `default`, `sm`, `lg`, `icon`), la
composition plutôt que les props de configuration, les primitives Radix.

**Changer** : les couleurs, qui viennent des tokens. `tokens.tailwind.css`
traduit leur vocabulaire une seule fois — ne jamais le redéfinir dans une app.

**Ajouter** : les variantes que le métier réclame. Étendre la `cva`, pas forker.

**Remplacer les icônes Lucide par le vocabulaire Phosphor.**

## Ce que la CI refuse

`npm run check` : types, numéro de version, dérivés non régénérés, catalogue
périmé, chemins de `replaces` cassés, paire de couleurs illisible, palette brute,
**libellé anglais dans ce qui s'affiche**, tests. Puis `npm run vitrine` et
`npm run contraste-render`, qui mesure le contraste dans un vrai navigateur.

**Deux contrôles de contraste, et il faut savoir lequel voit quoi.**
`contraste` lit les classes — rapide, mais n'apparie que ce qui vit dans la même
chaîne. `contraste-render` mesure le rendu et voit ce que l'autre ne peut pas :
fond sur le parent, opacité, couleur posée par une animation.

## La vitrine

<https://arquosdev.github.io/design-system/> · en local `npm run storybook`

| Section | Contenu |
| --- | --- |
| **Prise en main** | Introduction, Installer, Par où commencer |
| **Fondations** | Les règles de décision d'abord, les styles ensuite |
| **Composants** | Générique, puis Métier |
| **Patterns** | Le système assemblé dans un écran réel |

Elle ne duplique rien : les pages lisent `components/<name>/<name>.spec.md` et
`dist/tokens.json`.

Un agent cherche dans `dist/catalog.json` ; la page « Par où commencer » offre la
même recherche aux humains.

## Un piège : les classes `text-*`

Tailwind emploie `text-` pour la taille **et** la couleur. `tailwind-merge` ne
connaît pas nos noms : sans configuration il range `text-small` et
`text-text-on-dark` dans le même groupe et ne garde que le dernier — la couleur
disparaît en silence.

`components/_lib/cn.ts` lui déclare nos tailles. **Ne jamais remplacer `cn()` par
`clsx`** dans un composant.

## À ne pas faire

- Éditer `dist/` ou `components/README.md` à la main
- Ajouter une valeur intermédiaire à une échelle « parce qu'il manque 2 px »
- Écrire de la documentation dans une story : elle vit dans la fiche
- Mettre les apps à jour

## Nommage : anglais pour l'API, français pour la prose

Depuis la `v2.0.0`, la frontière n'est pas « technique / métier », c'est **qui
lit** :

| Lu par une machine ou un développeur | Lu comme de la prose |
| --- | --- |
| props, types, exports, rôles d'icônes | libellés affichés |
| clés de front-matter des specs | commentaires du code |
| valeurs d'API (`'asc'`, `'filled'`) | corps des specs, noms de stories |
| **anglais** | **français** |

Donc `<Meter value={62} label="Taux de connaissance" />` : `value` et `label`
sont des props, « Taux de connaissance » est ce que l'utilisateur lit. Et
`NOT_FILLED` vaut « Non renseigné ».

**La règle est tenue par `check-francais.mjs`, et elle ne l'était pas.** Un
renommage automatique a traduit vingt-deux libellés dans le sens interdit :
« Enregistrer » est devenu « Save » et « Annuler » « Cancel » dans l'éditeur de
`FieldRow`, « Aucune mesure relevée. » est devenu « NoneB measure relevée. »
dans `DataTable`. Quatre d'entre eux étaient dans du code livré, et personne ne
l'a vu pendant six mois : un libellé ne casse rien, il se lit.

Le contrôle porte sur le TEXTE QUE LE RENDU AFFICHE — ce qui vit entre deux
balises — et jamais sur un nom de prop ni une valeur d'attribut, qui s'écrivent
en anglais à bon droit. Sa liste de mots est fermée, et c'est ce qui la rend
utilisable : reconnaître « de l'anglais » se tromperait sur « Machine »,
« Type », « Options », qui s'écrivent pareil dans les deux langues.

Les noms de stories restent français parce que Storybook les affiche tels quels
dans sa barre latérale : « Avec son intitulé », « Dans la fiche » sont des
libellés de documentation, pas des identifiants.

Voir `MIGRATION.md` pour la table de correspondance, et
`web/docs/decisions/0003-anglais-pour-le-code-francais-pour-l-ecran.md` pour le
raisonnement.
