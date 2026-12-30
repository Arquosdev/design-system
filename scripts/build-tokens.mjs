// Génère les formats dérivés des tokens depuis la source TypeScript (`src/`).
//
//   node scripts/build-tokens.mjs
//
// Produit dans `dist/` :
//   tokens.css   — variables CSS, consommées par le web (fiche équipement, Bubble)
//   tokens.json  — format W3C Design Tokens, lisible par les agents et les outils design
//
// `src/*.ts` reste la seule source de vérité : ne jamais éditer `dist/` à la main.

import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { palette, core, colors } from '../src/colors.ts';
import { site } from '../src/site.ts';
import {
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  typography,
} from '../src/typography.ts';
import { spacing } from '../src/spacing.ts';
import { radius } from '../src/radius.ts';
import { relief, reliefDanger, reliefDrop, reliefOutline, reliefSecondary, shadow } from '../src/elevation.ts';
import { iconSize, iconWeight, icons } from '../src/icons.ts';
import { duration, easing, glide } from '../src/motion.ts';
import { layers } from '../src/layers.ts';
import { borderWidth } from '../src/border.ts';
import { width } from '../src/sizes.ts';
import { controlHeight } from '../src/control.ts';
import { bandeau } from '../src/bandeau.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

// Préfixe des variables CSS. Court pour rester lisible dans le HTML embarqué
// Bubble, distinctif pour ne pas entrer en collision avec les styles Bubble.
const NS = 'arq';

// Descriptions rattachées aux tokens sémantiques. Elles voyagent jusque dans le
// JSON : c'est ce qu'un agent lit pour choisir le bon token sans deviner.
const DESCRIPTIONS = {
  site: {
    color: {
      night: "Surface de nuit du site arquos.eu — hero, appel à la démo, pied de page.",
      textOnNight: 'Texte courant posé sur `night`. 15,9 pour 1.',
      textOnNightMuted: 'Texte secondaire posé sur `night` — chapeaux, légendes. 11,6 pour 1.',
      textOnNightSubtle: 'Repères et plaques posés sur `night`. 6,2 pour 1.',
      deviceFrame: 'Cadre du téléphone et de l’ordinateur dessinés en CSS par le site.',
    },
  },
  color: {
    primary: 'Accent interactif principal — CTA, liens, état actif.',
    primaryDark: 'Variante foncée de primary — état pressé, survol.',
    brand: 'Surface de marque dominante — en-têtes, blocs héros.',
    brandBand: 'Bandeau marine de myArquos (en-tête, barre repliée, barre d’état) : plus foncé que brand, #00234F (Louis, 14/12/2026). Pendant web : navBg.',
    brandBandVeil: 'Voile blanc à 12 % sur le bandeau marine de myArquos : piste des onglets segmentés (`SegmentedTabs tone="marine"`), fond de la recherche.',
    highlight: "Mise en avant — à réserver aux éléments qui doivent capter l'œil. Distinct de `warning`, qui alerte.",
    success: 'État de réussite — validation, conformité, synchronisation terminée.',
    successBg: 'Fond des éléments en état de réussite (pastilles, bandeaux).',
    onSuccessBg: "L'encre à poser sur `successBg`, et nulle part ailleurs. 6,75 pour 1.",
    danger: 'État de danger — erreur, écart bloquant, action destructrice.',
    successBorder: 'Bordure d’une pastille ou d’un bandeau posé sur `successBg`.',
    dangerMark: 'Le rouge d’une jauge, d’une barre ou d’un point. JAMAIS un texte, ni un fond sous du texte : prendre `danger`.',
    dangerBg: 'Fond des éléments en état de danger.',
    dangerBorder: 'Bordure d’une pastille ou d’un bandeau posé sur `dangerBg`.',
    onDangerBg: "L'encre à poser sur `dangerBg`. 7,51 pour 1.",
    warning: 'État de vigilance — information à confirmer, écart non bloquant.',
    warningBg: 'Fond des éléments en état de vigilance : jaune, distinct de l’orange du dépannage.',
    warningBorder: 'Bordure d’une pastille ou d’un bandeau posé sur `warningBg`.',
    onWarningBg: "L'encre à poser sur `warningBg`.",
    callBg: 'Fond d’un dépannage FAIT au planning : l’orange de son type, jamais un état.',
    onCallBg: "L'encre à poser sur `callBg`.",
    infoBg: "Fond des éléments retenus ou renseignés — entrée de menu courante, option choisie, décision prise.",
    onInfoBg: "L'encre à poser sur `infoBg`.",
    infoBorder: 'Bordure d’une pastille ou d’un bandeau posé sur `infoBg`.',
    inactiveBg:
      "Fond d'un contrôle NON CLIQUABLE — bouton dont l'action est impossible ici. Un fond plein, pas une opacité : il ne doit ressembler à aucune variante active.",
    onInactiveBg:
      "L'encre à poser sur `inactiveBg` (7 pour 1). Le libellé d'un contrôle inactif reste du texte : il lui faut 4,5, ce que `opacity-50` ne donnait pas (2,33).",
    bg: 'Fond de page par défaut.',
    bgSubtle:
      "En-tête de section, de tableau, du rail — blanc : c'est le filet qui le détache de son contenu.",
    bgMuted: 'Fond secondaire — sections, cartes posées sur le fond de page.',
    border: 'Bordures et séparateurs.',
    text: 'Texte courant.',
    textMuted: 'Texte secondaire — libellés, métadonnées.',
    textSubtle:
      "Gris le plus clair — JAMAIS pour du texte (sous les 4,5 qu'il faut). Réservé aux icônes, chevrons et bordures. Pour un texte discret, prendre `textMuted`.",
    textOnDark: 'Texte posé sur une surface foncée (brand, primary).',
    navBg: 'Fond de la barre de navigation principale : #00234F, comme le bandeau de myArquos (14/12/2026).',
    navBgHover: 'Survol d’une entrée de la barre (blanc à 8 % sur le marine).',
    navBgActive: 'Entrée ACTIVE de la barre : marine clair, avec `textOnNavActive` en gras.',
    navBorder: 'Filet de la barre : séparateurs de blocs, tête et pied (blanc à 14 %).',
    textOnNav: 'Texte principal de la barre.',
    textOnNavMuted: 'Texte secondaire de la barre : nom de l’entreprise, rôle du compte, chevrons.',
    textOnNavHeading: 'Titre d’un groupe de la barre (Général, Parc…).',
    textOnNavActive: 'Encre de l’entrée active de la barre : blanc.',
    navFieldBg: 'Fond d’un champ posé dans la barre : la recherche du menu, celle des Paramètres.',
    navFieldBorder: 'Cadre d’un champ posé dans la barre.',
    navKbdBg: 'Fond du raccourci clavier (⌘K) dans un champ de la barre.',
    textOnNavKbd: 'Encre du raccourci clavier dans un champ de la barre.',
    navFocus: 'Anneau du clavier dans la barre (`focus-ring-nav`) : le bleu d’action y est illisible.',
    navDangerBg: 'Fond d’une étiquette d’alerte sur la barre (format sombre de myArquos).',
    navDangerBorder: 'Filet d’une étiquette d’alerte sur la barre.',
    textOnNavDanger: 'Encre d’une étiquette d’alerte sur la barre.',
    brandAccent: 'L’orange de la marque comme marqueur : trait d’entrée active, barre. Jamais un texte.',
    black: 'Noir pur — overlays, ombres. Éviter pour du texte, préférer `text`.',
    borderSoft: 'Bordure discrète — séparateurs internes, contour de carte.',
  },
  shadow: {
    card: 'Un contrôle en relief : curseur d’interrupteur, onglet actif, déclencheur de liste.',
    block: 'Une carte ou un bloc posé sur le fond de page, qu’elle fait ressortir.',
    pop: 'Menus, popovers, feuilles modales.',
    fab: 'Bouton flottant — ombre teintée de bleu.',
  },
  spacing: {
    none: 'Aucun espace.',
    xxs: 'Micro-espace — séparateurs internes, points.',
    xs: 'Très petit — paddings serrés.',
    sm: 'Petit — écart entre éléments proches.',
    md: 'Moyen.',
    base: 'Défaut — padding standard des cartes et formulaires.',
    lg: 'Grand.',
    xl: 'Très grand.',
    '2xl': 'Séparation de sections.',
    '3xl': 'Séparation large.',
    '4xl': 'Séparation très large.',
    '5xl': 'Respiration maximale — écrans vides, écrans de démarrage.',
  },
  width: {
    inputShort: "Un nombre, une date, un code — ce qui se lit d'un coup d'œil.",
    inputLong: 'Un texte libre ou un menu — assez large pour un libellé entier.',
    plate:
      "Une planche de mesure intercalée dans un formulaire — assez large pour que ses repères se lisent, assez étroite pour rester une illustration.",
    panel: 'Le panneau latéral courant — une tâche annexe, quelques champs.',
    panelWide:
      "Le panneau qui porte un formulaire ET ce qui l'explique — une planche cotée, un tableau. En dessous, les repères d'un dessin ne se lisent plus.",
    panelDouble:
      'Le panneau qui pose deux formulaires côte à côte, chacun avec ses photos — porte cabine et porte palière, armoire et machine.',
  },
  duration: {
    rapide: 'Un retour immédiat — survol, focus, opacité.',
    normal: 'Une bascule visible — un chevron qui pivote, un onglet qui glisse.',
    lent: 'Une surface qui entre ou sort — panneau, modale, feuille.',
  },
  bandeau: {
    tete: "60px — le bandeau de tête : le nom de l'agence dans la barre latérale, l'en-tête d'une page à `PageHeader`. Les deux le portent, contenu centré dedans, pour que leurs filets tombent au même pixel.",
  },
  controlHeight: {
    sm: "30px — l'action discrète : fin de ligne, barre de sélection, éditeur en place. Sous la cible tactile de 44 pt.",
    md: '36px — LA RÉFÉRENCE. Bouton, bouton d\'icône, sélecteur, et toute ligne qui doit valoir exactement la hauteur d\'un bouton. À prendre en cas de doute : c\'est elle qui aligne trois contrôles sur une même barre.',
    lg: '44px — la cible tactile confortable. L\'action principale d\'un écran tactile.',
  },
  borderWidth: {
    fin: 'Le trait courant — cartes, champs, séparateurs, tableaux.',
    epais: "Ce qui est en cours d'édition ou retenu. Un demi-pixel suffit à le distinguer sans décaler la mise en page.",
  },
  layers: {
    base: 'Le contenu de la page.',
    panel: "Une surface qui recouvre une partie de l'écran et reste manipulable. Passe SOUS `flottant`, parce qu'elle peut en contenir.",
    flottant: "Menu, sélecteur, infobulle, popover — passe au-dessus de la surface qui l'a ouvert.",
    pleinEcran: "Ce qui prend l'écran entier et suspend le reste — visionneuse, palette de recherche.",
    notification: 'Ce qui doit rester visible quoi qu’il arrive.',
  },
  iconSize: {
    xs: 'Tableaux denses, texte courant.',
    sm: "À côté d'un libellé secondaire.",
    md: 'Défaut — boutons, entrées de liste.',
    lg: 'En-têtes, barre de navigation.',
    xl: 'Écran vide, illustration légère.',
  },
  radius: {
    none: 'Angles droits.',
    block: 'Blocs de contenu — cartes, panneaux, tableaux : presque anguleux, comme le site arquos.eu.',
    control: 'Pastilles et petits contrôles — hérité de l\'identité de marque.',
    sm: 'Léger — petits éléments, pastilles carrées.',
    md: 'Défaut — cartes, champs, boutons.',
    lg: 'Marqué — cartes de premier plan.',
    xl: 'Très marqué — feuilles modales.',
    '2xl': 'Prononcé.',
    '3xl': 'Très prononcé.',
    full: 'Pilule ou cercle parfait — à appliquer sur un élément carré.',
  },
};

/** Nom CSS sûr : `2xl` → `2xl`, `titleLarge` → `title-large`. */
const kebab = (key) => String(key).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

// ---------------------------------------------------------------- CSS

function buildCss() {
  const lines = [];
  const section = (title) => lines.push('', `  /* ${title} */`);

  section('Palette — ramps brutes. Préférer les tokens sémantiques ci-dessous.');
  for (const [ramp, shades] of Object.entries(palette)) {
    if (typeof shades === 'string') {
      lines.push(`  --${NS}-palette-${ramp}: ${shades};`);
      continue;
    }
    for (const [shade, value] of Object.entries(shades)) {
      lines.push(`  --${NS}-palette-${ramp}-${shade}: ${value};`);
    }
  }

  section('Marque');
  for (const [key, value] of Object.entries(core)) {
    lines.push(`  --${NS}-core-${kebab(key)}: ${value};`);
  }

  section('Couleurs sémantiques — à utiliser dans le code applicatif');
  for (const [key, value] of Object.entries(colors)) {
    lines.push(`  --${NS}-color-${kebab(key)}: ${value};`);
  }

  section("Site vitrine arquos.eu — pas l'application (voir src/site.ts)");
  for (const [key, value] of Object.entries(site.color)) {
    lines.push(`  --${NS}-site-color-${kebab(key)}: ${value};`);
  }

  section('Hauteurs de contrôle — bouton, sélecteur, ligne de titre');
  for (const [key, value] of Object.entries(controlHeight)) {
    lines.push(`  --${NS}-control-${kebab(key)}: ${value}px;`);
  }

  section('Bandeau de tête — barre latérale et en-tête de page, pour que leurs filets tombent ensemble');
  for (const [key, value] of Object.entries(bandeau)) {
    lines.push(`  --${NS}-bandeau-${kebab(key)}: ${value}px;`);
  }

  section('Espacements (base 4)');
  for (const [key, value] of Object.entries(spacing)) {
    lines.push(`  --${NS}-space-${kebab(key)}: ${value}px;`);
  }

  section('Arrondis');
  for (const [key, value] of Object.entries(width)) {
    lines.push(`  --${NS}-width-${kebab(key)}: ${value}px;`);
  }

  for (const [key, value] of Object.entries(radius)) {
    lines.push(`  --${NS}-radius-${kebab(key)}: ${value}px;`);
  }

  section('Icônes');
  for (const [key, value] of Object.entries(iconSize)) {
    lines.push(`  --${NS}-icon-${kebab(key)}: ${value}px;`);
  }

  section('Mouvement');
  for (const [key, value] of Object.entries(duration)) {
    lines.push(`  --${NS}-duration-${kebab(key)}: ${value}ms;`);
  }
  lines.push(`  --${NS}-easing: ${easing};`);
  lines.push(`  --${NS}-duration-glissement: ${glide.duration}ms;`);
  lines.push(`  --${NS}-easing-glissement: ${glide.easing};`);

  section('Bordures');
  for (const [key, value] of Object.entries(borderWidth)) {
    lines.push(`  --${NS}-border-${kebab(key)}: ${value}px;`);
  }

  section('Empilement');
  for (const [key, value] of Object.entries(layers)) {
    lines.push(`  --${NS}-layer-${kebab(key)}: ${value};`);
  }

  section('Élévation');
  for (const [key, value] of Object.entries(shadow)) {
    lines.push(`  --${NS}-shadow-${kebab(key)}: ${value};`);
  }

  section('Typographie');
  lines.push(`  --${NS}-font-sans: ${fontFamily};`);
  for (const [key, value] of Object.entries(fontSize)) {
    lines.push(`  --${NS}-font-size-${kebab(key)}: ${value}px;`);
  }
  for (const [key, value] of Object.entries(fontWeight)) {
    lines.push(`  --${NS}-font-weight-${kebab(key)}: ${value};`);
  }
  for (const [key, value] of Object.entries(lineHeight)) {
    lines.push(`  --${NS}-line-height-${kebab(key)}: ${value};`);
  }
  for (const [key, value] of Object.entries(letterSpacing)) {
    lines.push(`  --${NS}-letter-spacing-${kebab(key)}: ${value}px;`);
  }

  // Presets typographiques : une classe par preset, pour appliquer taille +
  // graisse + interligne d'un seul coup — l'équivalent web de `typography.body`.
  const presets = Object.entries(typography).map(([key, preset]) => {
    const decls = [
      `  font-family: var(--${NS}-font-sans);`,
      `  font-size: ${preset.fontSize}px;`,
      `  font-weight: ${preset.fontWeight};`,
      `  line-height: ${preset.lineHeight}px;`,
    ];
    if (preset.letterSpacing !== undefined) {
      decls.push(`  letter-spacing: ${preset.letterSpacing}px;`);
    }
    return `.${NS}-text-${kebab(key)} {\n${decls.join('\n')}\n}`;
  });

  return [
    '/* Tokens Arquos — GÉNÉRÉ, ne pas éditer à la main.',
    ' * Source : src/*.ts — régénérer avec `npm run build`.',
    ' */',
    '',
    ':root {' + lines.join('\n') + '\n}',
    '',
    '/* Presets typographiques prêts à l\'emploi. */',
    presets.join('\n\n'),
    '',
  ].join('\n');
}

// --------------------------------------------------------------- JSON

// Format W3C Design Tokens (`$type` / `$value` / `$description`) : c'est le
// standard que lisent Figma, Style Dictionary et les agents. Les descriptions
// rendent le fichier auto-suffisant — pas besoin d'ouvrir le code pour choisir.
function group(entries, type, unit = '', descriptions = {}) {
  const out = {};
  for (const [key, value] of Object.entries(entries)) {
    out[key] = {
      $type: type,
      $value: unit ? `${value}${unit}` : value,
      ...(descriptions[key] ? { $description: descriptions[key] } : {}),
    };
  }
  return out;
}

function buildJson() {
  const paletteGroup = {};
  for (const [ramp, shades] of Object.entries(palette)) {
    paletteGroup[ramp] =
      typeof shades === 'string'
        ? { $type: 'color', $value: shades }
        : group(shades, 'color');
  }

  return {
    $schema: 'https://tr.designtokens.org/format/',
    $description:
      "Tokens du design system Arquos. Source de vérité : src/*.ts du repo Arquosdev/design-system. " +
      "Utiliser les tokens sémantiques (color, spacing, radius, typography) plutôt que la palette brute.",
    palette: {
      $description: 'Ramps brutes 50→800. Ne pas référencer directement depuis le code applicatif.',
      ...paletteGroup,
    },
    core: {
      $description: 'Les quatre couleurs de marque Arquos.',
      ...group(core, 'color'),
    },
    color: {
      $description: 'Couleurs sémantiques — le vocabulaire à employer dans le code.',
      ...group(colors, 'color', '', DESCRIPTIONS.color),
    },
    site: {
      $description:
        "Ce que le site vitrine arquos.eu ajoute. Pas du vocabulaire applicatif : Arquos et myArquos n'y touchent pas.",
      color: group(site.color, 'color', '', DESCRIPTIONS.site.color),
    },
    spacing: {
      $description: 'Échelle base 4. `base` (16px) est le padding par défaut.',
      ...group(spacing, 'dimension', 'px', DESCRIPTIONS.spacing),
    },
    width: {
      $description:
        "Largeurs nommées. Une saisie prend la largeur de ce qu'elle reçoit ; un panneau, celle de ce qu'il doit montrer.",
      ...group(width, 'dimension', 'px', DESCRIPTIONS.width),
    },
    radius: {
      $description: 'Arrondis. `md` (8px) est la référence.',
      ...group(radius, 'dimension', 'px', DESCRIPTIONS.radius),
    },
    duration: {
      $description:
        "Durées de transition. Au-delà de 300 ms une transition se remarque au lieu d'accompagner ; en deçà de 100 elle ne se voit pas.",
      ...group(duration, 'duration', 'ms', DESCRIPTIONS.duration),
    },
    easing: {
      $type: 'cubicBezier',
      $value: easing,
      $description: 'La courbe par défaut — sortie douce.',
    },
    glide: {
      $description:
        "Le glissement d'un sélecteur (15/12/2026) : la marque du choix courant glisse du choix quitté au choix pris, au rythme de la barre du bas de myArquos. S'écrit `duration-(--arq-duration-glissement) ease-glissement` ; sur le téléphone `glide.duration` et `Easing.bezier(...glide.bezier)`. Coupé quand l'appareil demande moins d'animations.",
      duration: { $type: 'duration', $value: `${glide.duration}ms` },
      easing: { $type: 'cubicBezier', $value: glide.easing },
    },
    bandeau: {
      $description:
        "Hauteur d'un bandeau de tête. Le nom de l'agence et l'en-tête d'une page la portent tous deux, contenu centré dedans, pour que leurs filets tombent au même pixel. S'écrit `h-(--arq-bandeau-tete)`.",
      ...group(bandeau, 'dimension', 'px', DESCRIPTIONS.bandeau),
    },
    controlHeight: {
      $description:
        "Hauteur d'un contrôle interactif. Trois valeurs, ce sont les trois tailles de `Button`. S'écrit `h-(--arq-control-md)`.",
      ...group(controlHeight, 'dimension', 'px', DESCRIPTIONS.controlHeight),
    },
    borderWidth: {
      $description:
        "Épaisseurs de bordure. Deux valeurs, parce que le produit n'en emploie que deux. L'arrondi vit à part dans `radius`.",
      ...group(borderWidth, 'dimension', 'px', DESCRIPTIONS.borderWidth),
    },
    layers: {
      $description:
        "Ordre d'empilement, nommé par intention. La règle qui tient l'échelle : un élément flottant passe au-dessus de la surface qui l'a ouvert, donc toute surface capable d'en contenir se place sous `flottant`.",
      ...group(layers, 'number', '', DESCRIPTIONS.layers),
    },
  iconSize: {
      $description:
        "Tailles d'icône. `md` (18px) est le défaut. Le jeu d'icônes officiel est Phosphor : `@phosphor-icons/react` côté web, `phosphor-react-native` côté mobile.",
      ...group(iconSize, 'dimension', 'px', DESCRIPTIONS.iconSize),
    },
    iconWeight: {
      $description:
        "Graisses Phosphor retenues. Le choix est sémantique : `active` (fill) quand l'icône dit un état, `default` et `subtle` (duotone) partout ailleurs. Un signe (flèche, plus, croix, coche…) reste au trait : voir `LINE_ICONS`.",
      ...group(iconWeight, 'other'),
    },
    icons: {
      $description:
        "Vocabulaire d'icônes d'Arquos : un rôle métier → le nom du dessin Phosphor. Passer par le rôle, jamais par le nom du dessin. Ajouter un rôle manquant dans src/icons.ts plutôt qu'importer Phosphor dans une app.",
      ...group(icons, 'other'),
    },
    shadow: {
      $description: 'Trois niveaux d\'élévation, chacun attaché à un usage précis.',
      ...group(shadow, 'shadow', '', DESCRIPTIONS.shadow),
    },
    relief: {
      $description:
        "Relief des boutons, en parts de blanc (`top`, `topHover`, `bottomHover`, `light`) ou de noir (`edge`) mêlées à sa couleur. Web : `relief-primary` ; mobile : `reliefNative`.",
      ...group(relief, 'number'),
    },
    fontFamily: {
      $type: 'fontFamily',
      $value: fontFamily,
      $description:
        'DM Sans est la seule police de la marque. Côté React Native, utiliser `fontFamilyNative` : le gras synthétique rend mal sur Android.',
    },
    fontSize: {
      $description: "Échelle typographique. `body` (16px) est la taille du texte courant. Ne pas ajouter de nouvelle taille.",
      ...group(fontSize, 'dimension', 'px'),
    },
    fontWeight: group(fontWeight, 'fontWeight'),
    lineHeight: {
      $description: 'Multiplicateurs à appliquer à la taille de police.',
      ...group(lineHeight, 'number'),
    },
    letterSpacing: group(letterSpacing, 'dimension', 'px'),
    typography: {
      $description: 'Combinaisons prêtes à l\'emploi — préférer ces presets à une recomposition manuelle.',
      ...Object.fromEntries(
        Object.entries(typography).map(([key, preset]) => [
          key,
          {
            $type: 'typography',
            $value: {
              fontSize: `${preset.fontSize}px`,
              fontWeight: preset.fontWeight,
              lineHeight: `${preset.lineHeight}px`,
              ...(preset.letterSpacing !== undefined
                ? { letterSpacing: `${preset.letterSpacing}px` }
                : {}),
            },
          },
        ]),
      ),
    },
  };
}

// ----------------------------------------------------- Tailwind v4 + shadcn

// Tailwind v4 se configure en CSS : ce que déclare `@theme` devient des classes
// utilitaires (`--color-primary` → `bg-primary`, `--radius-md` → `rounded-md`).
//
// Le second bloc est la couche de compatibilité shadcn/ui : ses composants sont
// écrits contre un vocabulaire fixe (`--background`, `--primary`, `--ring`…).
// On le branche UNE FOIS sur les tokens Arquos, ici. Sans ça, chaque app
// recopierait son propre mapping et repartirait en drift.
function buildTailwind() {
  const theme = [];
  const push = (name, value) => theme.push(`  ${name}: ${value};`);

  theme.push('  /* Couleurs sémantiques */');
  for (const [key, value] of Object.entries(colors)) {
    push(`--color-${kebab(key)}`, value);
  }

  theme.push('', '  /* Palette — pour les cas que le sémantique ne couvre pas */');
  for (const [ramp, shades] of Object.entries(palette)) {
    if (typeof shades === 'string') {
      push(`--color-${ramp}`, shades);
      continue;
    }
    for (const [shade, value] of Object.entries(shades)) {
      push(`--color-${ramp}-${shade}`, value);
    }
  }

  theme.push('', '  /* Espacements */');
  for (const [key, value] of Object.entries(spacing)) {
    // `none` reste hors du thème Tailwind, à dessein. Tailwind résout
    // `leading-none` contre l'espace des espacements quand une clé de ce nom y
    // figure : `--spacing-none: 0px` faisait donc rendre `line-height: 0` à
    // tout ce qui porte `leading-none` — à commencer par `Label`, dont la
    // hauteur tombait à zéro et dont le texte débordait sur le champ posé
    // dessous. Constaté dans la fiche équipement le 11/09/2026.
    // Un espace nul s'écrit `p-0`, `gap-0` : Tailwind le fournit déjà.
    if (key === 'none') continue;
    push(`--spacing-${kebab(key)}`, `${value}px`);
  }

  // `--container-*` est l'espace que lisent `w-*` et `max-w-*` : `--container-
  // saisie-longue` donne `max-w-saisie-longue`.
  theme.push('', '  /* Largeurs nommées */');
  for (const [key, value] of Object.entries(width)) {
    push(`--container-${kebab(key)}`, `${value}px`);
  }

  theme.push('', '  /* Arrondis */');
  for (const [key, value] of Object.entries(radius)) {
    push(`--radius-${kebab(key)}`, `${value}px`);
  }

  theme.push('', '  /* Typographie */');
  push('--font-sans', fontFamily);
  // UNE SEULE POLICE (Louis, 14/11/2026). Tailwind apporte sa propre `font-mono` (une mono
  // du système) et l'applique d'office à code, pre, kbd et samp : la première est retirée du
  // thème, les seconds prennent DM Sans. Une classe `font-mono` oubliée ne produit plus rien.
  push('--font-mono', 'initial');
  push('--default-mono-font-family', 'var(--font-sans)');
  for (const [key, preset] of Object.entries(typography)) {
    // En Tailwind v4, `--text-x` et `--text-x--line-height` se combinent : une
    // seule classe `text-body` pose la taille ET l'interligne.
    push(`--text-${kebab(key)}`, `${preset.fontSize}px`);
    push(`--text-${kebab(key)}--line-height`, `${preset.lineHeight}px`);
    push(`--text-${kebab(key)}--font-weight`, preset.fontWeight);
    if (preset.letterSpacing !== undefined) {
      push(`--text-${kebab(key)}--letter-spacing`, `${preset.letterSpacing}px`);
    }
  }
  for (const [key, value] of Object.entries(fontWeight)) {
    push(`--font-weight-${kebab(key)}`, value);
  }

  theme.push('', '  /* Élévation */');
  for (const [key, value] of Object.entries(iconSize)) {
    push(`--size-icon-${kebab(key)}`, `${value}px`);
  }

  for (const [key, value] of Object.entries(duration)) {
    push(`--${NS}-duration-${kebab(key)}`, `${value}ms`);
  }
  push('--ease-arquos', easing);
  push(`--${NS}-duration-glissement`, `${glide.duration}ms`);
  push('--ease-glissement', glide.easing);
  for (const [key, value] of Object.entries(controlHeight)) {
    push(`--${NS}-control-${kebab(key)}`, `${value}px`);
  }

  for (const [key, value] of Object.entries(bandeau)) {
    push(`--${NS}-bandeau-${kebab(key)}`, `${value}px`);
  }

  for (const [key, value] of Object.entries(borderWidth)) {
    push(`--${NS}-border-${kebab(key)}`, `${value}px`);
  }
  for (const [key, value] of Object.entries(layers)) {
    push(`--${NS}-layer-${kebab(key)}`, String(value));
  }

  for (const [key, value] of Object.entries(shadow)) {
    push(`--shadow-${kebab(key)}`, value);
  }

  // Vocabulaire attendu par les composants shadcn/ui, traduit en tokens Arquos.
  // `*-foreground` = la couleur du texte posé sur la surface correspondante.
  const shadcn = [
    ['--background', colors.bg],
    ['--foreground', colors.text],
    ['--card', colors.bg],
    ['--card-foreground', colors.text],
    ['--popover', colors.bg],
    ['--popover-foreground', colors.text],
    ['--primary', colors.primary],
    ['--primary-foreground', colors.textOnDark],
    /* Chez Arquos, une action secondaire est le bleu doux, pas un gris. On
       aligne le vocabulaire shadcn dessus plutôt que de forker ses composants :
       un `variant="secondary"` collé depuis leur site sort ainsi juste. */
    /*
       **L'encre d'un état sélectionné est `primary`, la couleur de la marque.**

       Louis, le 31/08/2026 : « je veux que le bouton secondaire ait un bleu
       pâle en fond et un bleu vif, la couleur principale, celle utilisée pour
       le fond des boutons principaux, pour le texte. » Ce qui se lisait comme
       un bleu neutre plus sombre doit se lire comme la marque.

       C'était un bleu sombre (#073B6F), qui donne 9,43 de contraste sur le bleu
       pâle. `primary` (#0D5AB7) en donne **5,49** : au-dessus du seuil AA de
       4,5, en dessous de AAA. Le renoncement est assumé et mesuré, il n'est pas
       subi — `npm run check` le vérifie à chaque passage.
    */
    ['--secondary', colors.infoBg],
    ['--secondary-foreground', colors.primary],
    ['--muted', colors.bgMuted],
    ['--muted-foreground', colors.textMuted],
    ['--accent', colors.infoBg], // survol / état actif discret, pas l'orange
    /*
       La même encre que `secondary-foreground`, et pour la même raison : c'est
       le même état, vu par deux vocabulaires. **`check-contraste.mjs` mesurait
       déjà `primary` ici** pendant que le build émettait `primaryDark` — les
       deux disaient donc deux choses, et le contrôle validait une valeur qui
       n'était pas celle qui sortait.
    */
    ['--accent-foreground', colors.primary],
    ['--destructive', colors.danger],
    ['--destructive-foreground', colors.textOnDark],
    /* Hors vocabulaire shadcn, mais indispensables ici : une fiche d'équipement
       parle sans cesse de conforme et de vigilance. Nos composants les
       déclarent en variantes supplémentaires, comme shadcn invite à le faire. */
    ['--success', colors.success],
    ['--success-foreground', colors.textOnDark],
    /* `colors.warning` et non `colors.accent`. Les deux portaient le même
       orange, et `accent` a été retiré le 22/09/2026 — cette ligne est restée
       à le désigner et a écrit `--warning: undefined` dans la feuille livrée.
       Toute classe `bg-warning` / `text-warning` / `border-warning` est alors
       devenue invalide, l'arc moyen de la jauge avec. Vu en production le jour
       même : « sur 40 % j'ai aucun arc ». */
    ['--warning', colors.warning],
    ['--warning-foreground', colors.text],
    ['--border', colors.border],
    ['--input', colors.border],
    ['--ring', colors.primary],
    ['--radius', `${radius.md}px`],
  ];

  /* AUCUNE VALEUR INDÉFINIE NE SORT D'ICI.

     Le 22/09/2026, retirer un jeton a laissé une ligne le désigner encore :
     la feuille a été livrée avec `--warning: undefined`, et tout ce qui s'en
     servait a cessé de s'afficher. Ni `check`, ni la vitrine, ni le contrôle
     de contraste ne l'ont vu — une variable invalide ne casse rien, elle rend
     l'élément invisible, ce qu'aucun d'eux ne mesure.
     Le générateur, lui, le sait au moment où il écrit. */
  const vides = shadcn.filter(([, valeur]) => valeur === undefined || valeur === null);
  if (vides.length) {
    throw new Error(
      `Jetons de compatibilité sans valeur : ${vides.map(([n]) => n).join(', ')}. ` +
        'Un jeton a probablement été renommé ou retiré de src/colors.ts.',
    );
  }

  return [
    '/* Thème Tailwind v4 — GÉNÉRÉ, ne pas éditer à la main.',
    ' * Source : src/*.ts — régénérer avec `npm run build`.',
    ' *',
    ' * Usage dans une app :',
    ' *   @import "tailwindcss";',
    ' *   @import "@arquos/design-system/tokens.tailwind.css";',
    ' */',
    '',
    '@theme {',
    theme.join('\n'),
    '}',
    '',
    '/* Compatibilité shadcn/ui : ses composants lisent ces noms-là.',
    ' * Ne pas les redéfinir dans les apps — la traduction se fait ici. */',
    ':root {',
    shadcn.map(([name, value]) => `  ${name}: ${value};`).join('\n'),
    '}',
    '',
    '@theme inline {',
    shadcn
      .filter(([name]) => name !== '--radius')
      .map(([name]) => `  --color-${name.slice(2)}: var(${name});`)
      .join('\n'),
    '}',
    '',
    "/* Ouverture et fermeture d'un contenu de hauteur inconnue. Radix publie la",
    " * hauteur mesurée dans --radix-accordion-content-height : c'est le seul",
    " * moyen d'animer vers `auto`, que CSS ne sait pas interpoler. */",
    '@theme {',
    '  --animate-accordion-down: accordion-down 200ms ease-out;',
    '  --animate-accordion-up: accordion-up 200ms ease-out;',
    '',
    '  @keyframes accordion-down {',
    '    from { height: 0; }',
    '    to { height: var(--radix-accordion-content-height); }',
    '  }',
    '  @keyframes accordion-up {',
    '    from { height: var(--radix-accordion-content-height); }',
    '    to { height: 0; }',
    '  }',
    '}',
    '',
    '/* Désigner une ligne qu’on vient d’atteindre par la recherche.',
    " * Le fond tient d'abord, puis s'efface : un fondu qui commence tout de suite",
    " * se rate quand l'œil arrive après le défilement. Le libellé se souligne en",
    ' * même temps — le fond dit « ici », le trait dit « ce champ-là ».',
    ' * Le trait est posé en permanence en transparent et n’anime que sa couleur :',
    ' * une text-decoration qui apparaîtrait d’un coup ferait sauter la ligne de',
    ' * base sur certains navigateurs. */',
    '@theme {',
    `  --animate-repere: repere 3200ms ease-out;`,
    `  --animate-repere-libelle: repere-libelle 3200ms ease-out;`,
    '',
    '  @keyframes repere {',
    `    0%, 38% { background-color: ${colors.infoBg}; }`,
    '    100% { background-color: transparent; }',
    '  }',
    '  @keyframes repere-libelle {',
    `    0%, 38% { text-decoration-color: ${colors.primary}; color: ${colors.onInfoBg}; }`,
    `    100% { text-decoration-color: transparent; color: ${colors.textMuted}; }`,
    '  }',
    '}',
    '',
    '/* Un panneau qui entre par le bord — la primitive Radix `Dialog` attend une',
    " * vraie animation pour retarder le démontage : une simple `transition` ferait",
    ' * disparaître le panneau d’un coup à la fermeture. */',
    '@theme {',
    '  --animate-voile-entree: voile-entree 200ms ease-out;',
    '  --animate-voile-sortie: voile-sortie 200ms ease-in;',
    '  --animate-tiroir-entree: tiroir-entree 260ms cubic-bezier(0.32, 0.72, 0, 1);',
    '  --animate-tiroir-sortie: tiroir-sortie 200ms ease-in;',
    '',
    '  @keyframes voile-entree { from { opacity: 0; } to { opacity: 1; } }',
    '  @keyframes voile-sortie { from { opacity: 1; } to { opacity: 0; } }',
    '  @keyframes tiroir-entree {',
    '    from { transform: translateX(100%); }',
    '    to { transform: translateX(0); }',
    '  }',
    '  @keyframes tiroir-sortie {',
    '    from { transform: translateX(0); }',
    '    to { transform: translateX(100%); }',
    '  }',
    '}',
    '',
    '/* Mouvement réduit : le repère ne clignote pas, il tient plus longtemps puis',
    ' * s’efface. Le supprimer laisserait sans réponse la question « où suis-je ? ». */',
    '@media (prefers-reduced-motion: reduce) {',
    '  @theme {',
    '    @keyframes repere {',
    `      0%, 80% { background-color: ${colors.infoBg}; }`,
    '      100% { background-color: transparent; }',
    '    }',
    '    @keyframes repere-libelle {',
    `      0%, 80% { text-decoration-color: ${colors.primary}; color: ${colors.onInfoBg}; }`,
    `      100% { text-decoration-color: transparent; color: ${colors.textMuted}; }`,
    '    }',
    '  }',
    '}',
    '',
    '/* LE FOCUS CLAVIER, UN SEUL (audit design du 11/10/2026, A5-16 : trente',
    ' * éléments en contour décalé, vingt-six en anneau collé, trois en bordure).',
    ' * Un contour de 2 px, décalé de 2 px, à la couleur d\u2019action, comme Geist.',
    ' * `focus-ring` sur un élément qui reçoit le focus, `focus-ring-within` sur',
    ' * l\u2019étiquette qui enveloppe son champ. Pas d\u2019anneau sur un focus rendu après un',
    ' * clic (`data-focus-rendu`, posé par `_lib/modalite`). */',
    '@utility focus-ring {',
    '  outline: none;',
    '  &:focus-visible:not([data-focus-rendu]) {',
    `    outline: 1.5px solid var(--arq-focus-ring, ${colors.primary});`,
    '    outline-offset: 2px;',
    '  }',
    '}',
    // Visible quand le champ l'est : au clavier seulement pour un bouton ou un fichier (12/11/2026).
    '@utility focus-ring-within {',
    '  &:has(:focus-visible:not([data-focus-rendu])) {',
    `    outline: 1.5px solid var(--arq-focus-ring, ${colors.primary});`,
    '    outline-offset: 2px;',
    '  }',
    '}',
    '/* Posé sur la barre de navigation marine (14/12/2026) : tout `focus-ring` dedans prend',
    ' * `navFocus`, le bleu d\u2019action n\u2019y faisant que 2,15. Un menu ouvert depuis la barre',
    ' * se rend dans un portail, hors d\u2019elle, et garde le bleu. */',
    '@utility focus-ring-nav {',
    `  --arq-focus-ring: ${colors.navFocus};`,
    '}',
    '',
    '/* Le relief du bouton principal (`relief` de src/elevation.ts), à poser à côté du `bg-…` de même',
    ' * nom. Il se déduit de la couleur en vigueur : un portail client garde la sienne, et règle les',
    ' * parts de blanc (`--arq-relief-…`) quand sa couleur ne supporte pas celles d\u2019Arquos. */',
    ...reliefUtility('primary'),
    ...reliefUtility('brand'),
    '',
    '/* Le bouton qui détruit : la même forme, en rouge. */',
    ...reliefDangerUtility(),
    '',
    '/* Le bouton blanc et ce qui se dessine comme lui. Le dégradé seul : le contour reste',
    ' * `shadow-control`, qu\u2019un fond d\u2019état posé après (`bg-info-bg`) ne doit pas emporter. */',
    ...gradientUtility('outline', [reliefOutline.top, reliefOutline.bottom], [reliefOutline.topHover, reliefOutline.bottomHover]),
    '',
    '/* Le bouton bleu pâle. */',
    ...gradientUtility(
      'secondary',
      [`color-mix(in srgb, white ${pct(reliefSecondary.top)}, var(--color-secondary))`, 'var(--color-secondary)'],
      [`color-mix(in srgb, white ${pct(reliefSecondary.topHover)}, var(--color-secondary))`, 'var(--color-secondary)'],
      `inset 0 0 0 1px color-mix(in srgb, var(--color-primary) ${pct(reliefSecondary.edge)}, var(--color-secondary)), ${reliefDrop}`,
    ),
    '',
  ].join('\n');
}

function pct(part) {
  return `${Math.round(part * 100)}%`;
}

/** Un utilitaire `relief-<nom>` : un dégradé au repos, un au survol, une ombre s'il en porte une. */
function gradientUtility(name, rest, hover, boxShadow) {
  return [
    `@utility relief-${name} {`,
    `  background-image: linear-gradient(${rest.join(', ')});`,
    ...(boxShadow ? [`  box-shadow: ${boxShadow};`] : []),
    '  @media (hover: hover) {',
    '    &:hover {',
    `      background-image: linear-gradient(${hover.join(', ')});`,
    '    }',
    '  }',
    '}',
  ];
}

function reliefDangerUtility() {
  const color = 'var(--color-destructive)';
  const mix = (encre, part) => `color-mix(in srgb, ${encre} ${pct(part)}, ${color})`;
  return gradientUtility(
    'destructive',
    [mix('white', reliefDanger.top), mix('black', reliefDanger.bottom)],
    [mix('white', reliefDanger.topHover), color],
    `inset 0 0 0 1px ${mix('black', reliefDanger.edge)}, inset 0 2px ${mix('white', reliefDanger.light)}, ${reliefDrop}`,
  );
}

/** L'utilitaire `relief-<nom>` : dégradé, filet, trait clair et ombre, survol compris. */
function reliefUtility(name) {
  const color = `var(--color-${name})`;
  const veil = (token, part) => `color-mix(in srgb, white var(--arq-relief-${token}, ${pct(part)}), ${color})`;
  return [
    `@utility relief-${name} {`,
    `  background-image: linear-gradient(${veil('top', relief.top)}, ${color});`,
    `  box-shadow: inset 0 0 0 1px color-mix(in srgb, black ${pct(relief.edge)}, ${color}), ` +
      `inset 0 2px color-mix(in srgb, white ${pct(relief.light)}, ${color}), var(--arq-relief-drop, ${reliefDrop});`,
    '  @media (hover: hover) {',
    '    &:hover {',
    `      background-image: linear-gradient(${veil('top-hover', relief.topHover)}, ${veil('bottom-hover', relief.bottomHover)});`,
    '    }',
    '  }',
    '}',
  ];
}

// --------------------------------------------------------------- write

const outputs = [
  ['tokens.css', buildCss()],
  ['tokens.tailwind.css', buildTailwind()],
  ['tokens.json', JSON.stringify(buildJson(), null, 2) + '\n'],
];

// `--check` ne réécrit rien et sort en erreur si `dist/` a divergé de `src/`.
// C'est ce que lance la CI : impossible de merger une modif de token sans avoir
// régénéré les formats dérivés.
if (process.argv.includes('--check')) {
  const stale = outputs.filter(([name, content]) => {
    const path = join(DIST, name);
    return !existsSync(path) || readFileSync(path, 'utf8') !== content;
  });

  if (stale.length > 0) {
    console.error(
      `✗ dist/ n'est pas à jour : ${stale.map(([n]) => n).join(', ')}\n` +
        '  Lance `npm run build` et committe le résultat.',
    );
    process.exit(1);
  }
  console.log('✓ dist/ est à jour avec src/');
} else {
  mkdirSync(DIST, { recursive: true });
  for (const [name, content] of outputs) {
    writeFileSync(join(DIST, name), content);
    console.log(`✓ dist/${name}  (${content.split('\n').length} lignes)`);
  }
}
