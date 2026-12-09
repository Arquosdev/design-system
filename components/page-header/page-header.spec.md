---
name: PageHeader
status: beta
layer: generique
role: Dire en haut d'un écran d'où l'on vient, ce qu'on regarde et ce qu'on peut en faire.
keywords: [en-tête, titre, fil d'Ariane, navigation, retour, écran]
platforms: [web]
replaces:
  web: []
  mobile: []
---

# PageHeader

## Quand l'utiliser

En haut de tout écran nommé : une liste, une fiche. Sur une fiche, **toujours
avec son `parent`** : c'est le seul chemin de retour que l'écran offre.

## Quand NE PAS l'utiliser

- **Dans un tiroir ou une modale** : ils ont leur propre en-tête, et un fil
  d'Ariane n'y veut rien dire.
- **Pour un titre de section** : c'est un `h2` dans le contenu.

## Trois règles

**Le fil d'Ariane n'est pas un ornement.** On arrive sur une fiche par un lien
collé dans un message autant que par la liste : le bouton « précédent » du
navigateur ne ramène alors nulle part. Le parent, lui, ramène toujours.

**Pluriel pour une liste, singulier pour une fiche.** « Équipements » puis
« Équipement » : c'est la convention du produit, et le fil la rend visible.

**Il ne défile pas.** Ce qui dit où l'on est ne doit pas disparaître au premier
coup de molette.

## Anatomie

- Bande : `spacing.base` horizontal sur un téléphone, `spacing.xl` au-delà, trait `colors.borderSoft` en bas
- **Sans fil d'Ariane — hauteur `--arq-bandeau-tete` (60 px), contenu centré
  dedans** (Louis, 13/11/2026). C'est la hauteur du bandeau de tête, partagée
  avec le nom de l'agence dans la barre latérale : les deux filets se
  rejoignent à la verticale de la barre, et cinq pixels et demi d'écart s'y
  voyaient. Égaliser les marges des deux bandeaux ne suffisait pas — ils n'ont
  pas le même contenu, donc le même rembourrage ne donne pas la même hauteur
- **Avec un fil d'Ariane — le rythme commun `PAGE_HEAD`** (20 px au-dessus du
  fil, 12 entre le fil et le nom, 16 sous le nom), celui de l'en-tête d'une
  fiche, et **pas de filet**. Le fil et le nom tombent alors exactement où ils
  tombent sur une fiche : mesuré au rendu, fil de 20 à 40, nom de 56 à 80. Ils
  étaient seize pixels plus haut ici que là-bas. Cent pixels de tête ne
  tiennent pas dans un bandeau de soixante : garder le filet le ferait tomber
  quarante pixels sous celui de la barre latérale, qui est juste à sa gauche
- Fil : `Trail`, le composant commun — un seul fil d'Ariane dans le produit
  depuis le 13/11/2026 (Louis). `caption` (12 px), parent et courant en
  `colors.text`, chevron `colors.textSubtle`. **Plus de bleu** : le parent
  était en `colors.primary`, et l'en-tête d'une fiche le dessinait déjà en
  gris ; deux fils d'un dessin différent se lisaient l'un après l'autre en
  passant d'un écran à l'autre
- Titre : `PAGE_TITLE` (`typography.headline` en `colors.brand`), le format de TOUT titre d'écran, nom de fiche compris : un écran qui pose son `h1` lui-même le prend aussi (Louis, 14/11/2026). Deux lignes au plus (tronqué au-delà, le titre entier en infobulle)
- Statut et chiffre (`status`, `figure`) : à la suite du titre, le statut d'une fiche (`StatusBadge`) puis le chiffre qui la résume en `typography.title` (« 13 118,60 € TTC »)
- Décompte : `typography.title` en `colors.textMuted`, chiffres à chasse fixe
- Écran étroit : les actions passent à la ligne sous le titre, et entre elles,
  calées à droite. Rien ne sort de l'écran à 375 px. Au-delà de 640 px, la
  ligne ne se replie plus : les actions restent à droite, à hauteur constante,
  quel que soit le titre (A2-10).

## Une fiche : le statut et le chiffre dans l'en-tête

Une fiche commerciale dit, sans ouvrir de rubrique, où elle en est et combien
elle vaut (Stripe : « C28AF58A-0002 pour 16,99 $ » et la pastille « Open » sur
la ligne du titre). Le seul bouton bleu vif de la page est dans `actions`.

## Une colonne bornée : `width`

Sur une page sans rail, la colonne de son `PageBody` est bornée et ANCRÉE À GAUCHE,
au même bord que les listes et les fiches (Louis, 13/10/2026, qui revient sur le
centrage du 12/10). L'en-tête reçoit la même `width` (`page` ou `reading`) : ses
actions s'arrêtent au bord droit de la colonne, et son filet traverse toujours
l'écran. Une page à rail garde `width="full"`, le défaut.

## La rangée d'actions : un secondaire, puis « Actions »

Louis, le 09/12/2026 (ticket 1246t8z8mg4), sur un contrat qui montrait trois boutons
secondaires et aucun menu : « les boutons d'action sur toutes les pages en haut à droite,
ça part un peu toujours dans tous les sens ». Puis, le même jour, en voyant les captures :
« ça me gêne que le bouton d'action ne soit pas le bouton principal […] générer le contrat
doit être dans le bouton d'action ».

**Sur une fiche** (`HeaderActions record`), de gauche à droite :

1. **au plus UN bouton secondaire** (en contour) : celui de l'onglet ouvert, le geste le
   plus fréquent de cet onglet (« Programmer un changement » sur la facturation d'un contrat) ;
2. **le menu « Actions ▾ », LE bouton bleu**, tout à droite. Il range tout le reste, dans cet
   ordre : l'étape suivante du travail en PREMIER (« Générer le contrat », « Envoyer au
   client »), puis les autres gestes de l'onglet et de l'objet, puis, après un filet, les
   suppressions en rouge.

Une seule action en tout : elle est le bouton bleu, sans menu. Aucun autre bleu à côté
d'« Actions ».

**Sur une liste** (`PageHeader`), rien ne change : le bouton de création est le bleu, tout à
droite, et un menu « Actions » s'y pose en contour à sa gauche.

Partout : **un geste qui détruit (supprimer, archiver, résilier) n'est jamais un bouton**,
même seul, et un bouton d'icône seule (la loupe) est un outil qui ne compte pas.

**Chaque bouton de la rangée porte une icône qui dit son geste** (Louis, 09/12/2026, ticket
1246t8z8pyt, sur « Préparer les factures » : « les boutons d'action en haut à droite, ce serait
bien qu'ils aient toujours un icône […] je suis pas sûr que ce soit très pertinent de mettre un
plus »). Le « + » dit une création, et seulement elle ; « Préparer les factures » prend la
facture, « Envoyer » l'avion de papier, « Exporter » la flèche de téléchargement. Le menu
« Actions » garde son chevron. Cela défait la règle du 12/11/2026, qui retirait toute icône hors
le « + » et le chevron. `headerActionsDefects` dit un bouton sans icône.

**Le menu « Actions » n'a aucune icône** (Louis, 09/12/2026 : les icônes sur chaque action « ne
servent pas à grand-chose […] ça fait un peu jouet alors qu'on est sur un outil pro », sur le
modèle du menu de l'app Claude). Du texte seul ; la suppression en rouge, en dernier, sous un
trait. `menuIconsDefect` dit une entrée qui porte une icône.

`HeaderActions` est le conteneur de cette rangée, dans `PageHeader` comme dans l'en-tête
d'une fiche de l'application. Hors production, il **mesure la rangée au rendu** quand elle cesse de bouger
(`headerActionsDefects`, `header-actions.logic.ts`) : une rangée fautive porte
`data-header-defects` et le dit en console, ce que les tests d'écran refusent. Les boutons
portent leur variante dans le DOM (`data-variant`) pour que la mesure ne relise pas de classes.

Ce qu'il ne fait pas : choisir à la place de l'écran QUEL geste est le bouton et lesquels
vont au menu. L'application range les gestes d'un onglet dans le menu de l'en-tête
(`useGestesDansActions`, côté web) ; le design system dit seulement si le résultat tient.

## Le total n'est plus à côté du titre

Depuis l'essai « fiche en cartes » (Louis, 12/11/2026), le titre d'une liste est
seul : « Équipements », jamais « Équipements 828 ». Le total passe dans le pied
du tableau (`TableFooter`), à gauche. `count` est ignoré et ne s'affiche plus.

## Exemple

```tsx
<PageHeader title="Équipements" />

<PageHeader
  title="Devis 20539"
  status={<StatusBadge object="quote" status="envoye" />}
  figure="13 118,60 € TTC"
  actions={<Button><Icon role="check" size="sm" aria-hidden />Marquer accepté</Button>}
/>

<PageHeader
  title="Équipement"
  parent={{ label: 'Équipements', href: '/equipment' }}
  current="53 A 03758 03"
/>
```
