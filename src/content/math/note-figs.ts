import type { FigItem, Figure, P } from '../../engine/figure';
import { plot } from './graphs';
import { numLine } from './numline';

/** Малюнки до конспектів: числові прямі з проміжками і графіки. Усі числа збігаються з прикладами в конспекті. */

const I = Infinity;
const under = (f: (x: number) => number, a: number, b: number): P[] => {
  const pts: P[] = [[a, 0]];
  for (let i = 0; i <= 60; i++) {
    const x = a + ((b - a) * i) / 60;
    pts.push([x, f(x)]);
  }
  pts.push([b, 0]);
  return pts;
};

// Тема 2. Модуль і проміжки.
export const absValue = numLine({ from: -6, to: 6, dots: [{ at: -5 }, { at: 5 }], labels: [0], spans: [{ a: -5, b: 0, label: '5' }, { a: 0, b: 5, label: '5' }] });
export const absDistance = numLine({ from: 1, to: 9, dots: [{ at: 3 }, { at: 7 }], spans: [{ a: 3, b: 7, label: '4' }] });
export const absEq = numLine({ from: -5, to: 5, dots: [{ at: -3 }, { at: 3 }], labels: [0], spans: [{ a: -3, b: 0, label: '3' }, { a: 0, b: 3, label: '3' }] });
export const absLess = numLine({ from: -4, to: 4, bands: [{ a: -2, b: 2 }], result: { a: -2, b: 2 }, labels: [0] });
export const absMore = numLine({ from: -5, to: 5, bands: [{ a: -I, b: -2 }, { a: 2, b: I }], result: [{ a: -I, b: -2 }, { a: 2, b: I }], labels: [0] });

export const segment = numLine({ from: 0, to: 6, bands: [{ a: 1, b: 4, aIn: true, bIn: true }], result: { a: 1, b: 4, aIn: true, bIn: true }, labels: [0] });
export const interval = numLine({ from: 0, to: 6, bands: [{ a: 1, b: 4 }], result: { a: 1, b: 4 }, labels: [0] });
export const ray = numLine({ from: 0, to: 7, bands: [{ a: 3, b: I, aIn: true }], result: { a: 3, b: I, aIn: true }, labels: [0] });
const two = [{ a: 1, b: 5, aIn: true, bIn: true }, { a: 3, b: 8, aIn: true, bIn: true, row: 2 as const }];
export const intersection = numLine({ from: 0, to: 9, bands: two, result: { a: 3, b: 5, aIn: true, bIn: true } });
export const union = numLine({ from: 0, to: 9, bands: two, result: { a: 1, b: 8, aIn: true, bIn: true } });

// Тема 10. Нерівності.
export const linearIneq = numLine({ from: -6, to: 1, bands: [{ a: -I, b: -3 }], result: { a: -I, b: -3 }, labels: [0] });
const q = (x: number) => x * x - 2 * x - 3;
export const quadIneq: Figure = plot({
  x: [-2, 4],
  y: [-4, 5],
  areas: [under(q, -1, 3)],
  hatch: true,
  curves: [{ f: q, from: -2, to: 4 }],
  polys: [{ pts: [[-1, 0], [3, 0]] }],
  marks: [{ at: [-1, 0], open: true }, { at: [3, 0], open: true }],
  texts: [
    { at: [-1, 0], s: '−1', push: [-1, -1], small: true },
    { at: [3, 0], s: '3', push: [1, -1], small: true },
  ],
});

// Тема 12. Показникова нерівність 2^x > 8.
const e2 = (x: number) => 2 ** x;
export const expIneq: Figure = plot({
  x: [-2, 4],
  y: [-1, 9],
  curves: [{ f: e2, from: -2, to: 3, bold: false }, { f: e2, from: 3, to: 4 }],
  hlines: [8],
  yticks: [8],
  marks: [{ at: [3, 8], open: true, guides: 'x' }],
  polys: [{ pts: [[3, 0], [4, 0]] }],
  xticks: [3],
  texts: [{ at: [-0.3, 3], s: 'y = 2ˣ', push: [-1, 0], small: true }],
});

// Тема 13. Відповідь логарифмічної нерівності — спільна частина з ОДЗ.
export const logOdz = numLine({ from: -1, to: 1.5, bands: [{ a: 0, b: I }, { a: -I, b: 0.5, row: 2 }], result: { a: 0, b: 0.5 } });

// Тема 14. Системи нерівностей.
export const systemIneq = numLine({ from: 0, to: 7, bands: [{ a: 2, b: I }, { a: -I, b: 5, bIn: true, row: 2 }], result: { a: 2, b: 5, bIn: true }, labels: [0] });
export const systemNone = numLine({ from: -1, to: 7, bands: [{ a: 5, b: I }, { a: -I, b: 1, row: 2 }], labels: [0] });

// Тема 16. Модуль у рівнянні: графік y = |x − 2| і пряма y = b.
const vee = { pts: [[-4, 6], [2, 0], [8, 6]] as P[] };
export const absTwoRoots: Figure = plot({
  x: [-4, 8],
  y: [-1, 6],
  polys: [vee],
  hlines: [5],
  yticks: [5],
  marks: [{ at: [-3, 5], guides: 'x' }, { at: [7, 5], guides: 'x' }],
  xticks: [-3, 2, 7],
  texts: [{ at: [4.2, 1.6], s: 'y = |x − 2|', push: [1, 0], small: true }],
});
export const absNoRoots: Figure = plot({
  x: [-4, 8],
  y: [-2, 6],
  polys: [vee],
  hlines: [-1],
  yticks: [-1],
  xticks: [2],
  texts: [{ at: [4.2, 1.6], s: 'y = |x − 2|', push: [1, 0], small: true }],
});

// Тема 19. Функції.
export const zeroFn: Figure = plot({
  x: [-1, 5],
  y: [-5, 3],
  polys: [{ pts: [[0.5, -5], [4.5, 3]] }],
  marks: [{ at: [3, 0] }],
  xticks: [3],
  texts: [{ at: [4.2, 2.4], s: 'y = 2x − 6', push: [-1, 0], small: true }],
});
export const slopes: Figure = plot({
  x: [-3, 3],
  y: [-3, 5],
  polys: [{ pts: [[-2, -3], [2, 5]] }, { pts: [[-2, 5], [2, -3]], dash: true }],
  texts: [
    { at: [2, 5], s: 'k > 0', push: [1, 0], small: true },
    { at: [2, -3], s: 'k < 0', push: [1, 0], small: true },
  ],
});
export const intercept: Figure = plot({
  x: [-2, 3],
  y: [-5, 5],
  polys: [{ pts: [[-1 / 3, -5], [3, 5]] }],
  marks: [{ at: [0, -4], label: '(0; −4)', push: [-1, 0] }],
  texts: [{ at: [2.2, 2.6], s: 'y = 3x − 4', push: [-1, 0], small: true }],
});
export const parabolaBranches: Figure = plot({
  x: [-3, 3],
  y: [-4, 4],
  curves: [{ f: (x) => x * x, from: -2, to: 2 }, { f: (x) => -x * x, from: -2, to: 2, dash: true }],
  texts: [
    { at: [2, 4], s: 'a > 0', push: [1, 0], small: true },
    { at: [2, -4], s: 'a < 0', push: [1, 0], small: true },
  ],
});
export const vertex: Figure = plot({
  x: [-1, 5],
  y: [-4, 6],
  curves: [{ f: (x) => x * x - 4 * x + 1, from: -1, to: 5 }],
  marks: [{ at: [2, -3], label: '(2; −3)', push: [1, -1], guides: true }],
});

// Тема 20. Показникова, логарифмічна, синус.
export const expPair: Figure = plot({
  x: [-3, 3],
  y: [-1, 8],
  curves: [{ f: e2, from: -3, to: 3 }, { f: (x) => 0.5 ** x, from: -3, to: 3, dash: true }],
  marks: [{ at: [0, 1] }],
  texts: [
    { at: [2.6, 6], s: 'y = 2ˣ', push: [1, 0], small: true },
    { at: [-2.6, 6], s: 'y = 0,5ˣ', push: [-1, 0], small: true },
  ],
});
export const logPair: Figure = plot({
  x: [-1, 8],
  y: [-3, 3],
  curves: [{ f: Math.log2, from: 0.125, to: 8 }, { f: (x) => -Math.log2(x), from: 0.125, to: 8, dash: true }],
  marks: [{ at: [1, 0] }],
  texts: [
    { at: [8, 3], s: 'log₂x', push: [0, 1], small: true },
    { at: [8, -3], s: 'log₀,₅x', push: [0, -1], small: true },
  ],
});
// Тема 8. Логарифм як показник степеня: точки графіка y = log₂x.
export const logRead: Figure = plot({
  x: [-1, 9],
  y: [-3, 4],
  curves: [{ f: Math.log2, from: 0.05, to: 9 }],
  marks: [
    { at: [1, 0], label: '(1; 0)', push: [1, -1] },
    { at: [2, 1], label: '(2; 1)', push: [-0.6, 1], guides: true },
    { at: [4, 2], label: '(4; 2)', push: [-0.6, 1], guides: true },
    { at: [8, 3], label: '(8; 3)', push: [-0.6, 1], guides: true },
  ],
  texts: [{ at: [6, 1.2], s: 'y = log₂x', push: [0, 0], small: true }],
});
// Тема 20. Логарифмічна функція окремо для a > 1 і 0 < a < 1; обернена до показникової.
export const logUp: Figure = plot({
  x: [-1, 8],
  y: [-3, 3],
  curves: [{ f: Math.log2, from: 0.05, to: 8 }],
  marks: [{ at: [1, 0], label: '(1; 0)', push: [1, -1] }, { at: [2, 1], label: '(2; 1)', push: [-0.6, 1] }],
  texts: [{ at: [7.5, 2.9], s: 'y = log₂x', push: [0, 1], small: true }, { at: [0, -2.6], s: 'x > 0', push: [1, 0], small: true }],
});
export const logDown: Figure = plot({
  x: [-1, 8],
  y: [-3, 3],
  curves: [{ f: (x) => -Math.log2(x), from: 0.05, to: 8 }],
  marks: [{ at: [1, 0], label: '(1; 0)', push: [1, 1] }, { at: [2, -1], label: '(2; −1)', push: [0.6, -1] }],
  texts: [{ at: [7.5, -2.9], s: 'y = log₀,₅x', push: [0, -1], small: true }, { at: [4.5, 1.6], s: 'x > 0', push: [0, 0], small: true }],
});
export const logInverse: Figure = plot({
  x: [-3, 5],
  y: [-3, 5],
  curves: [
    { f: e2, from: -3, to: 2.3 },
    { f: Math.log2, from: 0.05, to: 5 },
    { f: (x) => x, from: -3, to: 5, dash: true, bold: false },
  ],
  marks: [{ at: [0, 1] }, { at: [1, 0] }, { at: [1, 2], label: '(1; 2)', push: [-1, 0] }, { at: [2, 1], label: '(2; 1)', push: [1, -1] }],
  texts: [
    { at: [2.3, 4.9], s: 'y = 2ˣ', push: [-1, 0], small: true },
    { at: [5, 2.3], s: 'y = log₂x', push: [0, 1], small: true },
    { at: [-2.6, -2.6], s: 'y = x', push: [1, 0], small: true },
  ],
});
// Тема 13. Логарифмічні нерівності на графіку: потрібна частина графіка — жирна.
export const logIneqUp: Figure = plot({
  x: [-1, 11],
  y: [-2, 4],
  curves: [{ f: Math.log2, from: 0.05, to: 8, bold: false }, { f: Math.log2, from: 8, to: 11 }],
  hlines: [3],
  yticks: [3],
  marks: [{ at: [8, 3], open: true, guides: 'x' }],
  polys: [{ pts: [[8, 0], [11, 0]] }],
  xticks: [8],
  texts: [{ at: [3, 1.6], s: 'y = log₂x', push: [-1, 1], small: true }],
});
export const logIneqDown: Figure = plot({
  x: [-1, 4],
  y: [-2, 4],
  curves: [{ f: (x) => -Math.log2(x), from: 0.06, to: 0.5 }, { f: (x) => -Math.log2(x), from: 0.5, to: 4, bold: false }],
  hlines: [1],
  marks: [{ at: [0.5, 1], open: true, guides: 'x' }, { at: [0, 0], open: true }],
  polys: [{ pts: [[0, 0], [0.5, 0]] }],
  texts: [{ at: [0.5, 0], s: '0,5', push: [0, -1.2], small: true }, { at: [3, -1.6], s: 'y = log₀,₅x', push: [0, -1], small: true }],
});
// Тема 12. Показникова нерівність з основою між 0 і 1: знак змінюється.
export const expIneqDown: Figure = plot({
  x: [-3, 4],
  y: [-1, 8],
  curves: [{ f: (x) => 0.5 ** x, from: -3, to: 2 }, { f: (x) => 0.5 ** x, from: 2, to: 4, bold: false }],
  hlines: [0.25],
  marks: [{ at: [2, 0.25], open: true, guides: 'x' }],
  polys: [{ pts: [[-3, 0], [2, 0]] }],
  xticks: [2],
  texts: [{ at: [-2.6, 6], s: 'y = 0,5ˣ', push: [1, 0], small: true }, { at: [-0.3, 0.25], s: '0,25', push: [-1, 1], small: true }],
});
export const sine: Figure = plot({
  x: [-7, 7],
  y: [-1.6, 1.6],
  sketch: true,
  curves: [{ f: Math.sin, from: -7, to: 7 }],
  hlines: [1, -1],
  yticks: [1, -1],
  texts: [
    { at: [Math.PI, 0], s: 'π', push: [0.4, 1], small: true },
    { at: [2 * Math.PI, 0], s: '2π', push: [0.5, -1], small: true },
    { at: [-Math.PI, 0], s: '−π', push: [-0.4, -1], small: true },
  ],
});

// Тема 9 і 14. Одиничне коло: cos — абсциса, sin — ордината; рівняння sin x = a і cos x = a.
const R3 = Math.sqrt(3) / 2;
const circleBase = (): FigItem[] => [
  { t: 'arrow', a: [-1.3, 0], b: [1.35, 0], axis: true },
  { t: 'arrow', a: [0, -1.3], b: [0, 1.35], axis: true },
  { t: 'circle', c: [0, 0], r: 1 },
  { t: 'text', at: [1.35, 0], s: 'x', push: [0.3, -1], small: true },
  { t: 'text', at: [0, 1.35], s: 'y', push: [1, -0.3], small: true },
  { t: 'text', at: [0, 0], s: '0', push: [-1, -1], small: true },
];
export const unitPoint: Figure = {
  big: true,
  items: [
    ...circleBase(),
    { t: 'line', pts: [[0, 0], [0.5, R3]] },
    { t: 'line', pts: [[0.5, R3], [0.5, 0]], dash: true },
    { t: 'line', pts: [[0.5, R3], [0, R3]], dash: true },
    { t: 'line', pts: [[0, 0], [0.5, 0]], bold: true },
    { t: 'line', pts: [[0, 0], [0, R3]], bold: true },
    { t: 'angle', v: [0, 0], a: [1, 0], b: [0.5, R3], size: 0.3 },
    { t: 'text', at: [0.3, 0.12], s: 'α', small: true },
    { t: 'dot', at: [0.5, R3] },
    { t: 'text', at: [0.5, R3], s: 'P', push: [1, 1] },
    { t: 'text', at: [0.25, 0], s: 'cos 60°', push: [0, -1], small: true },
    { t: 'text', at: [0, R3 / 2], s: 'sin 60°', push: [-1, 0], small: true },
    { t: 'text', at: [1, 0], s: '1', push: [1, 1], small: true },
  ],
};
export const sinEq: Figure = {
  big: true,
  items: [
    ...circleBase(),
    { t: 'line', pts: [[-1.3, 0.5], [1.3, 0.5]], dash: true },
    { t: 'line', pts: [[0, 0], [R3, 0.5]] },
    { t: 'line', pts: [[0, 0], [-R3, 0.5]] },
    { t: 'dot', at: [R3, 0.5] },
    { t: 'dot', at: [-R3, 0.5] },
    { t: 'text', at: [R3, 0.5], s: 'π/6', push: [1, 1] },
    { t: 'text', at: [-R3, 0.5], s: '5π/6', push: [-1, 1] },
    { t: 'text', at: [1.3, 0.5], s: 'y = ½', push: [0, -1], small: true },
  ],
};
export const cosEq: Figure = {
  big: true,
  items: [
    ...circleBase(),
    { t: 'line', pts: [[0.5, -1.3], [0.5, 1.3]], dash: true },
    { t: 'line', pts: [[0, 0], [0.5, R3]] },
    { t: 'line', pts: [[0, 0], [0.5, -R3]] },
    { t: 'dot', at: [0.5, R3] },
    { t: 'dot', at: [0.5, -R3] },
    { t: 'text', at: [0.5, R3], s: 'π/3', push: [1, 1] },
    { t: 'text', at: [0.5, -R3], s: '−π/3', push: [1, -1] },
    { t: 'text', at: [0.5, 1.3], s: 'x = ½', push: [1, 0], small: true },
  ],
};
export const noRoots: Figure = {
  big: true,
  items: [
    ...circleBase(),
    { t: 'line', pts: [[-1.3, 1.2], [1.3, 1.2]], dash: true },
    { t: 'text', at: [1.3, 1.2], s: 'y = a > 1', push: [0, 1], small: true },
    { t: 'text', at: [-1, 0], s: '−1', push: [-1, -1], small: true },
    { t: 'text', at: [1, 0], s: '1', push: [1, -1], small: true },
  ],
};
export const specialPoints: Figure = {
  big: true,
  items: [
    ...circleBase(),
    { t: 'dot', at: [1, 0] },
    { t: 'dot', at: [0, 1] },
    { t: 'dot', at: [-1, 0] },
    { t: 'dot', at: [0, -1] },
    { t: 'text', at: [1, 0], s: '0', push: [1, 1] },
    { t: 'text', at: [0, 1], s: 'π/2', push: [1, 1] },
    { t: 'text', at: [-1, 0], s: 'π', push: [-1, 1] },
    { t: 'text', at: [0, -1], s: '−π/2', push: [1, -1] },
  ],
};

// Тема 21. Дотична до y = x² у точці x₀ = 1: y = 2x − 1, кутовий коефіцієнт 2 = tg α.
const tangentBase = plot({
  x: [-1, 4],
  y: [-2, 5],
  curves: [{ f: (x) => x * x, from: -1, to: 2.3 }, { f: (x) => 2 * x - 1, from: -0.5, to: 3, bold: false }],
  marks: [{ at: [1, 1], guides: true }],
  polys: [{ pts: [[1, 1], [2, 1], [2, 3]], bold: false, dash: true }],
  texts: [
    { at: [2.2, 4.84], s: 'y = x²', push: [-1, 0], small: true },
    { at: [0.2, -1.6], s: 'y = 2x − 1', push: [1, 0], small: true },
    { at: [2, 2], s: 'Δy = 2', push: [1, 0], small: true },
    { at: [1.5, 1], s: 'Δx = 1', push: [0.4, -1], small: true },
  ],
});
export const tangent: Figure = { ...tangentBase, items: [...tangentBase.items, { t: 'angle', v: [0.5, 0], a: [2, 0], b: [1.5, 2], size: 0.9 }, { t: 'text', at: [1.4, 0.3], s: 'α', small: true }] };

// Тема 22. Похідна.
const g = (x: number) => x * x - 4 * x;
export const monotone: Figure = plot({
  x: [-1, 5],
  y: [-5, 5],
  curves: [{ f: g, from: -1, to: 5 }],
  marks: [{ at: [2, -4], guides: 'x' }],
  xticks: [2],
  texts: [
    { at: [1.2, -4.6], s: 'спадає', push: [-1, 0], small: true },
    { at: [2.8, -4.6], s: 'зростає', push: [1, 0], small: true },
  ],
});
export const extrema: Figure = plot({
  x: [-2.5, 2.5],
  y: [-3, 3],
  curves: [{ f: (x) => x ** 3 - 3 * x, from: -2.1, to: 2.1 }],
  marks: [
    { at: [-1, 2], label: 'max', push: [0, 1], guides: 'x' },
    { at: [1, -2], label: 'min', push: [0, -1], guides: 'x' },
  ],
  xticks: [-1, 1],
});
export const segmentMax: Figure = plot({
  x: [-4, 6],
  y: [-1, 10],
  curves: [{ f: (x) => x * x, from: -2, to: -1, dash: true }, { f: (x) => x * x, from: -1, to: 3 }, { f: (x) => x * x, from: 3, to: 3.15, dash: true }],
  marks: [
    { at: [-1, 1], label: 'f(−1) = 1', push: [-1, 0] },
    { at: [0, 0], label: 'f(0) = 0', push: [1, -1] },
    { at: [3, 9], label: 'f(3) = 9', push: [1, 0] },
  ],
});

// Тема 23. Площа під графіком.
export const areaUnder: Figure = plot({
  x: [-1, 5],
  y: [-1, 10],
  areas: [under((x) => x * x, 0, 3)],
  hatch: true,
  curves: [{ f: (x) => x * x, from: -1, to: 3.15 }],
  xticks: [3],
  texts: [
    { at: [3, 2], s: 'S = 9', push: [1, 0] },
    { at: [3.15, 9.9], s: 'y = x²', push: [1, 0], small: true },
  ],
});

// Тема 9. Чверті одиничного кола.
const quarter = (x: number, y: number, num: string, sign: string) => [
  { t: 'text' as const, at: [x, y + 0.14] as P, s: num },
  { t: 'text' as const, at: [x, y - 0.14] as P, s: sign, small: true },
];
export const quarters: Figure = {
  big: true,
  items: [
    { t: 'arrow', a: [-1.25, 0], b: [1.3, 0], axis: true },
    { t: 'arrow', a: [0, -1.25], b: [0, 1.3], axis: true },
    { t: 'circle', c: [0, 0], r: 1 },
    { t: 'text', at: [1.3, 0], s: 'x', push: [0.3, -1], small: true },
    { t: 'text', at: [0, 1.3], s: 'y', push: [1, -0.3], small: true },
    ...quarter(0.5, 0.48, 'I', 'усі +'),
    ...quarter(-0.5, 0.48, 'II', 'sin +'),
    ...quarter(-0.5, -0.48, 'III', 'tg, ctg +'),
    ...quarter(0.5, -0.48, 'IV', 'cos +'),
  ],
};

// Тема 5. Задачі на рух і роботу: стрілки — швидкості, довжина стрілки пропорційна швидкості.
const span = (a: number, b: number, y: number, s: string): Figure['items'] => [
  { t: 'line', pts: [[a, y + 0.18], [a, y - 0.18]] },
  { t: 'line', pts: [[a, y], [b, y]] },
  { t: 'line', pts: [[b, y + 0.18], [b, y - 0.18]] },
  { t: 'text', at: [(a + b) / 2, y], s, push: [0, -1], small: true },
];

/** 300 км, 60 і 40 км/год: зустріч через 3 год (1 одиниця = 30 км). */
export const towards: Figure = {
  items: [
    { t: 'line', pts: [[0, 0], [10, 0]] },
    { t: 'arrow', a: [0, 1], b: [2, 1], bold: true },
    { t: 'text', at: [1, 1], s: '60 км/год', push: [0, 1], small: true },
    { t: 'arrow', a: [10, 1], b: [8.67, 1], bold: true },
    { t: 'text', at: [9.33, 1], s: '40 км/год', push: [0, 1], small: true },
    { t: 'dot', at: [0, 0] },
    { t: 'dot', at: [10, 0] },
    { t: 'text', at: [0, 0], s: 'A', push: [-1, 0] },
    { t: 'text', at: [10, 0], s: 'B', push: [1, 0] },
    { t: 'dot', at: [6, 0], open: true },
    { t: 'text', at: [6, 0], s: 'зустріч', push: [0, 1], small: true },
    ...span(0, 6, -0.8, '60 · 3 = 180'),
    ...span(6, 10, -0.8, '40 · 3 = 120'),
    ...span(0, 10, -2.3, '300 км'),
  ],
};

/** 20 км, 70 і 50 км/год: догнав через 1 год (1 одиниця = 10 км). */
export const chase: Figure = {
  items: [
    { t: 'line', pts: [[0, 0], [8.5, 0]] },
    { t: 'line', pts: [[0, 0], [0, 2.4]], dash: true },
    { t: 'line', pts: [[2, 0], [2, 1]], dash: true },
    { t: 'arrow', a: [0, 2.4], b: [3.5, 2.4], bold: true },
    { t: 'text', at: [1.75, 2.4], s: '70 км/год', push: [0, 1], small: true },
    { t: 'arrow', a: [2, 1], b: [4.5, 1], bold: true },
    { t: 'text', at: [3.25, 1], s: '50 км/год', push: [0, 1], small: true },
    { t: 'dot', at: [0, 0] },
    { t: 'dot', at: [2, 0] },
    { t: 'text', at: [0, 0], s: 'A', push: [-1, 0] },
    { t: 'text', at: [2, 0], s: 'B', push: [1, 0.7] },
    { t: 'dot', at: [7, 0], open: true },
    { t: 'text', at: [7, 0], s: 'догнав', push: [0, 1], small: true },
    ...span(0, 2, -0.8, '20 км'),
    { t: 'text', at: [4.25, -2], s: 'щогодини ближче на 70 − 50 = 20 км', small: true },
  ],
};

/** Човен 15 км/год, течія 3 км/год (1 одиниця = 1 км/год). */
export const river: Figure = {
  items: [
    { t: 'arrow', a: [0, 4], b: [15, 4], bold: true },
    { t: 'text', at: [7.5, 4], s: 'човен 15', push: [0, 1], small: true },
    { t: 'arrow', a: [15, 4], b: [18, 4] },
    { t: 'text', at: [16.5, 4], s: 'течія 3', push: [0, 1], small: true },
    ...span(0, 18, 3.1, 'за течією 15 + 3 = 18'),
    { t: 'arrow', a: [18, 0], b: [3, 0], bold: true },
    { t: 'text', at: [10.5, 0], s: 'човен 15', push: [0, 1], small: true },
    { t: 'arrow', a: [3, -0.6], b: [6, -0.6] },
    { t: 'text', at: [3, -0.6], s: 'течія 3', push: [-1, 0], small: true },
    ...span(6, 18, -1.9, 'проти течії 15 − 3 = 12'),
  ],
};

/** Перший — за 6 год (1/6 за годину), другий — за 3 год (2/6): разом 3/6 за годину, усе за 2 год. */
export const workTogether: Figure = {
  items: [
    { t: 'line', pts: [[0, 0], [1, 0], [1, 1], [0, 1]], closed: true, hatch: 1 },
    { t: 'line', pts: [[3, 0], [4, 0], [4, 1], [3, 1]], closed: true, hatch: 1 },
    { t: 'line', pts: [[1, 0], [3, 0], [3, 1], [1, 1]], closed: true, hatch: 2 },
    { t: 'line', pts: [[4, 0], [6, 0], [6, 1], [4, 1]], closed: true, hatch: 2 },
    ...[2, 5].map((x): Figure['items'][number] => ({ t: 'line', pts: [[x, 0], [x, 1]], dash: true })),
    { t: 'line', pts: [[0, 0], [6, 0], [6, 1], [0, 1]], closed: true, bold: true },
    { t: 'text', at: [0.5, 1], s: '1/6', push: [0, 1], small: true },
    { t: 'text', at: [2, 1], s: '2/6', push: [0, 1], small: true },
    { t: 'text', at: [3.5, 1], s: '1/6', push: [0, 1], small: true },
    { t: 'text', at: [5, 1], s: '2/6', push: [0, 1], small: true },
    ...span(0, 3, -0.35, '1-ша год'),
    ...span(3, 6, -0.35, '2-га год'),
    { t: 'text', at: [3, -1.5], s: '▨ перший   ▧ другий', small: true },
  ],
};
