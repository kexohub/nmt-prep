import type { FigItem, Figure, P } from '../../engine/figure';
import { n } from './fig';

/**
 * Числова пряма для конспектів: заштриховані проміжки, точки, відстані.
 * a або b можуть бути ±Infinity (промінь). row 2 — штриховка в інший бік і вища смуга,
 * тож спільна частина двох проміжків виходить «у клітинку».
 */
export type Band = { a: number; b: number; aIn?: boolean; bIn?: boolean; row?: 1 | 2 };

export type NumLineOpts = {
  /** Видима частина прямої. */
  from: number;
  to: number;
  bands?: Band[];
  /** Відповідь — жирна лінія на самій прямій. */
  result?: Band | Band[];
  /** Окремі точки (корені). */
  dots?: { at: number; open?: boolean }[];
  /** Відстані між точками зі стрілками і підписом (модуль). */
  spans?: { a: number; b: number; label: string }[];
  /** Додаткові підписані числа під прямою. */
  labels?: number[];
};

export function numLine(o: NumLineOpts): Figure {
  const len = o.to - o.from;
  const h = 0.08 * len;
  const L = o.from - 0.04 * len;
  const Rt = o.to + 0.04 * len;
  const end = o.to + 0.09 * len;
  const clip = (x: number) => Math.max(L, Math.min(Rt, x));
  const items: FigItem[] = [];
  const results = o.result === undefined ? [] : Array.isArray(o.result) ? o.result : [o.result];

  for (const b of o.bands ?? []) {
    const top = b.row === 2 ? 1.5 * h : h;
    const [xa, xb] = [clip(b.a), clip(b.b)];
    items.push({ t: 'line', pts: [[xa, 0], [xb, 0], [xb, top], [xa, top]], closed: true, hatch: b.row ?? 1 });
  }
  items.push({ t: 'arrow', a: [L, 0], b: [end, 0], axis: true }, { t: 'text', at: [end, 0], s: 'x', push: [0.2, 1], small: true });
  for (const r of results) items.push({ t: 'line', pts: [[clip(r.a), 0], [clip(r.b), 0]], bold: true });

  for (const s of o.spans ?? []) {
    const y = 2.4 * h;
    const m: P = [(s.a + s.b) / 2, y];
    items.push({ t: 'arrow', a: m, b: [s.a, y] }, { t: 'arrow', a: m, b: [s.b, y] });
    items.push({ t: 'line', pts: [[s.a, 0], [s.a, y]], dash: true }, { t: 'line', pts: [[s.b, 0], [s.b, y]], dash: true });
    items.push({ t: 'text', at: m, s: s.label, push: [0, 1], off: 11 });
  }

  // Кінці проміжків: зафарбована точка — входить, порожня — ні.
  const ends = new Map<number, boolean>();
  for (const b of [...(o.bands ?? []), ...results]) {
    if (Number.isFinite(b.a)) ends.set(b.a, (ends.get(b.a) ?? false) || !!b.aIn);
    if (Number.isFinite(b.b)) ends.set(b.b, (ends.get(b.b) ?? false) || !!b.bIn);
  }
  for (const d of o.dots ?? []) ends.set(d.at, !d.open);
  for (const [x, closed] of ends) items.push({ t: 'dot', at: [x, 0], open: !closed });

  const lab = new Set([...ends.keys(), ...(o.labels ?? []), ...(o.spans ?? []).flatMap((s) => [s.a, s.b])]);
  for (const x of lab) {
    if (!ends.has(x)) items.push({ t: 'line', pts: [[x, -0.35 * h], [x, 0.35 * h]] });
    items.push({ t: 'text', at: [x, 0], s: n(x).replace('-', '−'), push: [0, -1], off: 15 });
  }
  return { items };
}
