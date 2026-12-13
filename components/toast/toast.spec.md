---
name: Toast
status: beta
layer: generique
role: Annoncer sans quitter la page ce qui vient de réussir ou d'échouer.
keywords: [toast, notification, message, annonce, confirmation, echec, bandeau]
platforms: [web]
replaces:
  web: [public/fiche/index.html — this.toast() / this.toastErreur()]
---

# Toast

Bandeau passager en bas d'écran. Construit sur la primitive Radix `Toast` —
déjà présente dans le paquet `radix-ui` du design system — plutôt que sur
`sonner`, que shadcn recommande aujourd'hui : `sonner` ajouterait une
dépendance et son thème propre pour un bandeau dont on maîtrise déjà l'aspect.

## Trois tons, et le bon pour chaque message

Louis, 13/12/2026 : les messages en bas de l'écran étaient « toujours noirs »,
qu'une action ait réussi ou non. **Un message dit son verdict par sa couleur.**

| Ton | Quand | Teinte | Glyphe | Durée |
| --- | --- | --- | --- | --- |
| `success` | ce qu'on vient de faire a réussi : « Absence enregistrée », « Devis envoyé », « Client créé » | `success-bg` / `on-success-bg`, filet `success/20` | `compliant` | 2,2 s au moins |
| `error` | ce qu'on vient de faire a échoué : « Impossible d'enregistrer… » | `danger-bg` / `on-danger-bg`, filet `danger/20` | `warning` | 12 s |
| `info` (défaut) | une information sans verdict : « Lien copié », « Téléchargement lancé » | fond sombre neutre (`text` / `text-on-dark`) | `info` | 2,2 s au moins |

Les teintes sont celles du `Banner` du même ton : le même vert dit la même
chose dans la page et en bas de l'écran. **Un succès ne se publie jamais sans
`tone: 'success'`** : le défaut `info` est neutre, il ne dit pas « ça a marché ».

Un message long reste plus longtemps : une seconde, plus 50 ms par signe, sans
dépasser 8 s (« Absence enregistrée : 4 visites et 0 dépannage basculés sur
Florian Mandin. » reste 4,5 s). Le survol le retient.

## Toast ou Banner : toute alerte passe en bas de l'écran

Louis, 13/12/2026 : « il faut que toutes les alertes passent en bas de l'écran
avec ce même format ».

- **Toute alerte → `Toast`**, du ton de son verdict : un geste qui vient de
  réussir (« Absence enregistrée », « Devis envoyé »), un geste ou un envoi
  refusé (« Impossible de supprimer », le refus d'un panneau qu'on vient de
  valider). Le panneau refusé reste ouvert : seul le message part en bas.
- **Reste dans la page ce qui n'est pas une alerte mais le contenu de
  l'écran** : un état qui dure et se relit en revenant (un devis déjà déposé,
  une lecture seule, un module fermé, un accès refusé), une erreur de
  chargement qui remplace le contenu, un bilan à lire ligne à ligne. C'est un
  `Banner`.
- **La validation d'un champ** reste sur son champ (`FieldRow error`).

## Quand l'utiliser

- **Un enregistrement refusé** que l'utilisateur doit apprendre tout de suite, parce que sa saisie vient de disparaître sous ses yeux.
- **Une action sans effet visible** : un envoi vers l'hôte, une copie, un document poussé au téléchargement.

## Quand NE PAS l'utiliser

- **Pour l'état d'un enregistrement en cours sur une ligne** → la prop `save` de `FieldRow`. Le retour appartient à la ligne éditée, pas au bas de l'écran : un bandeau ne dit pas *quel* champ a échoué.
- **Pour une erreur qui empêche d'utiliser l'écran** → l'état d'erreur plein cadre. Un toast disparaît ; une impasse doit rester.
- **Pour une confirmation destructrice** → une boîte de dialogue. Un toast informe, il ne demande rien.

## Props

### `ToastProvider`

| Prop       | Type              | Défaut | Rôle                          |
| ---------- | ----------------- | ------ | ----------------------------- |
| `children` | `React.ReactNode` | —      | L'écran qu'il enveloppe       |

Il porte le contexte **et** la zone d'affichage. À monter une seule fois, au
plus haut de l'écran.

### `useToast()`

| Retour     | Type                                                     | Rôle                     |
| ---------- | -------------------------------------------------------- | ------------------------ |
| `announce` | `(message: string, options?: AnnounceOptions) => void` | Publier un message       |

`ToastTone` vaut `'info'` (défaut), `'success'` ou `'error'`.

`AnnounceOptions` :

| Option    | Type                                        | Rôle |
| --------- | ------------------------------------------- | ---- |
| `tone`    | `ToastTone`                                 | Le ton du message |
| `action`  | `{ label: string; onAction: () => void }`   | Un geste dans le message, « Annuler » le plus souvent. Le message reste alors **5 secondes** |
| `onClose` | `() => void`                                | Appelé quand le message part **sans** que l'action ait été prise (délai écoulé, bandeau fermé, ou poussé par un quatrième) |

### Défaire plutôt que confirmer

Pour un retrait qui se rattrape (une ligne de devis), le geste part tout de
suite à l'écran et ne s'exécute qu'à la fermeture du message : `action`
l'annule, `onClose` l'exécute. C'est le modèle de Linear et de Gmail (audit
design du 11/10/2026, A3-10). Il ne remplace pas une confirmation pour ce qui
touche au carnet d'entretien, à la facturation ou au client : là, une boîte de
dialogue qui dit les conséquences.

```tsx
const { announce } = useToast();
masquer(ligne);
announce('Ligne retirée', {
  action: { label: 'Annuler', onAction: () => remontrer(ligne) },
  onClose: () => retirerPourDeBon(ligne),
});
```

## Exemples

```tsx
import { ToastProvider, useToast } from '@arquos/design-system/web';

// Une fois, autour de l'écran :
<ToastProvider>
  <Fiche />
</ToastProvider>;

// Partout dessous :
const { announce } = useToast();
announce('Document poussé vers le téléchargement.');
announce('Absence enregistrée.', { tone: 'success' });
announce("La correction n'a pas pu être enregistrée.", { tone: 'error' });
```

## États

- **success** et **info** : 2,2 s au moins, plus pour un message long. Une confirmation se lit d'un œil.
- **error** : 12 s. Un refus doit être lu — six fois plus longtemps, comme dans
  le module actuel.
- **Empilement** : trois messages au plus, le plus ancien s'efface. Au-delà, la
  pile couvre ce qui vient d'être corrigé.

## Accessibilité

- `error` interrompt le lecteur d'écran (`type="foreground"`), `success` et `info` attendent qu'il ait fini (`type="background"`).
- Le ton ne repose pas sur la couleur seule : chaque ton a son glyphe, et le message dit le verdict en toutes lettres.
- Contraste : `on-success-bg` sur `success-bg` 4,63, `on-danger-bg` sur `danger-bg` 6,46 (`src/colors.ts`).
- Chaque bandeau porte `data-tone` : un test le lit pour vérifier le ton au rendu.
- Le bandeau se ferme au clavier ; Radix pose le raccourci F6 vers la zone.
- La zone d'affichage ne capte pas les clics — seuls les bandeaux le font.
