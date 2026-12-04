import type { Figure, FigItem, P } from '../../engine/figure';
import { ang, centroid, dot, fig, label, mid, poly, right, seg } from './fig';

/** Малюнки до задач на координатній площині і стереометрії (теми 31–34). */

/** Точки на координатній площині з підписами. */
export function plotFig(points: { at: P; name: string }[], segment = true): Figure {
  const xs = points.map((p) => p.at[0]).concat(0);
  const ys = points.map((p) => p.at[1]).concat(0);
  const grid = { x: [Math.min(...xs) - 1, Math.max(...xs) + 1] as [number, number], y: [Math.min(...ys) - 1, Math.max(...ys) + 1] as [number, number] };
  const items: FigItem[] = [];
  if (segment && points.length >= 2) items.push(seg(points[0].at, points[1].at, { bold: true }));
  const c = centroid(points.map((p) => p.at));
  for (const p of points) {
    const push: P = [p.at[0] - c[0] || 1, p.at[1] - c[1] || 1];
    items.push(dot(p.at), label(p.at, p.name, push));
  }
  return { items, grid };
}

/** Коса проєкція: x — праворуч, y — «вглиб», z — вгору. */
const pr = (x: number, y: number, z: number): P => [x + 0.45 * y, z + 0.35 * y];

/** Площина, точка A над нею, перпендикуляр AH і похила AB. */
export function slantFig(opts: { perp?: string; slant?: string; proj?: string; angle?: string }): Figure {
  const plane: P[] = [[-1.5, -0.3], [3.6, -0.3], [4.8, 1.1], [-0.3, 1.1]];
  const H: P = [0.5, 0.4];
  const A: P = [0.5, 2.9];
  const B: P = [3.2, 0.4];
  return fig(
    poly(plane, { fill: true }),
    seg(A, H),
    seg(A, B, { bold: true }),
    seg(H, B, { dash: true }),
    right(H, B, A),
    dot(A),
    dot(H),
    dot(B),
    label(A, 'A', [0, 1]),
    label(H, 'H', [-1, -0.4]),
    label(B, 'B', [1, -0.4]),
    opts.angle ? ang(B, A, H, opts.angle) : undefined,
    opts.perp ? label(mid(A, H), opts.perp, [-1, 0]) : undefined,
    opts.slant ? label(mid(A, B), opts.slant, [1, 1]) : undefined,
    opts.proj ? label(mid(H, B), opts.proj, [0, -1]) : undefined,
  );
}

/** Прямокутний паралелепіпед a × b × c (куб — коли рівні); diag — провести діагональ з підписом. */
export function boxFig(a: number, b: number, c: number, labels: { a?: string; b?: string; c?: string; diag?: string }): Figure {
  const k = 3 / Math.max(a, b, c);
  const [x, y, z] = [a * k, b * k * 1.4, c * k];
  const V = (i: number, j: number, l: number) => pr(i * x, j * y, l * z);
  const [p000, p100, p110, p010, p001, p101, p111, p011] = [V(0, 0, 0), V(1, 0, 0), V(1, 1, 0), V(0, 1, 0), V(0, 0, 1), V(1, 0, 1), V(1, 1, 1), V(0, 1, 1)];
  const items: (FigItem | undefined)[] = [
    poly([p000, p100, p101, p001]),
    poly([p001, p101, p111, p011]),
    seg(p100, p110),
    seg(p110, p111),
    seg(p000, p010, { dash: true }),
    seg(p010, p110, { dash: true }),
    seg(p010, p011, { dash: true }),
    labels.a ? label(mid(p000, p100), labels.a, [0, -1]) : undefined,
    labels.b ? label(mid(p100, p110), labels.b, [1, -0.6]) : undefined,
    labels.c ? label(mid(p000, p001), labels.c, [-1, 0]) : undefined,
  ];
  if (labels.diag !== undefined) items.push(seg(p000, p111, { bold: true }), label([p000[0] + 0.3 * (p111[0] - p000[0]), p000[1] + 0.3 * (p111[1] - p000[1])], labels.diag, [-0.5, 1]));
  return fig(...items);
}

/** Пряма трикутна призма з прямокутним трикутником в основі (катети a, b), висота h. */
export function prismFig(a: string, b: string, h: string): Figure {
  const H = 2.6;
  const C0 = pr(0, 0, 0);
  const A0 = pr(3, 0, 0);
  const B0 = pr(0, 2.6, 0);
  const up = (p: P): P => [p[0], p[1] + H];
  const [C1, A1, B1] = [up(C0), up(A0), up(B0)];
  return fig(
    seg(C0, A0),
    seg(A0, B0),
    seg(C0, B0, { dash: true }),
    poly([C1, A1, B1]),
    seg(C0, C1),
    seg(A0, A1),
    seg(B0, B1),
    right(C0, A0, B0),
    label(mid(C0, A0), a, [0, -1]),
    label([C0[0] + 0.75 * (B0[0] - C0[0]), C0[1] + 0.75 * (B0[1] - C0[1])], b, [-1, 0.4]),
    label(mid(A0, A1), h, [1, 0]),
  );
}

/** Правильна чотирикутна піраміда зі стороною основи a і висотою h. */
export function pyramidFig(a: string, h: string): Figure {
  const s = 3;
  const [P0, P1, P2, P3] = [pr(0, 0, 0), pr(s, 0, 0), pr(s, s, 0), pr(0, s, 0)];
  const O = pr(s / 2, s / 2, 0);
  const T = pr(s / 2, s / 2, 3);
  return fig(
    seg(P0, P1),
    seg(P1, P2),
    seg(P2, P3, { dash: true }),
    seg(P3, P0, { dash: true }),
    seg(T, P0),
    seg(T, P1),
    seg(T, P2),
    seg(T, P3, { dash: true }),
    seg(T, O, { dash: true }),
    dot(O),
    label(mid(P0, P1), a, [0, -1]),
    label(T, `h = ${h}`, [1, 0.2]),
  );
}

/** Циліндр: радіус (або діаметр) і висота. */
export function cylinderFig(r: string, h: string, byDiameter = false): Figure {
  const R = 1.3;
  const H = 2.6;
  const ry = 0.38;
  return fig(
    { t: 'ellipse', c: [0, 0], rx: R, ry, part: 'front' },
    { t: 'ellipse', c: [0, 0], rx: R, ry, part: 'back', dash: true },
    { t: 'ellipse', c: [0, H], rx: R, ry },
    seg([-R, 0], [-R, H]),
    seg([R, 0], [R, H]),
    seg([0, 0], [0, H], { dash: true }),
    byDiameter ? seg([-R, 0], [R, 0], { bold: true }) : seg([0, 0], [R, 0], { bold: true }),
    dot([0, 0]),
    label([R / 2, -0.38], r, [0, -1]),
    label([R, H / 2], h, [1, 0]),
  );
}

/** Конус: радіус, висота, твірна (будь-який підпис можна пропустити порожнім рядком). */
export function coneFig(r: string, h: string, l: string): Figure {
  const R = 1.4;
  const H = 2.8;
  const items: (FigItem | undefined)[] = [
    { t: 'ellipse', c: [0, 0], rx: R, ry: 0.38, part: 'front' },
    { t: 'ellipse', c: [0, 0], rx: R, ry: 0.38, part: 'back', dash: true },
    seg([-R, 0], [0, H]),
    seg([R, 0], [0, H], { bold: l !== '' }),
    seg([0, 0], [0, H], { dash: true }),
    seg([0, 0], [R, 0], { bold: r !== '' }),
    right([0, 0], [R, 0], [0, H]),
    dot([0, 0]),
    r ? label([R / 2, -0.38], r, [0, -1]) : undefined,
    h ? label([0, H * 0.45], h, [-1, 0]) : undefined,
    l ? label(mid([R, 0], [0, H]), l, [1, 0.4]) : undefined,
  ];
  return fig(...items);
}

/** Куля радіуса R. */
export function sphereFig(r: string): Figure {
  return fig(
    { t: 'circle', c: [0, 0], r: 1.4 },
    { t: 'ellipse', c: [0, 0], rx: 1.4, ry: 0.4, part: 'front' },
    { t: 'ellipse', c: [0, 0], rx: 1.4, ry: 0.4, part: 'back', dash: true },
    seg([0, 0], [1.4 * Math.cos(0.6), 1.4 * Math.sin(0.6)], { bold: true }),
    dot([0, 0]),
    label([0.7 * Math.cos(0.6), 0.7 * Math.sin(0.6)], r, [-0.4, 1]),
  );
}

/** Плоска фігура (прямокутний трикутник або прямокутник) і вісь обертання вздовж сторони a. */
export function rotationFig(tri: boolean, a: number, b: number): Figure {
  const k = 3 / Math.max(a, b);
  const [A, B] = [a * k, b * k];
  const pts: P[] = tri ? [[0, 0], [B, 0], [0, A]] : [[0, 0], [B, 0], [B, A], [0, A]];
  return fig(
    seg([0, -0.6], [0, A + 0.6], { dash: true }),
    poly(pts, { fill: true }),
    right([0, 0], [B, 0], [0, A]),
    label([0, A / 2], String(a), [-1, 0]),
    label([B / 2, 0], String(b), [0, -1]),
    label([0, A + 0.6], 'вісь', [1, 0], true),
  );
}
