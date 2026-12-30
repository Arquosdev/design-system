'use client';

import * as React from 'react';

import { cn } from '../_lib/cn';
import { BLINK, EYES, EYE_R, EYE_Y, SEARCH, STILL_PATH } from './geometry';

/*
  Le VISAGE de l'assistant (Louis, 30/12/2026, ticket 1246t8zc0bx) : un rond bleu, deux yeux blancs. Il cligne, suit la
  souris et ce qu'on écrit, et cherche des yeux quand il réfléchit. `still` : immobile et dans la couleur de ses voisines,
  pour une barre de navigation, où un rond bleu se perdait sur le marine.

  Le clignement et la recherche sont en SMIL, dans le dessin : aucune feuille de style à déclarer chez qui le pose. Quand
  le système demande moins de mouvement, il est immobile.
*/

/** Jusqu'où vont les yeux, en unités de la grille, et à quelle distance (px) ils y sont. */
const REACH = 2.6;
const FAR = 220;

const faces = new Set<SVGGElement>();
const target = { x: 0, y: 0, frame: 0 };
function look() {
  target.frame = 0;
  // Toutes les places d'abord, les regards ensuite : une seule mise en page.
  const places = [...faces].map((g) => [g, g.ownerSVGElement!.getBoundingClientRect()] as const);
  for (const [g, r] of places) {
    if (!r.width) continue;
    const dx = target.x - (r.x + r.width / 2);
    const dy = target.y - (r.y + r.height / 2);
    const d = Math.hypot(dx, dy) || 1;
    const k = REACH * Math.min(1, d / FAR);
    g.style.transform = `translate(${((dx / d) * k).toFixed(2)}px, ${((dy / d) * k * 0.8).toFixed(2)}px)`;
  }
}
function lookAt(x: number, y: number) {
  target.x = x;
  target.y = y;
  if (!target.frame) target.frame = requestAnimationFrame(look);
}
const onMove = (e: PointerEvent) => lookAt(e.clientX, e.clientY);
/** On écrit : il suit le texte, de gauche à droite. */
const onType = (e: Event) => {
  const t = e.target;
  if (!(t instanceof HTMLTextAreaElement || t instanceof HTMLInputElement)) return;
  const r = t.getBoundingClientRect();
  lookAt(r.x + Math.min(r.width, 12 + (t.value.length % 90) * 8), r.y + r.height / 2);
};
function watch(g: SVGGElement) {
  if (!faces.size) {
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('input', onType, true);
  }
  faces.add(g);
  return () => {
    faces.delete(g);
    g.style.transform = '';
    if (faces.size) return;
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('input', onType, true);
  };
}

const MOINS = '(prefers-reduced-motion: reduce)';
const suivreLeReglage = (f: () => void) => {
  const m = window.matchMedia(MOINS);
  m.addEventListener('change', f);
  return () => m.removeEventListener('change', f);
};
const useMoinsDeMouvement = () => React.useSyncExternalStore(suivreLeReglage, () => window.matchMedia(MOINS).matches, () => true);

const enBoucle = { repeatCount: 'indefinite' } as const;

export interface FaceProps extends Omit<React.SVGProps<SVGSVGElement>, 'role' | 'ref' | 'width' | 'height'> {
  /** Côté en pixels. Défaut 24. */
  size?: number | string;
  /** L'assistant travaille : il cherche des yeux. */
  thinking?: boolean;
  /** Immobile, dans la couleur du texte. Réservé aux barres de navigation. */
  still?: boolean;
  /** Ce qui est annoncé au lecteur d'écran. Vide, le dessin est décoratif. */
  label?: string;
}

export function Face({ size = 24, thinking = false, still = false, label, className, ...props }: FaceProps) {
  const immobile = useMoinsDeMouvement() || still;
  const regard = React.useRef<SVGGElement>(null);
  React.useEffect(() => {
    if (immobile || thinking || !regard.current) return;
    return watch(regard.current);
  }, [immobile, thinking]);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: false })}
      data-slot="face" data-animated={!immobile}
      className={cn('shrink-0', className)}
      {...props}
    >
      {still ? <path d={STILL_PATH} fill="currentColor" fillRule="evenodd" /> : <>
      <circle cx="12" cy="12" r="12" className="fill-primary" />
      <g ref={regard} className="transition-transform duration-(--arq-duration-normal) ease-out">
        <g>
          {thinking && !immobile ? (
            <animateTransform attributeName="transform" type="translate" dur={`${SEARCH.duration}ms`} {...enBoucle}
              values={SEARCH.x.map((x, i) => `${x} ${SEARCH.y[i]}`).join(';')} keyTimes={SEARCH.at.join(';')} />
          ) : null}
          {EYES.map((x) => (
            <ellipse key={x} cx={x} cy={EYE_Y} rx={EYE_R} ry={EYE_R} className="fill-text-on-dark">
              {immobile ? null : (
                <animate attributeName="ry" dur={`${BLINK.duration}ms`} {...enBoucle}
                  values={BLINK.open.map((o) => (EYE_R * o).toFixed(2)).join(';')} keyTimes={BLINK.at.join(';')} />
              )}
            </ellipse>
          ))}
        </g>
      </g>
      </>}
    </svg>
  );
}
