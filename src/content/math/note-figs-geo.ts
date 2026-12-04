import type { Figure, FigItem, P } from '../../engine/figure';
import { ang, centroid, dot, fig, label, mid, names, polar, poly, right, seg, side, ticks } from './fig';
import * as G from './figs-plane';
import * as S from './figs-space';

/**
 * Малюнки до конспектів геометрії (теми 26–34). Беремо ті самі малюнки, що в задачах,
 * але замість «?» підписуємо числа з прикладу конспекту.
 */

/** Замінює підписи «?» (по черзі) на дані значення. */
function known(f: Figure, ...values: string[]): Figure {
  let i = 0;
  const put = (s: string) => (s === '?' || s === 'R = ?' ? (s === 'R = ?' ? `R = ${values[i++]}` : values[i++]) : s);
  return {
    ...f,
    items: f.items.map((it): FigItem => {
      if (it.t === 'text') return { ...it, s: put(it.s) };
      if (it.t === 'angle' && it.label) return { ...it, label: put(it.label) };
      return it;
    }),
  };
}

// Тема 26. Кути.
export const adjacent = G.adjacentFig('110°', '70°', 70);
export const vertical: Figure = fig(
  seg(polar(2.4, 180), polar(2.4, 0)),
  seg(polar(2.4, 220), polar(2.4, 40)),
  dot([0, 0]),
  { t: 'angle', v: [0, 0], a: polar(1, 0), b: polar(1, 40), label: '40°', size: 30 },
  { t: 'angle', v: [0, 0], a: polar(1, 180), b: polar(1, 220), label: '40°', size: 30 },
);
export const bisector: Figure = (() => {
  const O: P = [0, 0];
  const A: P = [2.6, 0];
  const B = polar(2.6, 80);
  const K = polar(2.4, 40);
  return fig(seg(O, A), seg(O, B), seg(O, K, { dash: true }), dot(O), { t: 'angle', v: O, a: A, b: K, label: '40°', size: 44 }, { t: 'angle', v: O, a: K, b: B, label: '40°', size: 30, n: 2 }, names([A, B, K], ['A', 'B', 'C'], O), label(O, 'O', polar(1, 220)));
})();
export const corresponding = known(G.parallelFig('corr', 65), '65°');
export const alternate = known(G.parallelFig('alt', 65), '65°');
export const coInterior = known(G.parallelFig('same', 65), '115°');

// Тема 27. Трикутники.
export const angleSum = G.angleSumFig(50, 60, '50°', '60°', '70°');
export const isosceles = G.isoscelesFig(70, '70°', '40°');
export const midline = G.midlineFig('12', '6');
export const similar = G.similarFig(2, 3, 3, ['2', '3', '6', '9']);
export const cosines: Figure = (() => {
  const C: P = [0, 0];
  const A: P = [4.2, 0];
  const B = polar(3, 58);
  const c = centroid([A, B, C]);
  return fig(poly([A, B, C]), ang(C, A, B, 'γ'), side(C, B, 'a', c), side(C, A, 'b', c), side(A, B, 'c', c), names([A, B, C], ['A', 'B', 'C'], c));
})();
export const pythagoras = G.rightTriangleFig(6, 8, '6', '8', '10');
/** Назви сторін відносно кута α. */
export const trigSides: Figure = (() => {
  const C: P = [0, 0];
  const A: P = [4.4, 0];
  const B: P = [0, 2.6];
  const c = centroid([A, B, C]);
  // Підпис вертикального катета — всередині трикутника, щоб не виходив за край малюнка.
  return fig(poly([A, B, C]), right(C, A, B), ang(A, B, C, 'α'), label([0, 1.05], 'протилежний', [1, 0], true), side(C, A, 'прилеглий', c), side(A, B, 'гіпотенуза', c));
})();
export const angle30 = known(G.rightTrigFig('14', 30), '7');

// Тема 28. Чотирикутники.
export const parallelogram = G.parallelogramFig(70, '70°', '110°');
export const rectangle = G.rectFig(8, 6, '8', '6', '10');
/** Ромб з діагоналями 8 і 6; підпис d₂ — у верхньому правому трикутнику, де для нього є місце. */
const rh = (sideLabel?: string): Figure => {
  const f = G.rhombusFig(8, 6, 'd₁ = 8', '', sideLabel);
  return { ...f, items: [...f.items, label([0, 0.6], 'd₂ = 6', [1, 0])] };
};
export const rhombus = rh('5');
export const square = G.rectFig(1, 1, 'a', 'a', 'a√2');
export const trapezoid = G.trapezoidFig(4, 10, { top: 'a', bottom: 'b' });
export const perimeter = G.rectFig(5, 3, '5', '3', '');
export const rhombusArea = rh();
export const trapezoidMid = G.trapezoidFig(4, 10, { top: '4', bottom: '10', midline: '7' });

// Тема 29. Коло і многокутники.
export const circle = G.circleFig(false, 'R = 5');
export const disk: Figure = fig({ t: 'circle', c: [0, 0], r: 1, fill: true }, seg([0, 0], [1, 0]), dot([0, 0]), label([0.5, 0], 'R = 5', [0, 1]));
export const sector = G.sectorFig(90, '4');
export const inscribed = G.inscribedFig(100, '100°', '50°');
export const rightInCircle = known(G.rightInCircleFig(6, 8), '5');
export const hexagon: Figure = (() => {
  const pts = Array.from({ length: 6 }, (_, i) => polar(1.6, 60 * i));
  return fig(poly(pts), ang(pts[0], pts[1], pts[5], '120°'), ...pts.slice(1).map((p, i) => ang(p, pts[(i + 2) % 6], pts[i]) as FigItem));
})();

// Тема 30. Площі.
export const areaRect = G.rectFig(7, 3, '7', '3', '');
export const areaParallelogram: Figure = (() => {
  const [A, B, C, D]: P[] = [[0, 0], [1.3, 2], [5.3, 2], [4, 0]];
  const Hf: P = [1.3, 0];
  return fig(poly([A, B, C, D]), seg(B, Hf, { dash: true }), right(Hf, D, B), label(mid(A, D), 'a', [0, -1]), label(mid(B, Hf), 'h', [1, 0]), ang(A, D, B, 'γ'), side(A, B, 'b', centroid([A, B, C, D])));
})();
export const areaTriangle = G.heightTriangleFig(10, 6, '10', '6');
export const areaTrapezoid = G.trapezoidFig(4, 10, { top: '4', bottom: '10', height: '5' });
/** Сторони вдвічі більші — площа вчетверо: квадрат 1 і квадрат 2, поділений на 4 клітинки. */
export const scale: Figure = fig(
  poly([[0, 0], [1, 0], [1, 1], [0, 1]], { fill: true }),
  label([0.5, 0], '1', [0, -1]),
  poly([[2, 0], [4, 0], [4, 2], [2, 2]]),
  poly([[2, 0], [3, 0], [3, 1], [2, 1]], { fill: true }),
  seg([3, 0], [3, 2], { dash: true }),
  seg([2, 1], [4, 1], { dash: true }),
  label([3, 0], '2', [0, -1]),
  label([0.5, 1], 'S', [0, 1]),
  label([3, 2], '4S', [0, 1]),
);

// Тема 31. Координати і вектори.
const grid = (x: [number, number], y: [number, number], ...items: (FigItem | FigItem[] | false | undefined)[]): Figure => ({ ...fig(...items), grid: { x, y }, big: true });
export const distance = grid(
  [-1, 6],
  [-1, 7],
  seg([1, 2], [4, 6], { bold: true }),
  seg([1, 2], [4, 2], { dash: true }),
  seg([4, 2], [4, 6], { dash: true }),
  dot([1, 2]),
  dot([4, 6]),
  label([1, 2], '(1; 2)', [-1, 0.6], true),
  label([4, 6], '(4; 6)', [1, 0], true),
  label([2.5, 2], '3', [0, -1], true),
  label([4, 4], '4', [1, 0], true),
  label([2.5, 4], '5', [-1, 1], true),
);
export const midpoint = grid([-1, 6], [-1, 9], seg([1, 2], [5, 8]), dot([1, 2]), dot([5, 8]), dot([3, 5]), ticks([1, 2], [3, 5]), ticks([3, 5], [5, 8]), label([1, 2], '(1; 2)', [1, -0.4], true), label([5, 8], '(5; 8)', [1, 0], true), label([3, 5], '(3; 5)', [1, -0.4], true));
export const vectorAB = grid([-1, 6], [-1, 7], { t: 'arrow', a: [1, 2], b: [4, 6], bold: true }, seg([1, 2], [4, 2], { dash: true }), seg([4, 2], [4, 6], { dash: true }), label([1, 2], 'A', [-1, 0.5]), label([4, 6], 'B', [1, 0]), label([2.5, 2], '4 − 1 = 3', [0, -1], true), label([4, 4], '6 − 2 = 4', [1, 0], true));
export const vectorSum = grid([-1, 5], [-1, 3], { t: 'arrow', a: [0, 0], b: [1, 2], bold: true }, { t: 'arrow', a: [1, 2], b: [4, 1], bold: true }, { t: 'arrow', a: [0, 0], b: [4, 1] }, label([0.5, 1], '(1; 2)', [1, -0.3], true), label([2.5, 1.5], '(3; −1)', [0.3, 1], true), label([2, 0.5], '(4; 1)', [0.3, -1], true));
export const perpendicular = grid([-2, 3], [-1, 3], { t: 'arrow', a: [0, 0], b: [2, 1], bold: true }, { t: 'arrow', a: [0, 0], b: [-1, 2], bold: true }, right([0, 0], [2, 1], [-1, 2]), label([2, 1], '(2; 1)', [1, 0], true), label([-1, 2], '(−1; 2)', [-1, 0], true));

// Тема 32. Прямі і площини.
const pr = (x: number, y: number, z: number): P => [x + 0.45 * y, z + 0.35 * y];
/** Куб, на якому виділено дві прямі. */
function cubeWith(lines: [P, P][], caption: string): Figure {
  const V = (i: number, j: number, l: number) => pr(i * 2, j * 2.8, l * 2);
  const [p000, p100, p110, p010, p001, p101, p111, p011] = [V(0, 0, 0), V(1, 0, 0), V(1, 1, 0), V(0, 1, 0), V(0, 0, 1), V(1, 0, 1), V(1, 1, 1), V(0, 1, 1)];
  return fig(
    poly([p000, p100, p101, p001]),
    poly([p001, p101, p111, p011]),
    seg(p100, p110),
    seg(p110, p111),
    seg(p000, p010, { dash: true }),
    seg(p010, p110, { dash: true }),
    seg(p010, p011, { dash: true }),
    lines.map(([a, b]) => seg(a, b, { bold: true })),
    label([(p000[0] + p110[0]) / 2, -0.4], caption, [0, -1], true),
  );
}
const C3 = (i: number, j: number, l: number) => pr(i * 2, j * 2.8, l * 2);
export const linesCross = cubeWith([[C3(0, 0, 0), C3(1, 0, 0)], [C3(0, 0, 0), C3(0, 0, 1)]], 'спільна вершина');
export const linesParallel = cubeWith([[C3(0, 0, 0), C3(1, 0, 0)], [C3(0, 1, 1), C3(1, 1, 1)]], 'одна площина, не перетинаються');
export const linesSkew = cubeWith([[C3(0, 0, 0), C3(1, 0, 0)], [C3(1, 0, 1), C3(1, 1, 1)]], 'не в одній площині');
export const slant = S.slantFig({ perp: '6', proj: '8', slant: '10' });
export const slantAngle = S.slantFig({ angle: 'φ' });
export const slantDistance = S.slantFig({ perp: 'd' });

// Тема 33. Многогранники.
export const box = S.boxFig(2, 3, 4, { a: '2', b: '3', c: '4' });
export const cube = S.boxFig(3, 3, 3, { a: '3', b: '3', c: '3' });
export const prism = S.prismFig('', '', 'h');
const pyr = S.pyramidFig('', '5');
export const pyramid: Figure = { ...pyr, items: [...pyr.items, label(pr(1.5, 1.5, 0), 'S = 9', [1, -0.4], true)] };
export const boxDiag = S.boxFig(2, 3, 6, { a: '2', b: '3', c: '6', diag: '7' });

// Тема 34. Тіла обертання.
export const cylinder = S.cylinderFig('2', '5');
export const cone = S.coneFig('3', '4', '5');
export const ball = S.sphereFig('3');
