/*
  LA RANGÉE D'ACTIONS D'UN EN-TÊTE : UN BOUTON DE L'ONGLET, LE MENU « ACTIONS », UN SEUL BLEU
  (Louis, 09/12/2026, ticket 1246t8z8mg4 : « les boutons d'action sur toutes les pages en haut à
  droite, ça part un peu toujours dans tous les sens […] il faut mettre un bouton action avec un
  ensemble d'actions possibles »).

  De gauche à droite : au plus UN bouton secondaire (celui de l'onglet ouvert), puis le menu
  « Actions », qui range tout le reste, suppression comprise, puis tout à droite UN bouton bleu.
  Un bouton d'icône seule (la loupe) est un outil, pas une action : il ne compte pas.

  SUR UNE FICHE, « ACTIONS » EST LE BLEU (Louis, 09/12/2026, en voyant les captures : « ça me gêne
  que le bouton d'action ne soit pas le bouton principal […] générer le contrat doit être dans le
  bouton d'action »). La rangée d'une fiche est : au plus UN secondaire, puis « Actions », LE bouton
  bleu, tout à droite ; l'étape suivante (« Générer le contrat », « Envoyer au client ») est la
  première entrée du menu, plus un bouton à côté de lui. Une seule action en tout : elle est le
  bouton bleu, sans menu. Sur une LISTE rien ne change : le bouton de création est le bleu, et un
  menu « Actions » s'y pose en contour à sa gauche (`{ record: false }`, le défaut).

  CHAQUE BOUTON DE LA RANGÉE PORTE UNE ICÔNE QUI DIT SON GESTE (Louis, 09/12/2026, ticket
  1246t8z8pyt, sur « Préparer les factures » : « les boutons d'action en haut à droite, ce serait
  bien qu'ils aient toujours un icône […] je suis pas sûr que ce soit très pertinent de mettre un
  plus »). Le « + » dit une création, et seulement elle ; un autre geste prend le rôle qui le dit
  (`send`, `calculate`, `planning`…). Le menu « Actions » a son chevron, un outil son glyphe.
  `headerActionsDefects` dit un bouton à texte sans icône. Cela défait la règle du 12/11/2026, qui
  retirait toute icône d'en-tête hors le « + » et le chevron.

  ET LE MENU « ACTIONS » N'A AUCUNE ICÔNE (Louis, le même jour : les icônes sur chaque action « ne
  servent pas à grand-chose […] ça fait un peu jouet alors qu'on est sur un outil pro ») : du texte
  seul, et la suppression en rouge, en dernier, sous un trait. `menuIconsDefect` le dit.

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
  /**
   * Le rôle de l'icône que le bouton montre (`data-role`), `''` pour un glyphe sans rôle, `null`
   * quand il n'en montre aucune. Absent : non mesuré, la règle des icônes ne le juge pas.
   */
  icon?: string | null;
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
export function headerActionsDefects(controls: readonly HeaderControl[], { record = false }: { record?: boolean } = {}): string[] {
  const actifs = controls.filter((c) => c.kind !== 'tool');
  const out: string[] = [];
  const noms = (l: readonly HeaderControl[]) => l.map((c) => `« ${c.label} »`).join(', ');
  const secondaires = actifs.filter((c) => c.kind === 'secondary');
  const bleus = actifs.filter((c) => c.kind === 'primary' || c.primaryMenu);
  const menus = actifs.filter((c) => c.kind === 'menu');
  if (secondaires.length > 1) out.push(`${secondaires.length} boutons secondaires (${noms(secondaires)}), un seul permis`);
  if (bleus.length > 1) out.push(`${bleus.length} boutons bleus (${noms(bleus)}), un seul permis`);
  if (menus.length > 1) out.push(`${menus.length} menus « Actions », un seul permis`);
  for (const c of actifs) if (c.kind !== 'menu' && c.icon === null) out.push(`« ${c.label} » n’a pas d’icône : un bouton d’en-tête dit son geste par une icône`);
  for (const c of actifs) if (c.kind !== 'menu' && (c.destroys || DESTRUCTIVE_LABEL.test(c.label))) out.push(`« ${c.label} » détruit : il va dans « Actions », pas en bouton`);
  const iBleu = actifs.findIndex((c) => c.kind === 'primary' || c.primaryMenu);
  if (iBleu >= 0 && iBleu !== actifs.length - 1) out.push(`le bleu « ${actifs[iBleu].label} » n’est pas tout à droite`);
  const iMenu = actifs.findIndex((c) => c.kind === 'menu');
  if (iMenu >= 0 && actifs.slice(iMenu + 1).some((c) => c.kind === 'secondary')) out.push('un bouton secondaire à droite d’« Actions »');
  if (record && menus.length > 0) {
    for (const c of actifs) if (c.kind === 'primary') out.push(`« ${c.label} » est bleu à côté d’« Actions » : sur une fiche, l’étape suivante est la première entrée du menu`);
    if (!menus.some((m) => m.primaryMenu)) out.push('« Actions » n’est pas bleu : sur une fiche, il est le bouton principal');
  }
  return out;
}

/** Une entrée de menu, lue au rendu : son libellé, et si elle porte une icône. */
export type MenuEntry = { label: string; icon: boolean };

/** Un menu « Actions » dont une entrée porte une icône, dit en clair ; nul quand il est en texte seul. */
export function menuIconsDefect(entries: readonly MenuEntry[]): string | null {
  const avec = entries.filter((e) => e.icon);
  if (avec.length === 0) return null;
  return `le menu « Actions » porte des icônes (${avec.map((e) => `« ${e.label} »`).join(', ')}) : ses entrées sont en texte seul`;
}
