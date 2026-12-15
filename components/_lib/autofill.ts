/**
 * Ce que le navigateur a le droit de remplir dans un champ (15/12/2026, ticket 1246t8z9ef9).
 *
 * Olivier et Louis : en cliquant un champ d'Arquos pour le remplir, Chrome proposait leur
 * carte bancaire. **Sans attribut `autocomplete`, Chrome devine** d'après le libellé, le
 * `name` et l'`id`, et son motif de numéro de carte reconnaît tout « numéro » qui n'est
 * pas suivi de « document », « téléphone » ou « réservation ». Dans le panneau « Nouvel
 * équipement », mesuré avec Chrome 159 et `--show-autofill-type-predictions` : « Numéro
 * d'équipement », « Numéro de série » et « Numéro de contrat » étaient des numéros de
 * carte, et deux dates des dates d'expiration.
 *
 * **`off` ne suffit pas, et c'est le piège** : Chrome l'ignore pour les cartes (choix
 * publié par Chromium en 2014, toujours vrai), et les dates de `DateField`, qui le
 * portaient déjà, restaient des dates d'expiration. Un jeton inconnu (`nope`, `arquos`)
 * non plus : Chrome le classe « non reconnu » et garde sa devinette pour une carte. Le
 * seul levier mesuré est un jeton RECONNU qui ne correspond à aucune donnée que Chrome
 * sait remplir : `transaction-amount` (de la norme HTML) rend le type « inconnu », et
 * plus rien n'est proposé. Il ne dit rien de vrai sur le champ, il dit au navigateur de
 * ne rien y mettre : c'est ce que veut un numéro de série.
 */
export const NO_AUTOFILL = 'transaction-amount';

/**
 * Le remplissage par défaut d'un champ selon son type, quand l'appelant n'en dit rien.
 * Le remplissage reste là où il aide : une adresse email, un téléphone, un mot de passe.
 * Une recherche garde `off` : elle n'est pas devinée comme une carte, et l'historique de
 * Chrome recouvrirait la liste de résultats. Un appelant qui sait mieux (`name`,
 * `new-password`, `one-time-code`) le dit, et il gagne.
 */
export function defaultAutoComplete(type: string | undefined): string | undefined {
  switch (type) {
    case 'email':
      return 'email';
    case 'tel':
      return 'tel';
    case 'password':
      return 'current-password';
    case 'search':
      return 'off';
    case 'checkbox':
    case 'radio':
    case 'file':
    case 'hidden':
    case 'color':
    case 'range':
    case 'button':
    case 'submit':
    case 'reset':
    case 'image':
      return undefined;
    default:
      return NO_AUTOFILL;
  }
}
