'use client';

import * as React from 'react';

import { cn } from '../_lib/cn';
import { BLINK, EYES, EYE_R, EYE_Y, FILLED_PATH, FROM_256, GLYPH, SEARCH } from './geometry';

/*
  Le VISAGE de l'assistant (Louis, 30/12/2026, ticket 1246t8zc0bx) : un rond bleu, deux yeux blancs. Il cligne, suit la
  souris et ce qu'on écrit, et cherche des yeux quand il réfléchit. `FaceGlyph` est le même en icône à deux tons, dans la
  couleur de ses voisines, et il est immobile : seul un grand visage bouge (Louis, 30/12/2026, ticket 1246t8zc10d).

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

/** Les deux yeux : ils suivent, clignent, et cherchent quand l'assistant réfléchit. */
function Eyes({ xs, y, r, className, immobile, thinking = false }: { xs: readonly number[]; y: number; r: number; className: string; immobile: boolean; thinking?: boolean }) {
  const regard = React.useRef<SVGGElement>(null);
  React.useEffect(() => {
    if (immobile || thinking || !regard.current) return;
    return watch(regard.current);
  }, [immobile, thinking]);
  return (
    <g ref={regard} className="transition-transform duration-(--arq-duration-normal) ease-out">
      <g>
        {thinking && !immobile ? (
          <animateTransform attributeName="transform" type="translate" dur={`${SEARCH.duration}ms`} {...enBoucle}
            values={SEARCH.x.map((x, i) => `${x} ${SEARCH.y[i]}`).join(';')} keyTimes={SEARCH.at.join(';')} />
        ) : null}
        {xs.map((x) => (
          <ellipse key={x} cx={x} cy={y} rx={r} ry={r} className={className}>
            {immobile ? null : (
              <animate attributeName="ry" dur={`${BLINK.duration}ms`} {...enBoucle}
                values={BLINK.open.map((o) => (r * o).toFixed(2)).join(';')} keyTimes={BLINK.at.join(';')} />
            )}
          </ellipse>
        ))}
      </g>
    </g>
  );
}

type Dessin = Omit<React.SVGProps<SVGSVGElement>, 'role' | 'ref' | 'width' | 'height'>;

export interface FaceProps extends Dessin {
  /** Côté en pixels. Défaut 24. */
  size?: number | string;
  /** L'assistant travaille : il cherche des yeux. */
  thinking?: boolean;
  /** Immobile tant qu'il ne réfléchit pas : un petit visage, à côté d'un texte. */
  still?: boolean;
  /** Ce qui est annoncé au lecteur d'écran. Vide, le dessin est décoratif. */
  label?: string;
}

/** L'icône `aiAssist`. Interne au design system : un écran prend `Icon role="aiAssist"`. */
export function FaceGlyph({ size = 18, filled = false, still = true, strokeWidth = 0, stroke, ...props }: Dessin & { size?: number | string; filled?: boolean; still?: boolean }) {
  const immobile = useMoinsDeMouvement() || still || filled;
  void stroke;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" data-animated={!immobile} {...props}>
      {filled ? <path d={FILLED_PATH} fillRule="evenodd" /> : (
        <>
          <circle cx="12" cy="12" r={GLYPH.ring} opacity={GLYPH.tone} />
          <circle cx="12" cy="12" r={GLYPH.ring} fill="none" stroke="currentColor" strokeWidth={GLYPH.stroke + Number(strokeWidth) * FROM_256} />
          <Eyes xs={GLYPH.eyes} y={GLYPH.eyeY} r={GLYPH.eyeR} className="fill-current" immobile={immobile} />
        </>
      )}
    </svg>
  );
}

export function Face({ size = 24, thinking = false, still = false, label, className, ...props }: FaceProps) {
  const moins = useMoinsDeMouvement();
  const immobile = moins || (still && !thinking);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: false })}
      data-slot="face" data-animated={!immobile}
      className={cn('shrink-0', className)}
      {...props}
    >
      <circle cx="12" cy="12" r="12" className="fill-primary" />
      <Eyes xs={EYES} y={EYE_Y} r={EYE_R} className="fill-text-on-dark" immobile={immobile} thinking={thinking} />
    </svg>
  );
}
