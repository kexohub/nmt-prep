import type { Figure, FigItem, P } from '../../engine/figure';
import { ang, centroid, dot, fig, label, mid, n, names, polar, poly, right, seg, side, ticks } from './fig';

/** Малюнки до задач планіметрії (теми 26–30). Дані — числами, невідоме — «?». */

const D = (x: number | string) => (typeof x === 'number' ? `${n(x)}°` : x);

/** Суміжні кути: пряма і промінь. */
export function adjacentFig(left: string, rightLabel: string, rayDeg = 62): Figure {
  const O: P = [0, 0];
  const A: P = [-3, 0];
  const C: P = [3, 0];
  const B = polar(2.6, rayDeg);
  return fig(seg(A, C), seg(O, B), dot(O), ang(O, C, B, rightLabel), ang(O, B, A, left, 2), names([A, C, B], ['A', 'C', 'B'], [0, -1]), label(O, 'O', [0, -1]));
}

/** Дві паралельні прямі і січна; позначено пару кутів. kind: corr — відповідні, alt — внутрішні різносторонні, same — внутрішні односторонні. */
export function parallelFig(kind: 'corr' | 'alt' | 'same', a: number): Figure {
  const u = polar(1, a);
  const y2 = 2;
  const P1: P = [0, 0];
  const P2: P = [(y2 * u[0]) / u[1], y2];
  const t0: P = [P1[0] - u[0] * 1.3, P1[1] - u[1] * 1.3];
  const t1: P = [P2[0] + u[0] * 1.3, P2[1] + u[1] * 1.3];
  const xs = [P1[0], P2[0]];
  const L = Math.min(...xs) - 2;
  const R = Math.max(...xs) + 2;
  const up = (p: P): P => [p[0] + u[0], p[1] + u[1]];
  const down = (p: P): P => [p[0] - u[0], p[1] - u[1]];
  const rightOf = (p: P): P => [p[0] + 1, p[1]];
  const leftOf = (p: P): P => [p[0] - 1, p[1]];
  const given = ang(P1, rightOf(P1), up(P1), D(a));
  const other =
    kind === 'corr' ? ang(P2, rightOf(P2), up(P2), '?', 2) : kind === 'alt' ? ang(P2, leftOf(P2), down(P2), '?', 2) : ang(P2, rightOf(P2), down(P2), '?', 2);
  return fig(seg([L, 0], [R, 0]), seg([L, y2], [R, y2]), seg(t0, t1), given, other, label([L, y2], 'a', [-1, 0], true), label([L, 0], 'b', [-1, 0], true), label([R, -0.1], 'a ∥ b', [0, -1], true));
}

/** Циферблат зі стрілками. */
export function clockFig(h: number, m: number): Figure {
  const items: FigItem[] = [{ t: 'circle', c: [0, 0], r: 1 }];
  for (let i = 0; i < 12; i++) {
    const d = 90 - 30 * i;
    items.push(seg(polar(0.9, d), polar(1, d)));
  }
  for (const [num, d] of [[12, 90], [3, 0], [6, -90], [9, 180]] as const) items.push(label(polar(0.76, d), String(num), undefined, true));
  const hourDeg = 90 - 30 * ((h % 12) + m / 60);
  const minDeg = 90 - 6 * m;
  items.push(seg([0, 0], polar(0.5, hourDeg), { bold: true }), seg([0, 0], polar(0.82, minDeg)), dot([0, 0]));
  return { items };
}

/** Бісектриса кута AOB (half) або кут між бісектрисою AOB і променем OC суміжного кута (withAdj). */
export function bisectorFig(kind: 'half' | 'withAdj', a: number): Figure {
  const O: P = [0, 0];
  const A: P = [2.6, 0];
  const B = polar(2.6, a);
  const K = polar(2.4, a / 2);
  if (kind === 'half') {
    return fig(seg(O, A), seg(O, B), seg(O, K, { dash: true }), dot(O), { t: 'angle', v: O, a: A, b: B, label: D(a), size: 46, lpos: 0.78 }, ang(O, A, K, '?'), ang(O, K, B), names([A, B, K], ['A', 'B', 'C'], O), label(O, 'O', polar(1, a / 2 + 180)));
  }
  const C: P = [-2.6, 0];
  return fig(seg(C, A), seg(O, B), seg(O, K, { dash: true }), dot(O), { t: 'angle', v: O, a: A, b: B, label: D(a), size: 18, lpos: 0.22 }, { t: 'angle', v: O, a: K, b: C, label: '?', size: 36, n: 2 }, names([A, B, C], ['A', 'B', 'C'], O), label(O, 'O', [0, -1]));
}

/** Прямокутний трикутник з катетами a, b (у масштабі). Підписи сторін довільні. */
export function rightTriangleFig(a: number, b: number, la: string, lb: string, lc: string): Figure {
  const k = 4 / Math.max(a, b);
  const C: P = [0, 0];
  const A: P = [b * k, 0];
  const B: P = [0, a * k];
  const c = centroid([A, B, C]);
  return fig(poly([A, B, C]), right(C, A, B), side(C, B, la, c), side(C, A, lb, c), side(A, B, lc, c));
}

/** Трикутник з кутами a і b при основі. */
export function angleSumFig(a: number, b: number, la: string, lb: string, lc: string): Figure {
  const A: P = [0, 0];
  const B: P = [4, 0];
  // Схема: кути малюємо в помірних межах, щоб підписи не злипалися.
  const [da, db] = [Math.min(72, Math.max(32, a)), Math.min(72, Math.max(32, b))];
  const ta = Math.tan((da * Math.PI) / 180);
  const tb = Math.tan((db * Math.PI) / 180);
  const x = (4 * tb) / (ta + tb);
  const C: P = [x, x * ta];
  return fig(poly([A, B, C]), ang(A, B, C, la), ang(B, C, A, lb, 2), ang(C, A, B, lc, 3), names([A, B, C], ['A', 'B', 'C']));
}

/** Рівнобедрений трикутник з кутом alpha при основі. */
export function isoscelesFig(alpha: number, baseLabel: string, topLabel: string): Figure {
  const A: P = [-2, 0];
  const C: P = [2, 0];
  // Схема: занадто гострі чи тупі трикутники малюємо помірними, числа все одно на підписах.
  const drawn = Math.min(68, Math.max(22, alpha));
  const B: P = [0, 2 * Math.tan((drawn * Math.PI) / 180)];
  return fig(poly([A, B, C]), ticks(A, B), ticks(B, C), ang(A, C, B, baseLabel), ang(C, B, A), ang(B, A, C, topLabel, 2), names([A, B, C], ['A', 'B', 'C']));
}

/** Середня лінія MN трикутника ABC, паралельна AC. */
export function midlineFig(acLabel: string, mnLabel: string): Figure {
  const A: P = [0, 0];
  const B: P = [1.4, 2.6];
  const C: P = [4.4, 0];
  const M = mid(A, B);
  const N = mid(B, C);
  const c = centroid([A, B, C]);
  return fig(poly([A, B, C]), seg(M, N, { bold: true }), ticks(A, M), ticks(M, B), ticks(B, N, 2), ticks(N, C, 2), names([A, B, C, M, N], ['A', 'B', 'C', 'M', 'N'], c), label(mid(A, C), acLabel, [0, -1]), label(mid(M, N), mnLabel, [0, 1]));
}

/** Два подібні трикутники: ABC і A₁B₁C₁ з коефіцієнтом k. */
export function similarFig(ab: number, bc: number, k: number, labels: [string, string, string, string]): Figure {
  // Схема: пропорції пом'якшено (довша сторона не більше ніж удвічі, другий трикутник у межах 0,6–1,5), числа — на підписах.
  const r = Math.min(2, bc / ab);
  const kd = Math.min(1.5, Math.max(0.6, k));
  const tri = (scale: number, dx: number): P[] => {
    const B: P = [dx, 0];
    const A = polar(1.5 * scale, 75, B);
    const C: P = [dx + 1.5 * r * scale, 0];
    return [A, B, C];
  };
  const T1 = tri(1, 0);
  const T2 = tri(kd, T1[2][0] + 1.4);
  const c1 = centroid(T1);
  const c2 = centroid(T2);
  return fig(
    poly(T1),
    poly(T2),
    names(T1, ['A', 'B', 'C'], c1),
    names(T2, ['A₁', 'B₁', 'C₁'], c2),
    ang(T1[1], T1[2], T1[0]),
    ang(T2[1], T2[2], T2[0]),
    ang(T1[0], T1[1], T1[2], undefined, 2),
    ang(T2[0], T2[1], T2[2], undefined, 2),
    side(T1[0], T1[1], labels[0], c1),
    side(T1[1], T1[2], labels[1], c1),
    side(T2[0], T2[1], labels[2], c2),
    side(T2[1], T2[2], labels[3], c2),
  );
}

/** Прямокутний трикутник з кутами 30° і 60°: гіпотенуза c, позначено кут і шуканий катет. */
export function rightTrigFig(c: string, which: 30 | 60): Figure {
  const C: P = [0, 0];
  const A: P = [Math.sqrt(3), 0];
  const B: P = [0, 1];
  const ctr = centroid([A, B, C]);
  return fig(
    poly([A, B, C]),
    right(C, A, B),
    which === 30 ? ang(A, B, C, '30°') : ang(B, C, A, '60°'),
    side(A, B, c, ctr),
    which === 30 ? side(B, C, '?', ctr) : side(C, A, '?', ctr),
    names([A, B, C], ['A', 'B', 'C'], ctr),
  );
}

/** Паралелограм з гострим кутом a (малюнок не в масштабі до відповіді, лише схема). */
export function parallelogramFig(acute: number, acuteLabel: string, obtuseLabel: string): Figure {
  const A: P = [0, 0];
  const B = polar(2, acute);
  const D2: P = [4, 0];
  const C: P = [B[0] + 4, B[1]];
  const c = centroid([A, B, C, D2]);
  return fig(poly([A, B, C, D2]), ang(A, D2, B, acuteLabel), ang(B, A, C, obtuseLabel, 2), names([A, B, C, D2], ['A', 'B', 'C', 'D'], c));
}

/** Прямокутник a × b з діагоналлю. */
export function rectFig(a: number, b: number, la: string, lb: string, ld: string): Figure {
  const k = 4 / Math.max(a, b);
  const A: P = [0, 0];
  const B: P = [0, b * k];
  const C: P = [a * k, b * k];
  const D2: P = [a * k, 0];
  const c = centroid([A, B, C, D2]);
  return fig(poly([A, B, C, D2]), ld !== '' && seg(A, C), right(A, D2, B), side(A, D2, la, c), side(A, B, lb, c), ld !== '' && label(mid(A, C), ld, [-(C[1] - A[1]), C[0] - A[0]]), names([A, B, C, D2], ['A', 'B', 'C', 'D'], c));
}

/** Ромб з діагоналями d1 (горизонтальна) і d2. */
export function rhombusFig(d1: number, d2: number, l1: string, l2: string, sideLabel?: string): Figure {
  const k = 4 / Math.max(d1, d2);
  const [x, y] = [(d1 * k) / 2, (d2 * k) / 2];
  const A: P = [-x, 0];
  const B: P = [0, y];
  const C: P = [x, 0];
  const D2: P = [0, -y];
  const O: P = [0, 0];
  return fig(
    poly([A, B, C, D2]),
    seg(A, C, { dash: true }),
    seg(B, D2, { dash: true }),
    right(O, C, B),
    label([x * 0.6, 0], l1, [0, 1]),
    label([0, -y * 0.6], l2, [-1, 0]),
    sideLabel ? side(A, B, sideLabel, O) : undefined,
    names([A, B, C, D2], ['A', 'B', 'C', 'D'], O),
  );
}

/** Трапеція з основами a (верхня) і b (нижня), висотою h; mid — середня лінія. */
export function trapezoidFig(a: number, b: number, opts: { top: string; bottom: string; midline?: string; height?: string; hRatio?: number }): Figure {
  const k = 4.4 / b;
  const H = opts.hRatio ?? 1.9;
  const A: P = [0, 0];
  const D2: P = [b * k, 0];
  const off = ((b - a) * k) / 2 - 0.35;
  const B: P = [off, H];
  const C: P = [off + a * k, H];
  const c = centroid([A, B, C, D2]);
  const items: (FigItem | FigItem[] | undefined)[] = [poly([A, B, C, D2]), label(mid(B, C), opts.top, [0, 1]), label(mid(A, D2), opts.bottom, [0, -1]), names([A, B, C, D2], ['A', 'B', 'C', 'D'], c)];
  if (opts.midline !== undefined) {
    const M = mid(A, B);
    const N = mid(D2, C);
    items.push(seg(M, N, { bold: true }), ticks(A, M), ticks(M, B), ticks(D2, N, 2), ticks(N, C, 2), label(mid(M, N), opts.midline, [0, -1]));
  }
  if (opts.height !== undefined) {
    const Hf: P = [B[0], 0];
    items.push(seg(B, Hf, { dash: true }), right(Hf, D2, B), label(mid(B, Hf), opts.height, [1, 0]));
  }
  return fig(...items);
}

/** Трикутник зі стороною a і висотою h до неї. */
export function heightTriangleFig(a: number, h: number, la: string, lh: string): Figure {
  const k = 4 / Math.max(a, h);
  const A: P = [0, 0];
  const C: P = [a * k, 0];
  const B: P = [a * k * 0.35, h * k];
  const Hf: P = [B[0], 0];
  return fig(poly([A, B, C]), seg(B, Hf, { dash: true }), right(Hf, C, B), label(mid(A, C), la, [0, -1]), label(mid(B, Hf), lh, [1, 0]), names([A, B, C], ['A', 'B', 'C']));
}

/** Дві сторони і кут між ними (трикутник або паралелограм). */
export function sideAngleFig(para: boolean, a: number, b: number, angDeg: number): Figure {
  const k = 4 / Math.max(a, b);
  const A: P = [0, 0];
  const D2: P = [b * k, 0];
  const B = polar(a * k, angDeg);
  const pts = para ? [A, B, [B[0] + b * k, B[1]] as P, D2] : [A, B, D2];
  const c = centroid(pts);
  return fig(poly(pts), angDeg > 90 ? [ang(A, D2, B), label(A, `${angDeg}°`, [0, -1])] : ang(A, D2, B, `${angDeg}°`), side(A, B, n(a), c), side(A, D2, n(b), c));
}

/** Коло з центральним кутом AOB і вписаним кутом ACB на ту саму дугу. */
export function inscribedFig(c: number, centralLabel: string, inscribedLabel: string): Figure {
  const O: P = [0, 0];
  const A = polar(1, -90 - c / 2);
  const B = polar(1, -90 + c / 2);
  const C = polar(1, 90);
  // Підпис вписаного кута — над вершиною C: між хордами для нього замало місця.
  return fig({ t: 'circle', c: O, r: 1 }, poly([A, O, B], { closed: false }), poly([A, C, B], { closed: false }), dot(O), ang(O, A, B, centralLabel), ang(C, A, B, undefined, 2), label(C, `∠C = ${inscribedLabel}`, [0, 1]), names([A, B], ['A', 'B'], O), label(O, 'O', [0, 1], true));
}

/** Сектор з кутом a і радіусом R. */
export function sectorFig(a: number, R: string): Figure {
  const O: P = [0, 0];
  const steps = Math.max(8, Math.round(a / 6));
  const arc = Array.from({ length: steps + 1 }, (_, i) => polar(1, (a * i) / steps));
  return fig({ t: 'circle', c: O, r: 1, dash: true }, poly([O, ...arc], { fill: true }), dot(O), a < 180 ? { t: 'angle', v: O, a: arc[0], b: arc[arc.length - 1], label: `${a}°`, size: 16 } : label(polar(0.42, a / 2), `${a}°`), label([0.5, 0], R, [0, -1]));
}

/** Коло з радіусом або діаметром. */
export function circleFig(byDiameter: boolean, s: string): Figure {
  const O: P = [0, 0];
  return byDiameter
    ? fig({ t: 'circle', c: O, r: 1 }, seg([-1, 0], [1, 0]), dot(O), label([0, 0], s, [0, 1]))
    : fig({ t: 'circle', c: O, r: 1 }, seg(O, [1, 0]), dot(O), label([0.5, 0], s, [0, 1]), label(O, 'O', [-1, -1]));
}

/** Прямокутний трикутник, вписаний у коло (гіпотенуза — діаметр). */
export function rightInCircleFig(a: number, b: number): Figure {
  const c = Math.hypot(a, b);
  const A: P = [-1, 0];
  const B: P = [1, 0];
  const t = Math.acos((a * a - b * b) / (c * c));
  const C = polar(1, (t * 180) / Math.PI);
  const ctr = centroid([A, B, C]);
  return fig({ t: 'circle', c: [0, 0], r: 1 }, poly([A, B, C]), right(C, A, B), dot([0, 0]), side(C, B, n(b), ctr), side(A, C, n(a), ctr), label([0, 0], 'R = ?', [0, -1]));
}

/** Квадрат із вписаним колом. */
export function squareCircleFig(): Figure {
  return fig(poly([[-1, -1], [-1, 1], [1, 1], [1, -1]]), { t: 'circle', c: [0, 0], r: 1 }, dot([0, 0]), seg([0, 0], [0, -1], { dash: true }), label([0, -0.5], 'r = ?', [1, 0]));
}
