'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';

import { cn } from '../_lib/cn';
import { heatLevel, niceScale, ratio, shares, shorten, stackTotal, toneOf, type SeriesTone } from './chart.logic';

/*
  LES GRAPHIQUES DU TABLEAU DE BORD (décision 0160 de la web, ticket 1246t8z6ytj).

  Une règle tient toute la famille : CHAQUE MARQUE EST UN LIEN. Une barre, un
  segment de barre empilée, une part, une case, une ligne de classement, un
  point de courbe, une entrée de légende : tout ce qui porte un chiffre s'ouvre
  sur ce qu'il compte (la demande d'Hubert, ABH). Le composant ne sait rien des
  listes : l'application lui passe un `href` par marque, et `linkAs` (le `Link`
  de Next) pour naviguer sans recharger.

  Une marque se lit au clavier (un vrai lien, au focus visible), au lecteur
  d'écran (son `aria-label` dit tout : « Mars 2026 · Otis : 14 pannes ») et à la
  souris (une bulle dit le chiffre et « Ouvrir les 14 … »).

  Les barres sont en HTML, la courbe en SVG : une barre HTML garde son texte net
  et sa largeur fluide sans déformer de `viewBox`, et un lien HTML est focusable
  partout. Les couleurs sont des jetons (`chart1` à `chart6`).
*/

export interface ChartCategory {
  key: string;
  label: string;
  /** La liste de toute la catégorie (un clic sur son libellé). */
  href?: string | null;
}

export interface ChartPoint {
  value: number | null;
  /** La valeur mise en forme, dans son unité (« 14 », « 3 h 40 », « 186 400 € »). */
  display: string;
  href?: string | null;
  /** La seconde ligne de la bulle : « Ouvrir les 14 dépannages ». */
  hint?: string;
}

export interface ChartSeries {
  key: string;
  label: string;
  href?: string | null;
  /** La teinte, quand le rang ne doit pas la choisir : `chart6`, le gris, pour « Non renseigné ». */
  tone?: SeriesTone;
  /** Un point par catégorie, dans l'ordre des catégories. */
  points: ChartPoint[];
}

export interface ChartComparison {
  /** Ce qu'est la comparaison : « N-1 », « la période d’avant ». */
  label: string;
  values: (number | null)[];
  displays: string[];
}

type LinkProps = { linkAs?: React.ElementType };

const FILL: Record<SeriesTone, string> = {
  chart1: 'bg-chart1', chart2: 'bg-chart2', chart3: 'bg-chart3', chart4: 'bg-chart4', chart5: 'bg-chart5', chart6: 'bg-chart6',
};
const STROKE: Record<SeriesTone, string> = {
  chart1: 'stroke-chart1', chart2: 'stroke-chart2', chart3: 'stroke-chart3', chart4: 'stroke-chart4', chart5: 'stroke-chart5', chart6: 'stroke-chart6',
};

// ---------------------------------------------------------------------------
// La bulle, partagée
// ---------------------------------------------------------------------------

type Bulle = { x: number; y: number; dessous: boolean; title: string; lines: string[] } | null;

/*
  La bulle se pose AU-DESSUS DE LA PAGE (un portail, en position fixe), comme la bulle d'info :
  dessinée dans le graphique, elle était coupée par la carte ou la zone qui défile autour (Louis,
  03/12/2026, la barre du haut d'un classement). Et elle prend son dessin : gris sombre, texte clair.
  Trop près du haut de l'écran, elle passe sous la marque.
*/
function useBulle() {
  const ref = React.useRef<HTMLDivElement>(null);
  const [bulle, setBulle] = React.useState<Bulle>(null);
  const montrer = React.useCallback((e: React.SyntheticEvent<HTMLElement>, title: string, lines: string[]) => {
    const cible = e.currentTarget.getBoundingClientRect();
    const dessous = cible.top < 64;
    setBulle({ x: cible.left + cible.width / 2, y: dessous ? cible.bottom + 6 : cible.top - 6, dessous, title, lines });
  }, []);
  const cacher = React.useCallback(() => setBulle(null), []);
  // Une bulle fixe ne suit pas la page : elle part dès que quelque chose défile.
  React.useEffect(() => {
    if (!bulle) return;
    window.addEventListener('scroll', cacher, true);
    return () => window.removeEventListener('scroll', cacher, true);
  }, [bulle, cacher]);
  const vue = bulle && typeof document !== 'undefined' ? createPortal(
    <div
      role="presentation"
      className={cn(
        'pointer-events-none fixed z-(--arq-layer-flottant) -translate-x-1/2 rounded-control bg-text px-sm py-[calc(var(--spacing-xs)+var(--spacing-xxs))] text-bg shadow-pop',
        !bulle.dessous && '-translate-y-full',
      )}
      style={{ left: bulle.x, top: bulle.y }}
    >
      <div className="whitespace-nowrap text-caption-bold">{bulle.title}</div>
      {bulle.lines.map((l) => <div key={l} className="whitespace-nowrap text-caption opacity-80">{l}</div>)}
    </div>,
    document.body,
  ) : null;
  return { ref, montrer, cacher, vue };
}

/** Une marque : un lien quand elle a où mener, sinon un simple élément. */
function Marque({
  href, linkAs, label, title, lines, montrer, cacher, className, style, children,
}: {
  href?: string | null; linkAs?: React.ElementType; label: string; title: string; lines: string[];
  montrer: (e: React.SyntheticEvent<HTMLElement>, t: string, l: string[]) => void; cacher: () => void;
  className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}) {
  const Element: React.ElementType = href ? linkAs ?? 'a' : 'span';
  return (
    <Element
      {...(href ? { href } : { role: 'img' })}
      aria-label={label}
      data-hint={lines.length ? lines.join(' · ') : undefined}
      className={cn(href && 'cursor-pointer focus-ring hover:brightness-110', className)}
      style={style}
      onMouseEnter={(e: React.MouseEvent<HTMLElement>) => montrer(e, title, lines)}
      onMouseLeave={cacher}
      onFocus={(e: React.FocusEvent<HTMLElement>) => montrer(e, title, lines)}
      onBlur={cacher}
    >
      {children}
    </Element>
  );
}

const lignesDe = (p: ChartPoint) => (p.hint ? [p.hint] : []);

/** La teinte d'une série : la sienne, sinon son rang ; une série seule prend le bleu. */
const teinte = (s: { tone?: SeriesTone }, rang: number, plusieurs = true) => s.tone ?? toneOf(plusieurs ? rang : 1);

// ---------------------------------------------------------------------------
// La légende
// ---------------------------------------------------------------------------

export interface ChartLegendProps extends LinkProps {
  series: readonly Pick<ChartSeries, 'key' | 'label' | 'href' | 'tone'>[];
  comparison?: string;
  /** Les séries que la limite a laissées de côté. */
  hidden?: number;
  className?: string;
}

export function ChartLegend({ series, comparison, hidden, linkAs, className }: ChartLegendProps) {
  const Lien = linkAs ?? 'a';
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-base gap-y-xs text-caption text-text-muted', className)}>
      {series.map((s, i) => {
        const contenu = (
          <>
            <span aria-hidden className={cn('size-2.5 shrink-0 rounded-sm', FILL[teinte(s, i)])} />
            {s.label}
          </>
        );
        return (
          <li key={s.key}>
            {s.href
              ? <Lien href={s.href} className="inline-flex items-center gap-xs rounded-sm hover:text-text focus-ring">{contenu}</Lien>
              : <span className="inline-flex items-center gap-xs">{contenu}</span>}
          </li>
        );
      })}
      {comparison ? (
        <li className="inline-flex items-center gap-xs">
          <span aria-hidden className="h-0 w-3 border-t-2 border-dashed border-chart-comparison" />
          {comparison}
        </li>
      ) : null}
      {hidden ? <li>+ {hidden} autre{hidden > 1 ? 's' : ''}</li> : null}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// Les barres
// ---------------------------------------------------------------------------

export interface ChartBarsProps extends LinkProps {
  categories: readonly ChartCategory[];
  series: readonly ChartSeries[];
  /** `vertical` : des colonnes ; `horizontal` : des barres couchées, le libellé à gauche. */
  orientation?: 'vertical' | 'horizontal';
  /**
   * Barres couchées seulement : elles occupent la hauteur de leur conteneur, plus épaisses, au lieu
   * de rester tassées en haut d'une carte étirée à la hauteur de sa voisine (Louis, 01/12/2026).
   */
  fill?: boolean;
  /** Les séries empilées (sinon côte à côte). */
  stacked?: boolean;
  comparison?: ChartComparison | null;
  /** La mise en forme d'une graduation. */
  formatTick?: (value: number) => string;
  /**
   * La hauteur de la zone de tracé, en pixels (colonnes seulement), ou `fill` : le graphique occupe
   * la hauteur de son conteneur, comme un panneau de Grafana ou de Metabase qu'on agrandit.
   */
  height?: number | 'fill';
  /** Ce que montre le graphique, pour le lecteur d'écran. */
  ariaLabel: string;
  className?: string;
}

/**
 * `height="fill"` : la rangée du tracé prend ce qui reste, celle des libellés sa hauteur. Jamais
 * moins de 6 rem de tracé : en deçà, deux graduations se chevauchent, et c'est le conteneur qui
 * défile plutôt.
 */
const REMPLIR = 'min-h-0 flex-1 grid-rows-[minmax(6rem,1fr)_auto]';
const rempli = (h: number | 'fill') => h === 'fill';

export function ChartBars({
  categories, series, orientation = 'vertical', fill = false, stacked = series.length > 1, comparison, formatTick = (v) => v.toLocaleString('fr-FR'),
  height = 200, ariaLabel, linkAs, className,
}: ChartBarsProps) {
  const { ref, montrer, cacher, vue } = useBulle();
  const sommes = categories.map((_, i) => (stacked ? stackTotal(series.map((s) => s.points[i]?.value ?? null)) : Math.max(0, ...series.map((s) => s.points[i]?.value ?? 0))));
  const plancher = Math.min(0, ...series.flatMap((s) => s.points.map((p) => p.value ?? 0)));
  const echelle = niceScale(Math.max(0, ...sommes, ...(comparison?.values.map((v) => v ?? 0) ?? [])), plancher);
  const plusieurs = series.length > 1;

  const titreDe = (c: ChartCategory, s: ChartSeries) => (plusieurs ? `${c.label} · ${s.label}` : c.label);

  if (orientation === 'horizontal') {
    const Lien = linkAs ?? 'a';
    return (
      <div ref={ref} role="figure" aria-label={ariaLabel} className={cn('relative flex flex-col gap-xs', fill && 'max-h-80 flex-1 justify-evenly gap-sm', className)}>
        {categories.map((c, i) => {
          const total = sommes[i];
          return (
            <div key={c.key} className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)_auto] items-center gap-sm text-description">
              {c.href ? (
                <Lien href={c.href} className="truncate text-text-muted hover:text-text focus-ring rounded-sm" title={c.label}>{c.label}</Lien>
              ) : <span className="truncate text-text-muted" title={c.label}>{c.label}</span>}
              <span className={cn('relative flex overflow-hidden rounded-sm bg-bg-muted', fill ? 'h-5' : 'h-3')}>
                {series.map((s, j) => {
                  const p = s.points[i];
                  const v = Math.max(0, p?.value ?? 0);
                  if (!p || v <= 0) return null;
                  return (
                    <Marque key={s.key} href={p.href} linkAs={linkAs} label={`${titreDe(c, s)} : ${p.display}`} title={`${titreDe(c, s)} : ${p.display}`} lines={lignesDe(p)}
                      montrer={montrer} cacher={cacher} className={cn('h-full', FILL[teinte(s, j, plusieurs)])}
                      style={{ width: `${ratio(v, echelle) * 100}%` }} />
                  );
                })}
                {comparison && comparison.values[i] !== null ? (
                  <span aria-hidden className="absolute inset-y-0 w-0.5 bg-chart-comparison" style={{ left: `${ratio(comparison.values[i] ?? 0, echelle) * 100}%` }} />
                ) : null}
              </span>
              <span className="text-right tabular-nums font-medium text-text">
                {plusieurs ? formatTick(total) : series[0]?.points[i]?.display}
              </span>
            </div>
          );
        })}
        {vue}
      </div>
    );
  }

  const zero = ratio(0, echelle);
  const remplit = rempli(height);
  return (
    <div ref={ref} role="figure" aria-label={ariaLabel} className={cn('relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-sm pt-sm', remplit && REMPLIR, className)}>
      {/* L'axe des valeurs, et ses graduations en filets doux. */}
      <div className="relative text-right text-caption tabular-nums text-text-muted" style={remplit ? undefined : { height }} aria-hidden>
        {/* Les graduations sont posées en absolu : sans ce gabarit invisible, la colonne de l'axe
            n'aurait aucune largeur et « 150 000 € » déborderait de la carte (Louis, 01/12/2026). */}
        <span className="invisible flex h-0 flex-col overflow-hidden whitespace-nowrap">{echelle.ticks.map((t) => <span key={t}>{formatTick(t)}</span>)}</span>
        {echelle.ticks.map((t) => (
          <span key={t} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ bottom: `${ratio(t, echelle) * 100}%`, transform: 'translateY(50%)' }}>{formatTick(t)}</span>
        ))}
      </div>
      <div className="relative" style={remplit ? undefined : { height }}>
        {echelle.ticks.map((t) => (
          <span key={t} aria-hidden className="absolute inset-x-0 border-t border-chart-grid" style={{ bottom: `${ratio(t, echelle) * 100}%` }} />
        ))}
        <div className="absolute inset-0 flex items-stretch gap-[min(8px,2%)] px-xs">
          {categories.map((c, i) => (
            <div key={c.key} className="relative flex min-w-0 flex-1 items-end justify-center gap-px">
              {comparison && comparison.values[i] !== null ? (
                <span aria-hidden className="absolute inset-x-[20%] border-t-2 border-dashed border-chart-comparison" style={{ bottom: `${ratio(comparison.values[i] ?? 0, echelle) * 100}%` }} />
              ) : null}
              {stacked ? (
                <span className="flex h-full w-full max-w-12 flex-col-reverse" style={{ paddingBottom: `${zero * 100}%` }}>
                  {series.map((s, j) => {
                    const p = s.points[i];
                    const v = Math.max(0, p?.value ?? 0);
                    if (!p || v <= 0) return null;
                    return (
                      <Marque key={s.key} href={p.href} linkAs={linkAs} label={`${titreDe(c, s)} : ${p.display}`} title={`${titreDe(c, s)} : ${p.display}`} lines={lignesDe(p)}
                        montrer={montrer} cacher={cacher} className={cn('block w-full first:rounded-b-none last:rounded-t-sm', FILL[teinte(s, j, plusieurs)])}
                        style={{ height: `${(ratio(v, echelle) - zero) * 100}%` }} />
                    );
                  })}
                </span>
              ) : series.map((s, j) => {
                const p = s.points[i];
                const v = p?.value ?? 0;
                if (!p) return null;
                const haut = v >= 0;
                return (
                  <span key={s.key} className="relative h-full w-full max-w-12">
                    <Marque href={p.href} linkAs={linkAs} label={`${titreDe(c, s)} : ${p.display}`} title={`${titreDe(c, s)} : ${p.display}`} lines={lignesDe(p)}
                      montrer={montrer} cacher={cacher}
                      className={cn('absolute inset-x-0 block', haut ? 'rounded-t-sm' : 'rounded-b-sm', FILL[teinte(s, j, plusieurs)])}
                      style={haut
                        ? { bottom: `${zero * 100}%`, height: `max(${v > 0 ? 2 : 0}px, ${(ratio(v, echelle) - zero) * 100}%)` }
                        : { top: `${(1 - zero) * 100}%`, height: `${(zero - ratio(v, echelle)) * 100}%` }} />
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <span />
      <div className="flex gap-[min(8px,2%)] px-xs pt-xs" aria-hidden>
        {categories.map((c) => (
          <span key={c.key} className="min-w-0 flex-1 truncate text-center text-caption text-text-muted" title={c.label}>
            {/* Un mois court (« sept. 26 ») se lit en entier : c'est la largeur, par `truncate`, qui coupe
                quand il le faut, pas un plafond fixe (Louis, 01/12/2026 : « déc… » sur un écran large). */}
            {shorten(c.label, categories.length > 8 ? 9 : 14)}
          </span>
        ))}
      </div>
      {vue}
    </div>
  );
}

// ---------------------------------------------------------------------------
// La courbe
// ---------------------------------------------------------------------------

export interface ChartLineProps extends LinkProps {
  categories: readonly ChartCategory[];
  series: readonly ChartSeries[];
  comparison?: ChartComparison | null;
  formatTick?: (value: number) => string;
  /** La hauteur de la zone de tracé, en pixels, ou `fill` : celle de son conteneur. */
  height?: number | 'fill';
  ariaLabel: string;
  className?: string;
}

export function ChartLine({ categories, series, comparison, formatTick = (v) => v.toLocaleString('fr-FR'), height = 200, ariaLabel, linkAs, className }: ChartLineProps) {
  const { ref, montrer, cacher, vue } = useBulle();
  const valeurs = [...series.flatMap((s) => s.points.map((p) => p.value ?? 0)), ...(comparison?.values.map((v) => v ?? 0) ?? [])];
  const echelle = niceScale(Math.max(0, ...valeurs), Math.min(0, ...valeurs));
  const n = categories.length;
  const x = (i: number) => (n <= 1 ? 50 : (i / (n - 1)) * 100);
  const y = (v: number) => (1 - ratio(v, echelle)) * 100;
  const chemin = (vals: readonly (number | null)[]) => vals
    .map((v, i) => (v === null ? null : `${x(i)},${y(v)}`))
    .reduce<string[]>((acc, p, i, tous) => { if (p) acc.push(`${i === 0 || !tous[i - 1] ? 'M' : 'L'}${p}`); return acc; }, [])
    .join(' ');
  const remplit = rempli(height);
  const plusieurs = series.length > 1;
  return (
    <div ref={ref} role="figure" aria-label={ariaLabel} className={cn('relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-sm pt-sm', remplit && REMPLIR, className)}>
      <div className="relative text-right text-caption tabular-nums text-text-muted" style={remplit ? undefined : { height }} aria-hidden>
        {/* Les graduations sont posées en absolu : sans ce gabarit invisible, la colonne de l'axe
            n'aurait aucune largeur et « 150 000 € » déborderait de la carte (Louis, 01/12/2026). */}
        <span className="invisible flex h-0 flex-col overflow-hidden whitespace-nowrap">{echelle.ticks.map((t) => <span key={t}>{formatTick(t)}</span>)}</span>
        {echelle.ticks.map((t) => (
          <span key={t} className="absolute right-0 whitespace-nowrap" style={{ bottom: `${ratio(t, echelle) * 100}%`, transform: 'translateY(50%)' }}>{formatTick(t)}</span>
        ))}
      </div>
      <div className="relative mx-sm" style={remplit ? undefined : { height }}>
        {echelle.ticks.map((t) => (
          <span key={t} aria-hidden className="absolute inset-x-0 border-t border-chart-grid" style={{ bottom: `${ratio(t, echelle) * 100}%` }} />
        ))}
        <svg aria-hidden className="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
          {comparison ? (
            <path d={chemin(comparison.values)} fill="none" className="stroke-chart-comparison" strokeWidth={2} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
          ) : null}
          {series.map((s, j) => (
            <path key={s.key} d={chemin(s.points.map((p) => p.value))} fill="none" className={STROKE[teinte(s, j, plusieurs)]} strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          ))}
        </svg>
        {series.map((s, j) => s.points.map((p, i) => (p.value === null ? null : (
          <Marque key={`${s.key}-${categories[i]?.key}`} href={p.href} linkAs={linkAs}
            label={`${plusieurs ? `${categories[i]?.label} · ${s.label}` : categories[i]?.label} : ${p.display}`}
            title={`${plusieurs ? `${categories[i]?.label} · ${s.label}` : categories[i]?.label} : ${p.display}`}
            lines={[...(comparison && comparison.values[i] !== null ? [`${comparison.label} : ${comparison.displays[i]}`] : []), ...lignesDe(p)]}
            montrer={montrer} cacher={cacher}
            className={cn('absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg', FILL[teinte(s, j, plusieurs)])}
            style={{ left: `${x(i)}%`, top: `${y(p.value)}%` }} />
        ))))}
      </div>
      <span />
      <div className="relative mx-sm h-5" aria-hidden>
        {categories.map((c, i) => (n <= 12 || i % Math.ceil(n / 12) === 0 ? (
          <span key={c.key} className="absolute top-xs -translate-x-1/2 whitespace-nowrap text-caption text-text-muted" style={{ left: `${x(i)}%` }}>
            {shorten(c.label, 10)}
          </span>
        ) : null))}
      </div>
      {vue}
    </div>
  );
}

// ---------------------------------------------------------------------------
// La répartition
// ---------------------------------------------------------------------------

export interface ChartShareItem extends ChartPoint { key: string; label: string; tone?: SeriesTone }

export interface ChartShareProps extends LinkProps {
  items: readonly ChartShareItem[];
  ariaLabel: string;
  className?: string;
}

export function ChartShare({ items, ariaLabel, linkAs, className }: ChartShareProps) {
  const { ref, montrer, cacher, vue } = useBulle();
  const parts = shares(items.map((x) => x.value));
  const Lien = linkAs ?? 'a';
  return (
    <div ref={ref} role="figure" aria-label={ariaLabel} className={cn('relative flex flex-col gap-md', className)}>
      <div className="flex h-4 overflow-hidden rounded-sm bg-bg-muted">
        {items.map((x, i) => (parts[i] > 0 ? (
          <Marque key={x.key} href={x.href} linkAs={linkAs} label={`${x.label} : ${x.display} (${Math.round(parts[i])} %)`}
            title={`${x.label} : ${x.display}`} lines={[`${Math.round(parts[i])} %`, ...lignesDe(x)]}
            montrer={montrer} cacher={cacher} className={cn('h-full border-r border-bg last:border-r-0', FILL[teinte(x, i)])}
            style={{ width: `${parts[i]}%` }} />
        ) : null))}
      </div>
      <ul className="flex flex-col">
        {items.map((x, i) => {
          const contenu = (
            <>
              <span aria-hidden className={cn('size-2.5 shrink-0 rounded-sm', FILL[teinte(x, i)])} />
              <span className="min-w-0 flex-1 truncate">{x.label}</span>
              <span className="tabular-nums font-medium text-text">{x.display}</span>
              <span className="w-12 text-right tabular-nums text-text-muted">{Math.round(parts[i])} %</span>
            </>
          );
          return (
            <li key={x.key} className="border-t border-border-soft first:border-t-0">
              {x.href
                ? <Lien href={x.href} title={x.hint} data-hint={x.hint} className="flex h-8 items-center gap-sm rounded-sm px-xs text-description text-text-muted hover:bg-bg-hover focus-ring">{contenu}</Lien>
                : <span className="flex h-8 items-center gap-sm px-xs text-description text-text-muted">{contenu}</span>}
            </li>
          );
        })}
      </ul>
      {vue}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Le tableau croisé
// ---------------------------------------------------------------------------

export interface ChartPivotProps extends LinkProps {
  rows: readonly ChartCategory[];
  columns: readonly ChartCategory[];
  /** [ligne][colonne]. */
  cells: readonly (readonly ChartPoint[])[];
  /** Le total de chaque ligne, mis en forme, et son lien. */
  rowTotals?: readonly ChartPoint[];
  /** Le libellé de la colonne des lignes (« Secteur »). */
  rowHeader: string;
  ariaLabel: string;
  className?: string;
}

const CHALEUR = ['', 'bg-chart4/30', 'bg-chart4/55', 'bg-chart4/80', 'bg-chart4'] as const;

export function ChartPivot({ rows, columns, cells, rowTotals, rowHeader, ariaLabel, linkAs, className }: ChartPivotProps) {
  const max = Math.max(0, ...cells.flatMap((r) => r.map((c) => c.value ?? 0)));
  const Lien = linkAs ?? 'a';
  const contenu = (p: ChartPoint, titre: string) => p.href
    ? <Lien href={p.href} aria-label={`${titre} : ${p.display}`} title={p.hint} data-hint={p.hint} className="flex h-full items-center justify-end rounded-sm px-sm hover:underline focus-ring">{p.display}</Lien>
    : <span className="flex h-full items-center justify-end px-sm">{p.display}</span>;
  return (
    <div role="figure" aria-label={ariaLabel} className={cn('overflow-x-auto', className)}>
      <table className="w-full border-collapse text-description tabular-nums">
        <thead>
          <tr className="border-b border-border-soft text-caption font-medium text-text-muted">
            <th scope="col" className="h-8 px-sm text-left font-medium">{rowHeader}</th>
            {columns.map((c) => <th key={c.key} scope="col" className="h-8 px-sm text-right font-medium">{c.label}</th>)}
            {rowTotals ? <th scope="col" className="h-8 px-sm text-right font-medium">Total</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.key} className="border-b border-border-soft last:border-b-0">
              <th scope="row" className="h-9 px-sm text-left font-normal text-text">
                {r.href ? <Lien href={r.href} className="rounded-sm hover:underline focus-ring">{r.label}</Lien> : r.label}
              </th>
              {columns.map((c, j) => {
                const p = cells[i]?.[j] ?? { value: null, display: '—' };
                return (
                  <td key={c.key} className={cn('h-9 p-0 text-right text-text', CHALEUR[heatLevel(p.value, max)])}>
                    {contenu(p, `${r.label} · ${c.label}`)}
                  </td>
                );
              })}
              {rowTotals ? <td className="h-9 p-0 text-right font-medium text-text">{contenu(rowTotals[i] ?? { value: null, display: '—' }, `${r.label} · Total`)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Le classement
// ---------------------------------------------------------------------------

export interface ChartRankingProps extends LinkProps {
  items: readonly ChartShareItem[];
  ariaLabel: string;
  className?: string;
}

export function ChartRanking({ items, ariaLabel, linkAs, className }: ChartRankingProps) {
  const max = Math.max(0, ...items.map((x) => x.value ?? 0));
  const Lien = linkAs ?? 'a';
  return (
    <ol role="figure" aria-label={ariaLabel} className={cn('flex flex-col', className)}>
      {items.map((x, i) => {
        const contenu = (
          <>
            <span className="w-5 shrink-0 text-right tabular-nums text-text-muted">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate text-text" title={x.label}>{x.label}</span>
            <span aria-hidden className="relative hidden h-1.5 w-20 overflow-hidden rounded-full bg-bg-muted sm:block">
              <span className="absolute inset-y-0 left-0 rounded-full bg-chart2" style={{ width: `${max > 0 ? ((x.value ?? 0) / max) * 100 : 0}%` }} />
            </span>
            <span className="w-20 shrink-0 text-right tabular-nums font-medium text-text">{x.display}</span>
          </>
        );
        return (
          <li key={x.key} className="border-t border-border-soft first:border-t-0">
            {x.href
              ? <Lien href={x.href} aria-label={`${i + 1}. ${x.label} : ${x.display}`} title={x.hint} data-hint={x.hint} className="flex h-9 items-center gap-sm rounded-sm px-xs text-description hover:bg-bg-hover focus-ring">{contenu}</Lien>
              : <span className="flex h-9 items-center gap-sm px-xs text-description">{contenu}</span>}
          </li>
        );
      })}
    </ol>
  );
}

// ---------------------------------------------------------------------------
// Le chiffre clé
// ---------------------------------------------------------------------------

export interface KeyFigureProps extends LinkProps {
  /** Le chiffre mis en forme. « — » quand il n'y a rien à mesurer. */
  value: string;
  /** L'écart à la comparaison : « +12 % », et son sens pour le métier. */
  delta?: { text: string; tone: 'positive' | 'negative' | 'neutral' } | null;
  /** Ce que la comparaison vaut : « contre 42 en N-1 ». */
  caption?: string | null;
  /** La liste qui compte le chiffre. */
  href?: string | null;
  /** La bulle du chiffre : « Ouvrir les 47 dépannages ». */
  hint?: string;
  /** `danger` : le seuil d'alerte est franchi. */
  tone?: 'default' | 'danger';
  className?: string;
}

const ECART = {
  positive: 'bg-success-bg text-on-success-bg',
  negative: 'bg-danger-bg text-on-danger-bg',
  neutral: 'bg-inactive-bg text-on-inactive-bg',
} as const;

export function KeyFigure({ value, delta, caption, href, hint, tone = 'default', linkAs, className }: KeyFigureProps) {
  const Lien = linkAs ?? 'a';
  const chiffre = <span className={cn('text-headline tabular-nums', tone === 'danger' ? 'text-danger' : 'text-text')}>{value}</span>;
  return (
    <div className={cn('flex flex-col gap-xs', className)}>
      <div className="flex flex-wrap items-baseline gap-sm">
        {href
          ? <Lien href={href} title={hint} data-hint={hint} aria-label={hint ? `${value} · ${hint}` : value} className="rounded-sm hover:underline focus-ring">{chiffre}</Lien>
          : chiffre}
        {delta ? <span className={cn('rounded-control px-xs text-caption-bold tabular-nums', ECART[delta.tone])}>{delta.text}</span> : null}
      </div>
      {caption ? <span className="text-caption text-text-muted">{caption}</span> : null}
    </div>
  );
}
