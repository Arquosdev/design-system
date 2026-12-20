'use client';

import * as React from 'react';
import { Dialog } from 'radix-ui';

import { cn } from '../_lib/cn';
import { rendreLeFocus } from '../_lib/modalite';
import { clampPan, drawnBox, ZOOM, type Box } from './photo-viewer.logic';
import { Icon } from '../icon/icon.web';
import type { IconRole } from '../../src/icons';

export interface PhotoView {
  /** Ce que la photo montre — sert de légende ET de texte alternatif. */
  name: string;
  /** Absent = la photo n'existe pas ou n'est pas affichable. */
  url?: string;
  /** D'où elle vient : « Machinerie », « Schéma de mesure · A14 »… */
  zone?: string;
}

/**
 * Une action posée sur la photo regardée.
 *
 * La visionneuse ne sait rien faire d'autre que montrer : télécharger, ouvrir
 * ailleurs, signaler — tout cela appartient à l'écran qui l'ouvre. Il lui
 * passe donc ses actions, et elle leur rend la photo courante.
 *
 * **Trois au plus, en rangée.** La fiche écrivait d'abord « une seule, et au
 * jour où il en faudra deux, ce sera un menu » ; elle en a demandé deux le
 * 22/09/2026 — télécharger, ouvrir ailleurs — et le menu se révèle pire : il
 * cache derrière un clic deux gestes qui n'en demandent qu'un, sur un écran
 * qu'on a ouvert pour REGARDER. Deux picots parlent d'eux-mêmes. Au-delà de
 * trois, la rangée couvrirait la photo, et c'est alors que le menu gagne.
 */
export interface PhotoViewerAction {
  /**
   * Ce que l'action fait — « Agrandir », « Télécharger ».
   *
   * Le bouton n'en montre rien : il est en icône, posé sur la photo. Le
   * libellé est ce qu'un lecteur d'écran annonce et ce que l'infobulle
   * affiche. Il reste donc obligatoire : une icône seule ne se nomme pas.
   */
  label: string;
  /** Le dessin, par son rôle du vocabulaire — jamais par son nom Phosphor. */
  icon: IconRole;
  onAction: (photo: PhotoView) => void;
}

export interface PhotoViewerProps {
  photos: readonly PhotoView[];
  /** L'indice affiché. Piloté par l'appelant, pour qu'il sache où on en est. */
  index: number;
  onIndex: (index: number) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Vide ou absent = la visionneuse ne montre que la croix de fermeture. */
  actions?: readonly PhotoViewerAction[];
}

/**
 * La photo en grand, par-dessus la fiche.
 *
 * Construite sur la primitive Radix `Dialog` — la même base que le composant
 * Dialog de shadcn : elle apporte le piège à focus, la fermeture par Échap et
 * le masquage du reste de la page aux lecteurs d'écran, qu'on réécrirait mal.
 */
export function PhotoViewer({
  photos,
  index,
  onIndex,
  open,
  onOpenChange,
  actions,
}: PhotoViewerProps) {
  const nb = photos.length;
  const current = photos[index];

  // Une URL qui ne charge pas retombe sur le cadre « photo indisponible ».
  // L'icône brisée du navigateur laisserait croire à une panne du module.
  const [broken, setBroken] = React.useState<Record<string, true>>({});
  const url = current?.url && !broken[current.url] ? current.url : '';

  const deplacer = React.useCallback(
    (d: number) => nb > 1 && onIndex((index + d + nb) % nb),
    [index, nb, onIndex],
  );

  /**
   * La vignette d'où l'on vient, pour lui rendre le focus.
   *
   * Radix rend le focus à son `Dialog.Trigger` — et la visionneuse n'en a pas :
   * elle s'ouvre depuis n'importe laquelle de sept vignettes. Sans ça, le focus
   * retombe sur le corps de la page et la tabulation repart du rail.
   */
  const origin = React.useRef<HTMLElement | null>(null);

  /**
   * Où la photo est réellement dessinée dans son cadre.
   *
   * Le cadre ne colle pas à la photo, et aucune règle CSS ne l'y oblige : sa
   * largeur se calcule sur la taille naturelle de l'image, que le plafond de
   * hauteur ne corrige pas. Sur une photo debout — les trois quarts des photos
   * de relevé — le cadre reste large de toute l'image d'origine pendant qu'elle
   * s'affiche étroite, et un bouton posé dans son coin sort du cliché. Vu le
   * 21/09/2026.
   *
   * Deux écarts se cumulent, et aucun ne se devine :
   *   - l'élément est étiré par son cadre — mesuré à 760 × 801 pour une photo
   *     de 900 × 1600 le 21/09/2026 ;
   *   - `object-contain` y inscrit ensuite la photo et centre le reste.
   *
   * On mesure donc l'élément, puis on calcule ce qu'il dessine vraiment. Le
   * bouton étant en position absolue, il ne pèse sur aucun de ces calculs : la
   * mesure ne peut pas se mordre la queue.
   */
  const photoRef = React.useRef<HTMLImageElement | null>(null);
  const [box, setBox] = React.useState<Box | null>(null);

  React.useLayoutEffect(() => {
    const img = photoRef.current;
    if (!img) {
      setBox(null);
      return;
    }
    const measure = () =>
      setBox(
        drawnBox(
          { l: img.offsetLeft, t: img.offsetTop, w: img.offsetWidth, h: img.offsetHeight },
          { w: img.naturalWidth, h: img.naturalHeight },
        ),
      );
    measure();
    // La fenêtre qu'on redimensionne, la photo suivante qui n'a pas le même
    // format : deux façons de bouger. La troisième — l'image qui finit de
    // charger — passe par `onLoad`, seul moment où ses dimensions naturelles
    // deviennent connues.
    const observer = new ResizeObserver(measure);
    observer.observe(img);
    return () => observer.disconnect();
  }, [url, open]);

  /*
    **Un clic agrandit la photo là où l'on a cliqué, un glisser la déplace, un
    second clic la rend** (Louis, 28/10/2026 : lire une plaque ou une étiquette
    sans quitter la visionneuse). Une transformation CSS et non une image plus
    grande : la mise en page de la photo, et donc la mesure de `box` et la
    rangée d'actions, ne bougent pas. Le cadre rogne ce qui déborde.
  */
  const [loupe, setLoupe] = React.useState<{ ox: number; oy: number; dx: number; dy: number } | null>(null);
  const [glisse, setGlisse] = React.useState(false);
  const geste = React.useRef<{ sx: number; sy: number; dx0: number; dy0: number; bouge: boolean } | null>(null);
  // Une autre photo, ou la visionneuse refermée : on repart de la photo entière.
  React.useEffect(() => setLoupe(null), [url, open]);

  const surAppui = (e: React.PointerEvent<HTMLImageElement>) => {
    if (e.button !== 0) return;
    geste.current = { sx: e.clientX, sy: e.clientY, dx0: loupe?.dx ?? 0, dy0: loupe?.dy ?? 0, bouge: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const surGlisse = (e: React.PointerEvent<HTMLImageElement>) => {
    const g = geste.current;
    if (!g || !loupe) return;
    const mx = e.clientX - g.sx;
    const my = e.clientY - g.sy;
    // Quatre pixels de tolérance : une main qui clique bouge un peu, et ce
    // clic-là doit encore rendre la photo entière.
    if (!g.bouge && Math.hypot(mx, my) < 4) return;
    g.bouge = true;
    setGlisse(true);
    const img = e.currentTarget;
    const d = clampPan({ x: g.dx0 + mx, y: g.dy0 + my }, { w: img.offsetWidth, h: img.offsetHeight }, { x: loupe.ox, y: loupe.oy });
    setLoupe({ ...loupe, dx: d.x, dy: d.y });
  };
  const surRelache = (e: React.PointerEvent<HTMLImageElement>) => {
    const g = geste.current;
    geste.current = null;
    setGlisse(false);
    if (!g || g.bouge) return;
    if (loupe) {
      setLoupe(null);
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    setLoupe({ ox: (e.clientX - r.left) / r.width, oy: (e.clientY - r.top) / r.height, dx: 0, dy: 0 });
  };

  if (!current) return null;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-(--arq-layer-plein-ecran) bg-brand/80" />
        <Dialog.Content
          // Le titre porte le nom de la photo : c'est ce qu'un lecteur d'écran
          // doit entendre en arrivant, pas le mot « visionneuse ».
          aria-describedby={undefined}
          // Radix n'a pas encore déplacé le focus quand cet événement part :
          // `activeElement`, c'est encore la vignette cliquée.
          onOpenAutoFocus={() => {
            origin.current = document.activeElement as HTMLElement | null;
          }}
          onCloseAutoFocus={(e) => {
            // Couper la reprise de Radix — elle viserait un `Trigger` absent —
            // et rendre le focus nous-mêmes.
            e.preventDefault();
            // Le focus revient sur la vignette, sans anneau après un clic.
            rendreLeFocus(origin.current);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') deplacer(-1);
            if (e.key === 'ArrowRight') deplacer(1);
          }}
          className={cn(
            'fixed inset-0 z-(--arq-layer-plein-ecran) flex flex-col items-center justify-center gap-base p-lg',
            'outline-none',
          )}
        >
          {/* `flex-1 min-h-0` : la photo prend toute la hauteur que la légende
              lui laisse, au lieu d'un plafond fixe. Sur une photo verticale —
              cinquante-six des cinquante-sept d'un relevé — un plafond à 70 % de
              l'écran laissait une bande vide en haut et en bas pendant que la
              photo, elle, restait petite. */}
          {/*
            **Les flèches sont FIXES, aux bords de l'écran** (Louis, 02/11/2026) : posées de
            part et d'autre de la photo, elles suivaient sa largeur, et passer une série d'un
            coup demandait de courir après le bouton à chaque format. Elles sont hors de la
            rangée de la photo, ancrées au cadre plein écran, au milieu de sa hauteur.
          */}
          {nb > 1 ? (
            <>
              <Arrow direction="prec" onClick={() => deplacer(-1)} />
              <Arrow direction="suiv" onClick={() => deplacer(1)} />
            </>
          ) : null}
          <div className="flex min-h-0 max-w-full flex-1 items-center gap-base">

            {url ? (
              /* Le cadre donne au bouton un parent positionné. Il ne serre pas
                 la photo — c'est la mesure qui s'en charge, voir `box`. Et on
                 n'y touche plus : lui donner `items-center` suffit à faire
                 tomber le plafond de hauteur de la photo, qui s'affiche alors
                 en pleine taille et déborde de l'écran. */
              <div className="relative flex max-h-full min-h-0 overflow-hidden rounded-block">
                {/* eslint-disable-next-line @next/next/no-img-element -- photos
                    servies par un stockage externe, hors de l'optimiseur. */}
                <img
                  ref={photoRef}
                  src={url}
                  alt={current.name}
                  onError={() => setBroken((c) => ({ ...c, [url]: true }))}
                  onLoad={(e) =>
                    setBox(
                      drawnBox(
                        {
                          l: e.currentTarget.offsetLeft,
                          t: e.currentTarget.offsetTop,
                          w: e.currentTarget.offsetWidth,
                          h: e.currentTarget.offsetHeight,
                        },
                        { w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight },
                      ),
                    )
                  }
                  draggable={false}
                  onPointerDown={surAppui}
                  onPointerMove={surGlisse}
                  onPointerUp={surRelache}
                  onPointerCancel={() => { geste.current = null; setGlisse(false); }}
                  style={loupe ? {
                    transform: `translate(${loupe.dx}px, ${loupe.dy}px) scale(${ZOOM})`,
                    transformOrigin: `${loupe.ox * 100}% ${loupe.oy * 100}%`,
                  } : undefined}
                  data-zoom={loupe ? 'on' : 'off'}
                  // `contain` : ne rien rogner. Une photo de plaque de charge
                  // recadrée peut perdre le chiffre qu'on est venu lire.
                  className={cn(
                    'max-h-full max-w-[76vw] touch-none rounded-block object-contain select-none',
                    !glisse && 'transition-transform duration-(--arq-duration-rapide)',
                    loupe ? (glisse ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in',
                  )}
                />
                {actions?.length && box ? (
                  <ActionRow actions={actions} photo={current} corner={box} />
                ) : null}
              </div>
            ) : (
              // palette-brute-ok: plaque de remplacement posée sur le voile
              // sombre de la visionneuse. Aucune surface sémantique ne
              // convient — `bgMuted` disparaîtrait, `border` n'est pas un fond.
              // valeur-en-dur-ok: une case sans photo sur le fond sombre ; aucun jeton de surface ne s'y lit
              <div className="flex h-full max-h-[500px] w-[76vw] max-w-[760px] items-center justify-center rounded-block bg-grey-200 px-lg text-center text-body text-text-muted">
                Photo indisponible — {current.name}
              </div>
            )}

          </div>

          <div className="max-w-[76vw] shrink-0 text-center text-text-on-dark">
            <Dialog.Title className="text-subhead font-semibold text-pretty">
              {current.name}
            </Dialog.Title>
            <p className="mt-xxs text-small opacity-75">
              {nb > 1 ? `${index + 1}/${nb}` : null}
              {nb > 1 && current.zone ? ' · ' : null}
              {current.zone}
            </p>
          </div>

          <Dialog.Close
            aria-label="Fermer"
            className={cn(
              /* `--arq-control-md` et non `36px` : c'était la septième écriture du même
                 nombre, et `src/control.ts` la nomme depuis. */
              'absolute top-base right-lg size-(--arq-control-md) rounded-control bg-white/15 text-body text-text-on-dark',
              'outline-none hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-white',
            )}
          >
            ✕
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/**
 * Les actions, posées dans le coin de la photo.
 *
 * Sur la photo et non dans l'en-tête : c'est l'objet qu'elles visent, et les
 * lire là évite de chercher le rapport entre un bouton lointain et ce qu'on
 * regarde. En bas à droite, parce qu'une photo de relevé porte son sujet au
 * centre et ses mentions en haut.
 *
 * Un fond plein, pas le blanc translucide des flèches : celles-ci se détachent
 * du voile sombre, ceux-ci se posent sur une photo dont on ne sait rien — du
 * ciel blanc comme une armoire noire.
 *
 * La rangée est ancrée par son coin bas-droit, donc elle POUSSE vers la
 * gauche : ajouter une action ne déplace pas celles qui étaient déjà là, et
 * l'œil qui a appris où cliquer ne le réapprend pas.
 *
 * Elles ne ferment pas la visionneuse : c'est à l'appelant de décider si son
 * action l'emporte sur ce qu'on était en train de regarder.
 */
function ActionRow({
  actions,
  photo,
  corner,
}: {
  actions: readonly PhotoViewerAction[];
  photo: PhotoView;
  /** La boîte dessinée par la photo, dans le cadre — mesurée, pas déduite. */
  corner: Box;
}) {
  return (
    <div
      // Le coin bas-droit de la photo, puis on rentre la rangée à l'intérieur
      // d'une marge — la translation garde l'espacement en token.
      style={{ left: corner.l + corner.w, top: corner.t + corner.h }}
      className={cn(
        'absolute flex gap-sm',
        '-translate-x-[calc(100%+var(--spacing-sm))] -translate-y-[calc(100%+var(--spacing-sm))]',
      )}
    >
      {actions.map((action) => (
        <button
          key={action.label}
          type="button"
          onClick={() => action.onAction(photo)}
          aria-label={action.label}
          title={action.label}
          className={cn(
            'grid size-3xl place-items-center',
            // Blanc et marine en dur, comme les flèches et la croix : la
            // visionneuse est toujours sur voile sombre, elle ne suit pas le
            // thème de la page. `bg-bg` aurait viré au sombre la nuit, et le
            // bouton se serait perdu sur une photo d'armoire.
            'rounded-full bg-white text-brand shadow-pop',
            'outline-none hover:bg-white/85 focus-visible:ring-2 focus-visible:ring-white',
          )}
        >
          <Icon role={action.icon} size="lg" />
        </button>
      ))}
    </div>
  );
}

function Arrow({ direction, onClick }: { direction: 'prec' | 'suiv'; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === 'prec' ? 'Photo précédente' : 'Photo suivante'}
      className={cn(
        // valeur-en-dur-ok: empilement local, les flèches au-dessus de la photo
        'absolute top-1/2 z-10 size-[calc(var(--spacing-3xl)+var(--spacing-xs))] -translate-y-1/2 rounded-control bg-white/15 text-subhead text-text-on-dark',
        'outline-none hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-white',
        direction === 'prec' ? 'left-sm sm:left-lg' : 'right-sm sm:right-lg',
      )}
    >
      {direction === 'prec' ? '‹' : '›'}
    </button>
  );
}
