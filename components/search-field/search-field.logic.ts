/*
  Le clavier d'un champ de recherche en ligne : ce qu'une touche y fait.

  Séparé du rendu pour se tester sans navigateur. Trois gestes, et seulement
  quand l'appelant les a branchés : Entrée ouvre le premier résultat, la flèche
  bas y descend, Échap efface ce qu'on a tapé. Un champ vide laisse passer Échap,
  qui ferme alors le panneau ou la palette autour de lui.
*/

export type SearchKeyAction = 'open' | 'down' | 'clear' | null;

export function searchKeyAction(
  key: string,
  value: string,
  wired: { open: boolean; down: boolean },
): SearchKeyAction {
  if (key === 'Enter') return wired.open ? 'open' : null;
  if (key === 'ArrowDown') return wired.down ? 'down' : null;
  if (key === 'Escape') return value !== '' ? 'clear' : null;
  return null;
}
