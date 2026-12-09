/*
  LE LIEN DISCRET : un texte qui mène ailleurs sans se peindre en bleu (Louis, 09/12/2026, ticket
  1246t8z8naf : « montrer que c'est cliquable sans mettre le champ en bleu pour pas que ce soit
  moche, peut-être que c'est juste que ça passe en souligné quand on survole »).

  Il garde la couleur du texte qui l'entoure, se souligne au survol, prend la main (un `a[href]`
  le fait seul) et l'anneau de focus au clavier. C'est le dessin des étapes de `Trail` et de
  l'objet lié d'une cellule de `RecordTable` (`RecordColumn.href`). Le bleu reste à ce qui OUVRE
  la ligne ou l'objet d'un champ (`FieldRow href`) : là, le lien est le sujet de la valeur.
*/
export const QUIET_LINK = 'rounded-control text-inherit hover:underline focus-ring';
