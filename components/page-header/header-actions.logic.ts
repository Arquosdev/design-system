/*
  LA RANGÉE D'ACTIONS D'UN EN-TÊTE : UN BOUTON DE L'ONGLET, LE MENU « ACTIONS », UN SEUL BLEU
  (Louis, 09/12/2026, ticket 1246t8z8mg4 : « les boutons d'action sur toutes les pages en haut à
  droite, ça part un peu toujours dans tous les sens […] il faut mettre un bouton action avec un
  ensemble d'actions possibles »).

  De gauche à droite : au plus UN bouton secondaire (celui de l'onglet ouvert), puis le menu
  « Actions », qui range tout le reste, suppression comprise, puis tout à droite UN bouton bleu.
  Un bouton d'icône seule (la loupe) est un outil, pas une action : il ne compte pas.

  La règle vit ici, en données pures, pour être lue par deux juges qui ne doivent pas diverger :
  `HeaderActions`, qui la mesure au rendu et la dit en console, et les tests de l'application.
*/

/** Ce qu'est un contrôle de la rangée, lu au rendu. */
export type HeaderControlKind = 'secondary' | 'menu' | 'primary' | 'tool';

export type HeaderControl = {
  /** Le libellé lu (ou le nom accessible d'un outil). */
  label: string;
  kind: HeaderControlKind;
  /** Un menu « Actions » en bleu vif : sans étape suivante, il est l'action principale. */
  primaryMenu?: boolean;
  /** Un geste qui détruit : supprimer, archiver, retirer… */
  destroys?: boolean;
};

/** Les verbes d'un geste qui détruit, en tête de libellé. */
export const DESTRUCTIVE_LABEL = /^(Supprimer|Archiver|Effacer|Retirer|Résilier|Détruire|Désactiver)\b/i;

/** Le genre d'un contrôle d'après ce qu'il montre : son texte, sa variante, sa taille, son nom accessible. */
export function headerControlKind({ text, variant, size, ariaLabel }: {
  text: string;
  variant?: string | null;
  size?: string | null;
  ariaLabel?: string | null;
}): HeaderControlKind {
  if (!text.trim() || size === 'icon') return 'tool';
  if (/^Actions\b/.test(text.trim()) || /^Actions sur\b/.test(ariaLabel ?? '')) return 'menu';
  return variant === 'default' ? 'primary' : 'secondary';
}

/** Ce qui enfreint la règle, dit en clair ; vide quand la rangée est juste. Les contrôles vont de gauche à droite. */
export function headerActionsDefects(controls: readonly HeaderControl[]): string[] {
  const actifs = controls.filter((c) => c.kind !== 'tool');
  const out: string[] = [];
  const noms = (l: readonly HeaderControl[]) => l.map((c) => `« ${c.label} »`).join(', ');
  const secondaires = actifs.filter((c) => c.kind === 'secondary');
  const bleus = actifs.filter((c) => c.kind === 'primary' || c.primaryMenu);
  const menus = actifs.filter((c) => c.kind === 'menu');
  if (secondaires.length > 1) out.push(`${secondaires.length} boutons secondaires (${noms(secondaires)}), un seul permis`);
  if (bleus.length > 1) out.push(`${bleus.length} boutons bleus (${noms(bleus)}), un seul permis`);
  if (menus.length > 1) out.push(`${menus.length} menus « Actions », un seul permis`);
  for (const c of actifs) if (c.kind !== 'menu' && (c.destroys || DESTRUCTIVE_LABEL.test(c.label))) out.push(`« ${c.label} » détruit : il va dans « Actions », pas en bouton`);
  const iBleu = actifs.findIndex((c) => c.kind === 'primary' || c.primaryMenu);
  if (iBleu >= 0 && iBleu !== actifs.length - 1) out.push(`le bleu « ${actifs[iBleu].label} » n’est pas tout à droite`);
  const iMenu = actifs.findIndex((c) => c.kind === 'menu');
  if (iMenu >= 0 && actifs.slice(iMenu + 1).some((c) => c.kind === 'secondary')) out.push('un bouton secondaire à droite d’« Actions »');
  return out;
}
