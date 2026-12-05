import type { FigItem, Figure, P } from '../../engine/figure';
import type { Rng } from '../../engine/rng';
import { n } from './fig';

/** Графіки функцій (теми 19–23). Усі координати — справжні значення x і y. */

export type Curve = { f: (x: number) => number; from: number; to: number; dash?: boolean; bold?: boolean };
export type Mark = {
  at: P;
  /** Підпис біля точки. */
  label?: string;
  push?: P;
  /** Пунктир від точки до осей (або лише до осі Ox — 'x'). */
  guides?: boolean | 'x';
  /** Порожня точка (не належить графіку). */
  open?: boolean;
};

export type PlotOpts = {
  /** Видиме вікно; точка (0; 0) додається завжди. */
  x: [number, number];
  y: [number, number];
  curves?: Curve[];
  /** Ламані з точними вершинами (кусково-лінійні графіки, прямі). */
  polys?: { pts: P[]; bold?: boolean; dash?: boolean }[];
  /** Зафарбовані області. */
  areas?: P[][];
  /** Штрихувати області замість заливки (осі під ними лишаються видимі). */
  hatch?: boolean;
  marks?: Mark[];
  /** Підписані поділки на осях. */
  xticks?: number[];
  yticks?: number[];
  /** Пунктирні прямі x = c і y = c. */
  vlines?: number[];
  hlines?: number[];
  texts?: { at: P; s: string; push?: P; small?: boolean; off?: number }[];
  /** Схематичний малюнок без клітинок (коли числа великі). */
  sketch?: boolean;
  /** Для схематичного малюнка: тонка сітка з кроком [dx, dy], щоб значення зчитувалися, як на НМТ. */
  gridlines?: [number, number];
};

/**
 * Будує малюнок графіка. Якщо вікно невелике — на клітинках (1 клітинка = 1), щоб значення можна було
 * зчитати з малюнка, як на НМТ. Інакше — схематично, з підписаними поділками.
 */
export function plot(o: PlotOpts): Figure {
  let [x0, x1] = [Math.min(o.x[0], -1), Math.max(o.x[1], 1)];
  let [y0, y1] = [Math.min(o.y[0], -1), Math.max(o.y[1], 1)];
  const aspect = (y1 - y0) / (x1 - x0);
  const grid = !o.sketch && x1 - x0 <= 16 && y1 - y0 <= 16 && aspect <= 2.5;
  if (grid) [x0, x1, y0, y1] = [Math.floor(x0), Math.ceil(x1), Math.floor(y0), Math.ceil(y1)];
  const sx = grid ? 1 : 8 / (x1 - x0);
  const sy = grid ? 1 : 6 / (y1 - y0);
  const T = (p: P): P => [p[0] * sx, p[1] * sy];
  const items: FigItem[] = [];

  if (!grid && o.gridlines) {
    const [dx, dy] = o.gridlines;
    const [gx0, gx1, gy0, gy1] = [o.x[0], o.x[1], o.y[0], o.y[1]];
    for (let v = Math.ceil(gx0 / dx) * dx; v <= gx1 + 1e-9; v += dx) items.push({ t: 'line', pts: [T([v, gy0]), T([v, gy1])], faint: true });
    for (let v = Math.ceil(gy0 / dy) * dy; v <= gy1 + 1e-9; v += dy) items.push({ t: 'line', pts: [T([gx0, v]), T([gx1, v])], faint: true });
  }
  for (const a of o.areas ?? []) items.push(o.hatch ? { t: 'line', pts: a.map(T), closed: true, hatch: 1 } : { t: 'line', pts: a.map(T), closed: true, area: true });

  if (!grid) {
    const e = 0.5;
    items.push({ t: 'arrow', a: T([x0, 0]), b: [x1 * sx + e, 0], axis: true }, { t: 'arrow', a: T([0, y0]), b: [0, y1 * sy + e], axis: true });
    items.push(
      { t: 'text', at: [x1 * sx + e, 0], s: 'x', push: [0.3, -1], small: true },
      { t: 'text', at: [0, y1 * sy + e], s: 'y', push: [1, -0.3], small: true },
      { t: 'text', at: [0, 0], s: '0', push: [-1, -1], small: true },
    );
  }

  for (const c of o.vlines ?? []) items.push({ t: 'line', pts: [T([c, y0]), T([c, y1])], dash: true });
  // Підписана пряма y = c починається від осі Oy, щоб не закривати підпис.
  for (const c of o.hlines ?? []) items.push({ t: 'line', pts: [T([o.yticks?.includes(c) ? 0 : x0, c]), T([x1, c])], dash: true });

  const lo = y0 - 0.02 * (y1 - y0);
  const hi = y1 + 0.02 * (y1 - y0);
  for (const c of o.curves ?? []) {
    const from = Math.max(c.from, x0);
    const to = Math.min(c.to, x1);
    const N = 240;
    let run: P[] = [];
    const flush = () => {
      if (run.length > 1) items.push({ t: 'line', pts: run, bold: c.bold ?? true, dash: c.dash });
      run = [];
    };
    for (let i = 0; i <= N; i++) {
      const x = from + ((to - from) * i) / N;
      const y = c.f(x);
      if (Number.isFinite(y) && y >= lo && y <= hi) run.push(T([x, y]));
      else flush();
    }
    flush();
  }
  for (const p of o.polys ?? []) items.push({ t: 'line', pts: p.pts.map(T), bold: p.bold ?? true, dash: p.dash });

  for (const m of o.marks ?? []) {
    const at = T(m.at);
    if (m.guides) {
      if (m.at[1] !== 0) items.push({ t: 'line', pts: [at, T([m.at[0], 0])], dash: true });
      if (m.at[0] !== 0 && m.guides !== 'x') items.push({ t: 'line', pts: [at, T([0, m.at[1]])], dash: true });
    }
    items.push({ t: 'dot', at, open: m.open });
    if (m.label) items.push({ t: 'text', at, s: m.label, push: m.push ?? [1, 1] });
  }
  // На клітинках поділку «1» підписує сама сітка.
  for (const v of o.xticks ?? []) {
    if (v === 0 || (grid && v === 1)) continue;
    // Підпис — з того боку осі, де немає пунктиру до точки; біля вертикальної прямої — трохи праворуч.
    const below = (o.marks ?? []).some((m) => m.guides && m.at[0] === v && m.at[1] < 0);
    const side = o.vlines?.includes(v) ? 0.6 : 0;
    items.push({ t: 'text', at: T([v, 0]), s: n(v), push: [side, below ? 1 : -1], small: true });
  }
  for (const v of o.yticks ?? []) if (v !== 0 && !(grid && v === 1)) items.push({ t: 'text', at: T([0, v]), s: n(v), push: [-1, 0], small: true });
  for (const t of o.texts ?? []) items.push({ t: 'text', at: T(t.at), s: t.s, push: t.push, small: t.small, off: t.off });

  return { items, grid: grid ? { x: [x0, x1], y: [y0, y1] } : undefined, big: true };
}

/** Найменше і найбільше значення функції на проміжку (за вибіркою точок). */
export function yRange(f: (x: number) => number, from: number, to: number): [number, number] {
  let [lo, hi] = [Infinity, -Infinity];
  for (let i = 0; i <= 200; i++) {
    const y = f(from + ((to - from) * i) / 200);
    if (Number.isFinite(y)) [lo, hi] = [Math.min(lo, y), Math.max(hi, y)];
  }
  return [lo, hi];
}

/**
 * Кусково-лінійна функція з вершинами в цілих точках: ділянки по черзі зростають і спадають
 * (тож кожна ділянка — найбільший проміжок монотонності).
 */
export function brokenLine(rng: Rng, pieces: number, ymax = 4): P[] {
  for (;;) {
    let x = rng.int(-5, -3);
    let y = rng.int(-3, 3);
    let up = rng.next() < 0.5;
    const pts: P[] = [[x, y]];
    let ok = true;
    for (let i = 0; i < pieces; i++) {
      x += rng.int(1, 3);
      y += (up ? 1 : -1) * rng.int(1, 4);
      if (Math.abs(y) > ymax) ok = false;
      pts.push([x, y]);
      up = !up;
    }
    if (ok && x <= 6 && x >= 2) return pts;
  }
}

/** Значення кусково-лінійної функції у точці x. */
export function brokenValue(pts: P[], x: number): number {
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[xa, ya], [xb, yb]] = [pts[i], pts[i + 1]];
    if (x >= xa && x <= xb) return ya + ((yb - ya) * (x - xa)) / (xb - xa);
  }
  return NaN;
}

/** Нулі кусково-лінійної функції. */
export function brokenZeros(pts: P[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [xa, ya] = pts[i];
    if (ya === 0) out.push(xa);
    if (i + 1 < pts.length) {
      const [xb, yb] = pts[i + 1];
      if (ya * yb < 0) out.push(xa - (ya * (xb - xa)) / (yb - ya));
    }
  }
  return out;
}

/** Вікно, яке охоплює всі точки, з запасом. */
export function frame(pts: P[], pad = 1): { x: [number, number]; y: [number, number] } {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { x: [Math.min(...xs) - pad, Math.max(...xs) + pad], y: [Math.min(...ys) - pad, Math.max(...ys) + pad] };
}
