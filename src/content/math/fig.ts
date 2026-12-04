import type { FigItem, Figure, P } from '../../engine/figure';

/** Помічники для малюнків до задач. Малюнок показує лише дані умови; невідоме позначаємо «?» або «x». */

export const centroid = (pts: P[]): P => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
export const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const away = (p: P, from: P): P => [p[0] - from[0], p[1] - from[1]];
export const polar = (r: number, deg: number, c: P = [0, 0]): P => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] + r * Math.sin((deg * Math.PI) / 180)];

export const poly = (pts: P[], opts: { closed?: boolean; dash?: boolean; bold?: boolean; fill?: boolean } = {}): FigItem => ({ t: 'line', pts, closed: opts.closed ?? true, dash: opts.dash, bold: opts.bold, fill: opts.fill });
export const seg = (a: P, b: P, opts: { dash?: boolean; bold?: boolean } = {}): FigItem => ({ t: 'line', pts: [a, b], dash: opts.dash, bold: opts.bold });

/** Назви вершин, зсунуті назовні від центру фігури. */
export function names(pts: P[], labels: string[], center: P = centroid(pts)): FigItem[] {
  return pts.map((p, i) => ({ t: 'text', at: p, s: labels[i], push: away(p, center) }) as FigItem).filter((x) => (x as { s: string }).s);
}

/** Підпис сторони посередині, з того боку, що далі від center. */
export function side(a: P, b: P, s: string, center: P): FigItem {
  const m = mid(a, b);
  const n: P = [-(b[1] - a[1]), b[0] - a[0]];
  const out = n[0] * (m[0] - center[0]) + n[1] * (m[1] - center[1]) >= 0 ? n : ([-n[0], -n[1]] as P);
  return { t: 'text', at: m, s, push: out };
}

export const ang = (v: P, a: P, b: P, label?: string, n: 1 | 2 | 3 = 1): FigItem => ({ t: 'angle', v, a, b, label, n });
export const right = (v: P, a: P, b: P): FigItem => ({ t: 'angle', v, a, b, right: true });
export const ticks = (a: P, b: P, n: 1 | 2 | 3 = 1): FigItem => ({ t: 'tick', a, b, n });
export const dot = (at: P): FigItem => ({ t: 'dot', at });
export const label = (at: P, s: string, push?: P, small = false): FigItem => ({ t: 'text', at, s, push, small });

export const fig = (...items: (FigItem | FigItem[] | false | undefined)[]): Figure => ({ items: items.flatMap((x) => (x ? (Array.isArray(x) ? x : [x]) : [])) });

/** Число для підпису на малюнку: кома замість крапки. */
export const n = (x: number) => String(Number(x.toFixed(2))).replace('.', ',');
