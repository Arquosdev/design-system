---
name: FieldRow
status: beta
layer: metier
role: Afficher un champ en lecture, et le passer en saisie d'un clic sans quitter la page.
keywords: [champ, ligne, libelle, valeur, edition, inline, saisie, formulaire]
platforms: [web, mobile]
replaces:
  web:
    - public/fiche/index.html — buildField(), markup recopié lignes 402/487/643/950
  mobile:
    - components/full-form/FormFieldRenderer.tsx
    - components/OptionRow.tsx
    - app/profile.tsx — le couple libellé / valeur sur plaque grise, hérité de Bubble
---

# FieldRow

Une ligne « libellé → valeur », éditable sur place. Le composant le plus employé
de la fiche : c'est lui qui la rend modifiable sans formulaire séparé. Depuis le
09/12/2026, il porte aussi le champ OUVERT d'un panneau (`mode="input"`) : **un
champ s'affiche d'une seule façon dans tout Arquos**.

## La règle (Louis, 09/12/2026, ticket 1246t8z8h34)

**Une seule mise en page.** Libellé gris à gauche dans une colonne de 190 px,
valeur à droite ; un libellé long passe sur deux lignes ; sous 640 px (un
téléphone), le libellé repasse au-dessus. C'est la même grille sur une fiche,
dans un panneau de création ou de modification, dans les Réglages et au portail.
Le libellé AU-DESSUS du champ, sur un écran large, est l'écart à ne plus écrire :
`scripts/check-champs.mjs` le refuse (voir plus bas). Seule exception de largeur,
la colonne d'informations d'une fiche (340 px) garde ses 120 px de libellé
(`DetailRow`, `DETAIL_FIELD_ROWS`) : la grille est la même, plus étroite.

**Pas d'icône devant un libellé.** HubSpot, Intercom, Fibery, Linear n'en mettent
pas ; Attio le fait parce que ses clients créent leurs propres champs. Les icônes
de nature restent dans les en-têtes de tableau (`SectionTable`).

**Seule la valeur change, selon le geste.**

| Le geste | La valeur | `FieldRow` |
| --- | --- | --- |
| **Corriger** une valeur qu'on lit (fiche, colonne d'informations) | soulignée en pointillés, un clic l'ouvre | `onSave` |
| **Remplir** plusieurs champs d'un coup (panneau de création ou de modification) | le champ toujours ouvert | `mode="input"` + le contrôle en enfant |

**L'aspect de la valeur dit ce que fait un clic.**

| Aspect | Ce que c'est | Ce que fait un clic | `FieldRow` |
| --- | --- | --- | --- |
| **Pointillés** | une valeur de l'objet | la corrige, sur place | `onSave` |
| **Pointillés** | une valeur qui se corrige à plusieurs champs | ouvre le panneau de droite | `onEdit` |
| **Bleu** | un autre objet (le client d'un immeuble) | l'ouvre ; il se corrige sur SA fiche (règle 4) | `href` / `onOpen` |
| **Texte simple** | calculé par Arquos, ou sans chemin d'écriture | rien, il se lit | ni l'un ni l'autre |

**Toute valeur propre à l'objet se corrige partout où elle s'affiche**, panneaux
latéraux compris (la colonne d'informations, « Rattachements » d'un équipement),
**par un chemin d'écriture existant et vérifié au serveur**. Une valeur sans
chemin d'écriture reste en texte simple plutôt que de promettre une correction
qui n'enregistrerait rien.

**Un champ vide qui se corrige dit « Ajouter »** (`ADD`), et non « Non
renseigné » : le pointillé dit qu'un clic ouvre la valeur, le mot dit ce qu'il
fera. Un vide qui ne se corrige pas garde « Non renseigné » (`EMPTY`).
`emptyText(editable)` rend l'un ou l'autre, sur le web comme en natif.

## L'aide d'un champ est une bulle, jamais une phrase sous lui (Louis, 13/12/2026, ticket 1246t8z94wh)

« La règle normalement c'est une petite bulle d'info à côté du label, à droite du label […]
en survol, ça affiche une bulle en couleur foncée. » `info` pose une icône d'info grise juste
à droite du libellé ; au survol, au focus clavier, au clic ou au toucher, une bulle sombre
(`InfoTip`) dit l'explication. Toute aide va là : comment le champ est rempli, à quoi il sert,
qui le reçoit.

**Sous le champ ne restent que deux choses** : le REFUS (`error`, en rouge : « Ce champ est
obligatoire ») et un ÉTAT qui change avec la saisie (`hint`, en gris : « Préavis plus court que
les 3 mois du contrat »). Une explication en `hint` est l'écart que le garde de l'application
refuse (`npm run aides` dans `web`).

```tsx
<FieldRow mode="input" label="Technicien" htmlFor="tech" info="Proposée en journée au secteur…">
  <Select …/>
</FieldRow>
<FieldRow label="Taux de connaissance" value="82 %" info="La part des emplacements photo attendus qui ont leur photo." />
```

## Quand l'utiliser

- Afficher une donnée technique dans une rubrique.
- Corriger une valeur là où elle se lit, sans changer de page.

- Poser un champ OUVERT dans un panneau de création ou de modification, dans les Réglages : `mode="input"`.

## Quand NE PAS l'utiliser

- **Une donnée qui ne sera jamais corrigée** → `FieldRow` sans `onSave` (texte simple). Rendre éditable ce qui ne doit pas l'être invite à l'erreur.
- **Saisir plusieurs champs d'un coup** → un formulaire avec un bouton unique, dont chaque ligne est un `FieldRow mode="input"`. L'édition en place sert à corriger, pas à remplir.
- **Une case à cocher, un interrupteur** posés seuls → leur intitulé reste À CÔTÉ du contrôle, comme partout. Dans une liste de champs, la ligne prend `mode="input"` et le contrôle sans intitulé (le libellé de la ligne le nomme, `aria-label` le répète).
- **Une valeur dérivée d'un calcul** → sans édition. Sur la fiche consolidée, une écriture serait effacée à la prochaine consolidation.

## Props

| Prop         | Type                                        | Défaut     | Rôle                                          |
| ------------ | ------------------------------------------- | ---------- | --------------------------------------------- |
| `label`      | `string`                                    | —          | Le libellé du champ                            |
| `value`      | `string \| string[] \| null`                | —          | La valeur courante ; `null` = non renseignée. C'est elle que l'éditeur reçoit : brute (`3000`), jamais mise en forme |
| `display`    | `string`                                  | —          | Ce que la ligne montre quand ce n'est pas ce qu'on édite : « 3 000,00 € » pour `3000`. Ignoré quand la valeur est vide |
| `kind`       | `'text' \| 'long' \| 'number' \| 'choice' \| 'multi' \| 'date' \| 'email'` | `'text'`   | Détermine l'éditeur qui s'ouvre à la saisie    |
| `options`    | `{ value: string; label: string }[]`        | `[]`       | Requis pour `choice` et `multi`                |
| `onSave`     | `(v) => void \| Promise<string \| null>`     | —          | Enregistre. Absent = lecture seule. Rendre une promesse : un texte rendu est le REFUS, dit sous le champ (`in-place.spec.md`) |
| `status`     | `'filled' \| 'missing' \| 'to_check'` | —          | Pastille affichée à droite de la valeur        |
| `photos`     | `readonly { name: string }[]`                | —          | Photos qui justifient la valeur — la plaque où elle a été lue |
| `onViewPhotos` | `() => void`                              | —          | Ouvre ces photos. Le picto n'existe que si les deux sont fournis |
| `schematics`    | `readonly { name: string }[]`                | —          | Schémas expliquant **comment** la mesure se prend |
| `onViewSchematics` | `() => void`                             | —          | Ouvre ces schémas |
| `landmark`     | `boolean`                                   | `false`    | Désigne la ligne : la recherche vient d'y emmener |
| `other`      | `boolean`                                   | `false`    | Ajoute « Autre, saisir une valeur… » au menu, qui bascule en saisie libre |
| `editor`     | `({ value, onValue }) => ReactNode`         | —          | Web. L'éditeur de ce champ, à la place de celui de son `kind` : un `SearchPicker` et sa ligne « + Nouveau … ». Il change la saisie, il n'enregistre pas |
| `defaultOpen` | `boolean`                              | `false`    | Web. Ouverte dès son arrivée : la ligne paraît parce qu'on vient de la demander |
| `requestOpen` | `number`                              | —          | Rouvre l'éditeur depuis l'extérieur. C'est le **changement** de valeur qui ouvre |
| `info`      | `ReactNode` (`string` en natif)             | —          | L'aide du champ, en bulle sombre sur une icône à droite du libellé (voir plus bas) |
| `origin`    | `string`                                    | —          | Provenance de la valeur, en infobulle          |
| `readOnly`   | `boolean`                                   | `false`    | Force la lecture seule                         |
| `onEdit`     | `() => void`                                | —          | Web. À la place d'`onSave` : le clic ouvre le panneau de droite, quand la correction demande plusieurs champs (adresse de connexion et mot de passe) |
| `refusal`    | `string`                                    | —          | Web. Pourquoi CETTE personne ne corrige pas cette valeur (un droit qui manque) : texte simple, sans pointillé, et un clic dit la phrase en bas de l'écran. L'emporte sur `onSave` ; jamais sur une valeur calculée |
| `href`       | `string`                                    | —          | La valeur est un AUTRE objet : en bleu, un vrai lien vers sa fiche. Exclut `onSave` |
| `onOpen`     | `() => void`                                | —          | Remplace la navigation du clic simple (le routeur de l'application) ; ⌘-clic garde le nouvel onglet |

### `mode="input"` — le champ ouvert d'un panneau

| Prop | Type | Rôle |
| --- | --- | --- |
| `mode` | `'input'` | Le champ est ouvert : `children` est le contrôle |
| `label` | `ReactNode` | Le libellé, à gauche |
| `htmlFor` | `string` | L'`id` du contrôle : le libellé devient son `<label>` |
| `required` | `boolean` | Astérisque rouge après le libellé |
| `error`, `errorId` | `ReactNode`, `string` | Le refus SUR ce champ, sous lui ; le contrôle cite `errorId` dans `aria-describedby` |
| `info` | `ReactNode` | L'aide du champ, en bulle sur l'icône à droite du libellé ; avec `hintId`, le contrôle peut la citer |
| `hint`, `hintId` | `ReactNode`, `string` | Un ÉTAT sous le champ, en gris (« Préavis plus court que le contrat »). Jamais une explication, qui va dans `info` |
| `children` | `ReactNode` | `Input`, `Select`, `Combobox`, `DateField`, `Textarea`, un sélecteur de l'application |

```tsx
<FieldRow mode="input" label="Numéro de série" htmlFor="eq-serie">
  <Input id="eq-serie" value={serie} onChange={(e) => setSerie(e.target.value)} />
</FieldRow>
<FieldRow mode="input" label="Nom" htmlFor="nom" required error={manquant ? 'Nom : obligatoire.' : undefined} errorId="nom-refus">
  <Input id="nom" aria-invalid={manquant || undefined} aria-describedby={manquant ? 'nom-refus' : undefined} … />
</FieldRow>
```

La ligne fait 36 px (un contrôle de 28 et 4 de part et d'autre), **sans filet** : un
formulaire n'est pas une pile de valeurs lues. Le libellé se centre sur la hauteur
d'un contrôle, pas sur la ligne : sous une zone de texte, il reste en face de la
première ligne. Un titre de groupe (`overline` ou `GroupTitle`) sépare les blocs.

### Le garde : `scripts/check-champs.mjs`

```
node node_modules/@arquos/design-system/scripts/check-champs.mjs --attente scripts/champs-a-reprendre.json app components
```

Il refuse un `<Label>` (ou un `<label>` en colonne ou relié par `htmlFor`) posé
au-dessus d'un champ, hors de l'intitulé d'une case, d'un interrupteur, d'un bouton
radio ou d'une zone de dépôt. Une exception se déclare sur sa ligne ou celle d'avant :
`champ: libellé au-dessus — <raison>`. La liste d'attente de l'application dit ce que
chaque lot doit encore reprendre ; une entrée qui n'a plus rien à reprendre fait échouer
le garde, pour que la liste ne mente pas. `--inventaire` rend le tableau de tout ce qui
affiche ou saisit un champ.

## Exemple

```tsx
<FieldRow label="Nom du client" value="Immobilière du Parc" onSave={enregistrer} />
<FieldRow label="Nombre de niveaux" value="7" kind="number" onSave={enregistrer} />
<FieldRow label="Accès" value={['Badge', 'Interphone']} kind="multi" options={acces} onSave={enregistrer} />
<FieldRow label="Taux de connaissance" value="82 %" readOnly />
<FieldRow label="Date de mise en service" value="1978-03-04" kind="date" onSave={enregistrer} />
<FieldRow label="Email générique" value="contact@ascenseurs-dupont.fr" kind="email" onSave={enregistrer} />
```

## `kind="email"` — une adresse se refuse avant l'aller-retour

L'éditeur ouvre le **clavier d'adresse** du téléphone (`inputMode="email"`,
`keyboardType="email-address"` en natif), sans correcteur ni majuscule
automatique : un correcteur qui « répare » `jdupont@` en `Jdupont@` change
l'adresse.

**Une adresse mal formée ne part pas.** La ligne reste ouverte et le dit sous le
champ : « Cette adresse email est mal formée. ». La règle
(`emailValide`) est volontairement simple — un @, un domaine à point, pas
d'espace — et **le vide passe** : effacer une adresse est un geste permis.
`onSave` reçoit l'adresse sans ses espaces de bord.

**Le serveur juge en dernier.** Ce contrôle dit la faute de frappe tôt ; il ne
remplace pas celui du chemin d'écriture, qu'un appel fabriqué contourne.

## `kind="date"` — la seule valeur dont l'affichage n'est pas le stockage

Les autres genres montrent leur `value` telle quelle. Une date, non :
`value="1978-03-04"` s'affiche **« 04/03/1978 »**, et `onSave` rend
**`'1978-03-04'`**. L'éditeur est un `DateField`.

**C'est ce décalage qui rend la prop unique `value` vivable pour une date.** Le
`value` de `FieldRow` sert à la fois d'affichage et de valeur initiale de
l'éditeur, ce qui est un manque connu — pour un montant ou une unité, il
faudrait un couple `display`/`edit`. Les dates y échappent parce que les deux
écritures se distinguent sans ambiguïté : l'ISO met l'année devant, le français
la met derrière. `toISO` accepte donc les deux, et l'éditeur s'ouvre sur la
bonne date que l'appelant ait passé l'une ou l'autre.

**Passer de l'ISO reste la bonne façon**, et c'est ce que le service rend. Une
valeur qui n'est pas de l'ISO passe telle quelle à l'écran : un champ peut
porter « vers 1978 », que rien n'oblige à cacher.

Voir `date-field.spec.md` : c'est là que vit la raison d'être du format, et elle
est une corruption de données réelle.

## Anatomie

- **Une seule échelle, `FIELD_PAIR`** (Louis, 14/11/2026 : « je préfère le format de la partie droite, en taille ») : libellé et valeur en 13 px (`description`), graisse 400, libellé gris, ligne de 32 px à une ligne seule, celle de la colonne d'informations (`DetailRow`). La valeur était en 14 px graisse 500. Le pointillé ne grandit pas la ligne. Marqueur `data-slot="field-row"` (`DetailRow` : `detail-row`).
- Valeur éditable : **soulignement pointillé** en `colors.textSubtle` — le signal « ceci se corrige d'un clic ».
- Valeur qui est un autre objet (`href`, `onOpen`) : **en `primary`**, soulignée au survol — « ceci s'ouvre ».
- Au-delà de 640 px, le libellé à gauche (190 px) et la valeur à droite ; **en dessous, le libellé au-dessus de la valeur**, chacun sur toute la largeur. La même grille (`GRILLE`) sert aux deux états : lecture et saisie ne peuvent pas diverger.

## `FieldRow` suppose une pile, et l'écran doit le savoir

Chaque ligne porte son filet, et le retire avec `last:border-b-0` : le bas de la
pile ne se souligne pas.

**Dans une grille à deux colonnes, ce `last:` désigne le bas de la colonne
DROITE.** Le bas de la gauche garde son filet, et la ligne orpheline donne
l'impression qu'un champ manque dessous. Louis l'a signalé le 30/08/2026.

Le composant ne peut pas le deviner : le nombre de colonnes est une décision de
l'écran, prise dans une classe qu'il ne lit pas. C'est donc à la grille de le
dire — deux colonnes, deux derniers enfants :

```tsx
<div className="grid gap-x-lg lg:grid-cols-2 lg:[&>*:nth-last-child(-n+2)]:border-b-0">
  {champs.map((c) => <FieldRow key={c.cle} {...c} />)}
</div>
```

À trois colonnes, `-n+3`. La règle vaut pour tout empilement où le dernier
enfant du DOM n'est pas le dernier de chaque colonne.

## États

- **Vide** : « Ajouter » quand la ligne se corrige, « Non renseigné » sinon
  (09/12/2026) ; jamais un tiret — qui laisserait croire à une donnée sans
  objet.
- **Valeur hors catalogue** : gardée en tête du menu, suffixée « · valeur
  actuelle ». La retirer la remplacerait en silence.
- **« Autre »** : bascule le menu en saisie libre. À n'offrir que là où le
  service accepte une valeur hors liste.
- **Choix qui s'enrichit** (`editor`, web) : la liste se tape et se complète. « Autre » n'y
  convient pas : rien n'y retrouve un nom déjà connu.
- **Rouverte de l'extérieur** (`requestOpen`) : la valeur dont ce champ
  dépend a changé. On ne peut pas la vider — le service refuse le vide — donc on
  rouvre le menu pour que le choix se fasse maintenant.
- **En correction** (Louis, 30/12/2026, ticket 1246t8zc08c) : rien ne bouge, « Enregistrer » puis
  « Annuler » à chaque fois, le refus sous le champ. La pièce est `InPlace` : lire `in-place.spec.md`.
- **Multi-sélection** (Louis, 15/12/2026, ticket 1246t8z9fa2) : en lecture, une valeur
  par ligne, en texte, et UN pointillé sous le bloc, puisqu'un clic ouvre tout le champ.
  Ni pastille ni couleur (« affreux »), ni virgule (illisible, 26/11/2026). En saisie, une
  case par choix, posée PAR-DESSUS la valeur sans pousser la rubrique ; « Autre » coché
  ouvre sa saisie libre. Rien de coché : « Enregistrer » reste inerte, la ligne dit pourquoi.
- **Date** : la ligne affiche `JJ/MM/AAAA`, l'éditeur rend de l'ISO.
  « Enregistrer » reste inerte tant que la frappe ne fait pas une date — le
  champ dit déjà pourquoi juste en dessous, le bouton n'a pas à le répéter.
- **Reclic sur la valeur déjà retenue** : ferme sans écrire. Réenregistrer à
  l'identique daterait la fiche d'une correction qui n'en est pas une.
- **Désignée** (`landmark`) : défile **une seule fois**, le fond s'allume puis
  s'efface, le libellé se souligne. Redéfiler à chaque rendu empêcherait de
  bouger la page à la main.

## Accessibilité

- La valeur cliquable porte `role="button"` et `tabIndex=0` ; Entrée et Espace ouvrent la saisie.
- Chaque éditeur reçoit un `aria-label` repris du libellé.
- Les deux pictos portent en `aria-label` ce qu'ils ouvrent, jamais « voir » : la photo dit **où** la valeur a été lue, le schéma **comment** la mesure se prend.

## Mobile

**C'est lui qui remplace la plaque grise de myArquos**, où chaque valeur d'une
fiche s'affichait sur un aplat `bgMuted` sous son libellé — le motif de Bubble.
Louis, le 22/09/2026, en le voyant sur le profil : « ce format de présentation
des données avec label et valeur en dessous en fond gris, on n'a pas ça dans le
nouveau design, c'était l'ancien. »

Deux divergences, et la première est structurelle :

- **la colonne du libellé prend 40 % de la largeur, bornée à 150**, là où le web
  la fixe à 190 px. Sur un écran de 393 points, 190 ne laisserait pas de quoi
  lire une adresse. La valeur passe à la ligne dans sa colonne plutôt que de
  pousser le libellé ;
- **l'édition s'ouvre au TOUCHER, sans survol pour l'annoncer.** Le
  soulignement pointillé porte donc seul le signal « ceci se corrige », ce qui
  lui donne plus de poids qu'en web.

**La règle du 09/12/2026 y tient déjà**, vérifiée le jour même : libellé à
gauche (sa colonne de 40 %), pointillés pour ce qui se corrige, `primary` pour ce
qui s'ouvre (`onPress`), texte simple sinon ; le vide corrigible dit « Ajouter »
par la même `emptyText`. **Un écart reste, noté au ticket** : le natif n'a pas
d'état `mode="input"`. Les formulaires de création de myArquos (relevé, écart)
dessinent leurs champs eux-mêmes ; ils prendront cet état quand ils seront repris.

**La correction monte dans un panneau au-dessus du clavier** (30/12/2026, ticket
1246t8zc08c) : le champ, puis « Enregistrer » et « Annuler », 44 points chacun. La
page derrière ne bouge pas. `onSave` suit le même contrat que sur le web ; toucher
à côté ne ferme qu'une saisie intacte. Aucun écran de myArquos ne corrige encore une
valeur en place : `save` reste pour ceux qui le liraient.

**Une prop de plus, `onPress`** : la valeur MÈNE quelque part — une adresse
ouvre Plans, un téléphone compose. Sur le web ce serait un lien ; React Native
n'en a pas, donc le composant doit savoir que la valeur agit pour la peindre en
`primary`. `onSave` et `onPress` s'excluent : une valeur qui mène ailleurs ne
s'édite pas sur place.

`multi` n'a pas d'éditeur natif : la valeur se lit, la correction se fait
ailleurs. Une prop `derniere` retire le filet du bas — React Native n'a pas de
`last:`.
