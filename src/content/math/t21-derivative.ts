import type { Prototype, Topic } from '../../engine/types';
import { tnum } from '../../engine/format';
import { n } from './fig';
import { plot, yRange } from './graphs';
import { M, poly, pt } from './tex';

const fmt = (x: number) => n(x).replace('-', '−');

const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);

const powerValue: Prototype = {
  id: 'm21-power-value',
  topic: 'm21',
  title: 'Похідна многочлена в точці',
  difficulty: 1,
  rule: '$(x^n)\' = n x^{n - 1}$, $(kx)\' = k$, $(c)\' = 0$; похідна суми дорівнює сумі похідних.',
  trap: 'Похідна сталої — нуль; не забудьте зменшити показник на 1.',
  generate(rng) {
    const a = rng.pick([1, 2, 3, -1, -2] as const);
    const n = rng.int(2, 4);
    const b = rng.int(-9, 9);
    const c = rng.int(-9, 9);
    const x0 = rng.int(-3, 3);
    const f = poly([[a, `x^{${n}}`], [b, 'x'], [c, '']]);
    const d = poly([[a * n, n - 1 === 1 ? 'x' : `x^{${n - 1}}`], [b, '']]);
    const v = a * n * x0 ** (n - 1) + b;
    return {
      kind: 'short_answer',
      stem: `Знайдіть ${M(`f'(${x0})`)}, якщо ${M(`f(x) = ${f}`)}.`,
      value: v,
      steps: [`$f'(x) = ${d}$.`, `$f'(${x0}) = ${a * n} \\cdot ${par(x0)}^{${n - 1}} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${v}$.`],
    };
  },
};

const table: Prototype = {
  id: 'm21-table',
  topic: 'm21',
  title: 'Таблиця похідних',
  difficulty: 1,
  rule: '$(\\sin x)\' = \\cos x$, $(\\cos x)\' = -\\sin x$, $(e^x)\' = e^x$, $(\\ln x)\' = \\dfrac{1}{x}$, $(\\sqrt{x})\' = \\dfrac{1}{2\\sqrt{x}}$.',
  trap: 'Похідна косинуса — мінус синус.',
  generate(rng) {
    const k = rng.int(2, 9);
    const cases = [
      { f: `${k}\\sin x`, d: `${k}\\cos x`, w: [`-${k}\\cos x`, `${k}\\sin x`, `-${k}\\sin x`, `\\cos x`] },
      { f: `${k}\\cos x`, d: `-${k}\\sin x`, w: [`${k}\\sin x`, `-${k}\\cos x`, `${k}\\cos x`, `-\\sin x`] },
      { f: `${k}e^x`, d: `${k}e^x`, w: [`e^x`, `${k}xe^{x - 1}`, `${k}e^{x - 1}`, `${k}xe^x`] },
      { f: `${k}\\ln x`, d: `\\dfrac{${k}}{x}`, w: [`\\dfrac{1}{${k}x}`, `${k}\\ln x`, `\\dfrac{${k}}{\\ln x}`, `${k}x`] },
      { f: `${k}\\sqrt{x}`, d: `\\dfrac{${k}}{2\\sqrt{x}}`, w: [`\\dfrac{${k}}{\\sqrt{x}}`, `${2 * k}\\sqrt{x}`, `\\dfrac{1}{2\\sqrt{x}}`, `\\dfrac{${k}\\sqrt{x}}{2}`] },
      { f: `\\dfrac{${k}}{x}`, d: `-\\dfrac{${k}}{x^2}`, w: [`\\dfrac{${k}}{x^2}`, `${k}\\ln x`, `-\\dfrac{1}{${k}x^2}`, `\\dfrac{1}{${k}}`] },
    ];
    const c = rng.pick(cases);
    return {
      kind: 'single_choice',
      stem: `Знайдіть похідну функції ${M(`f(x) = ${c.f}`)}.`,
      correct: M(c.d),
      distractors: [...c.w, `${k}`, '0'].map(M),
      steps: [`Сталий множник виносимо: $f'(x) = ${c.d}$.`],
    };
  },
};

const tangentSlope: Prototype = {
  id: 'm21-tangent',
  topic: 'm21',
  title: 'Кутовий коефіцієнт дотичної',
  difficulty: 2,
  rule: 'Кутовий коефіцієнт дотичної до графіка $f$ у точці $x_0$ дорівнює $f\'(x_0)$; тангенс кута нахилу дотичної — теж $f\'(x_0)$.',
  trap: 'Шукаємо значення похідної, а не самої функції в точці.',
  generate(rng) {
    const b = rng.int(-8, 8);
    const c = rng.int(-9, 9);
    const x0 = rng.int(-4, 4);
    const f = poly([[1, 'x^2'], [b, 'x'], [c, '']]);
    const v = 2 * x0 + b;
    return {
      kind: 'short_answer',
      stem: `Знайдіть кутовий коефіцієнт дотичної до графіка функції ${M(`f(x) = ${f}`)} у точці з абсцисою ${M(`x_0 = ${x0}`)}.`,
      value: v,
      steps: [`$f'(x) = ${poly([[2, 'x'], [b, '']])}$.`, `$k = f'(${x0}) = 2 \\cdot ${par(x0)} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${v}$.`],
      solutionFigure: (() => {
        const fx = (x: number) => x * x + b * x + c;
        const y0 = fx(x0);
        const tan = (x: number) => y0 + v * (x - x0);
        const xr: [number, number] = [x0 - 3, x0 + 3];
        const [lo, hi] = yRange(fx, xr[0], xr[1]);
        return plot({ x: xr, y: [lo - 1, hi + 1], curves: [{ f: fx, from: xr[0], to: xr[1] }, { f: tan, from: xr[0], to: xr[1], bold: false }], marks: [{ at: [x0, y0], label: `k = ${fmt(v)}`, push: [v > 0 ? 1 : v < 0 ? -1 : 0, -1] }] });
      })(),
    };
  },
};

const velocity: Prototype = {
  id: 'm21-velocity',
  topic: 'm21',
  title: 'Фізичний зміст похідної',
  difficulty: 2,
  rule: 'Якщо $s(t)$ — закон руху, то швидкість $v(t) = s\'(t)$, а прискорення $a(t) = v\'(t)$.',
  trap: 'Швидкість — похідна шляху, а не сам шлях у момент $t$.',
  generate(rng) {
    const a = rng.int(1, 5);
    const b = rng.int(-6, 10);
    const c = rng.int(0, 20);
    const t0 = rng.int(1, 6);
    const cubic = rng.next() < 0.3;
    if (cubic) {
      const v = 3 * t0 * t0 + 2 * a * t0 + b;
      return {
        kind: 'short_answer',
        stem: `Точка рухається прямолінійно за законом ${M(`s(t) = ${poly([[1, 't^3'], [a, 't^2'], [b, 't'], [c, '']])}`)} (${M('s')} — у метрах, ${M('t')} — у секундах). Знайдіть швидкість точки в момент ${M(`t = ${t0}`)} с.`,
        value: v,
        unit: 'м/с',
        steps: [`$v(t) = s'(t) = ${poly([[3, 't^2'], [2 * a, 't'], [b, '']])}$.`, `$v(${t0}) = 3 \\cdot ${t0 * t0} + ${2 * a} \\cdot ${t0} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${v}$ м/с.`],
      };
    }
    const v = 2 * a * t0 + b;
    return {
      kind: 'short_answer',
      stem: `Точка рухається прямолінійно за законом ${M(`s(t) = ${poly([[a, 't^2'], [b, 't'], [c, '']])}`)} (${M('s')} — у метрах, ${M('t')} — у секундах). Знайдіть швидкість точки в момент ${M(`t = ${t0}`)} с.`,
      value: v,
      unit: 'м/с',
      steps: [`$v(t) = s'(t) = ${poly([[2 * a, 't'], [b, '']])}$.`, `$v(${t0}) = ${2 * a} \\cdot ${t0} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${v}$ м/с.`],
    };
  },
};

const product: Prototype = {
  id: 'm21-product',
  topic: 'm21',
  title: 'Похідна добутку',
  difficulty: 3,
  rule: '$(uv)\' = u\'v + uv\'$',
  trap: 'Похідна добутку не дорівнює добутку похідних.',
  generate(rng) {
    const a = rng.int(-5, 5);
    const b = rng.int(-5, 5);
    const x0 = rng.int(-3, 3);
    // f = (x + a)(x² + b), f' = (x² + b) + (x + a)·2x
    const v = x0 * x0 + b + (x0 + a) * 2 * x0;
    const u = poly([[1, 'x'], [a, '']]);
    const w = poly([[1, 'x^2'], [b, '']]);
    return {
      kind: 'short_answer',
      stem: `Знайдіть ${M(`f'(${x0})`)}, якщо ${M(`f(x) = (${u})(${w})`)}.`,
      value: v,
      steps: [
        `$f'(x) = 1 \\cdot (${w}) + (${u}) \\cdot 2x$.`,
        `$f'(${x0}) = (${x0 * x0 + b}) + (${x0 + a}) \\cdot ${2 * x0} = ${v}$.`,
      ],
    };
  },
};

const tangentGraph: Prototype = {
  id: 'm21-tangent-graph',
  topic: 'm21',
  title: 'Похідна за графіком дотичної',
  difficulty: 2,
  rule: "$f'(x_0)$ дорівнює кутовому коефіцієнту дотичної: візьміть на дотичній дві точки з цілими координатами і поділіть зміну $y$ на зміну $x$: $k = \\dfrac{\\Delta y}{\\Delta x}$.",
  trap: "Якщо дотична йде вниз (зліва направо), то $f'(x_0) < 0$. Ділимо $\\Delta y$ на $\\Delta x$, а не навпаки.",
  generate(rng) {
    for (;;) {
      const x0 = rng.int(-2, 2);
      const y0 = rng.int(-2, 2);
      const dx = rng.pick([1, 2, 3, 4] as const);
      const dy = rng.pick([-4, -3, -2, -1, 1, 2, 3, 4] as const);
      const k = dy / dx;
      if (Math.abs(k * 100 - Math.round(k * 100)) > 1e-9) continue;
      const side = rng.next() < 0.5 ? 1 : -1;
      const [x1, y1] = [x0 + side * dx, y0 + side * dy];
      if (Math.abs(x1) > 5) continue;
      const cq = rng.pick([0.35, 0.5, -0.35, -0.5] as const);
      const cc = rng.pick([0, 0.06, -0.06] as const);
      const f = (x: number) => y0 + k * (x - x0) + cq * (x - x0) ** 2 + cc * (x - x0) ** 3;
      const tan = (x: number) => y0 + k * (x - x0);
      const xr: [number, number] = [Math.min(x0, x1) - 2, Math.max(x0, x1) + 2];
      const yr: [number, number] = [Math.min(y0, y1) - 2.5, Math.max(y0, y1) + 2.5];
      const graph = { x: xr, y: yr, curves: [{ f, from: xr[0] - 1, to: xr[1] + 1 }, { f: tan, from: xr[0] - 1, to: xr[1] + 1, bold: false }] };
      const [la, lb]: [number, number][] = side > 0 ? [[x0, y0], [x1, y1]] : [[x1, y1], [x0, y0]];
      return {
        kind: 'short_answer',
        stem: `На рисунку зображено графік функції ${M('y = f(x)')} і дотичну до нього в точці з абсцисою ${M(`x_0 = ${x0}`)}. Знайдіть ${M(`f'(${x0})`)}.`,
        value: k,
        figure: plot({ ...graph, marks: [{ at: [x0, y0] }, { at: [x1, y1] }] }),
        steps: [
          `$f'(${x0})$ — це кутовий коефіцієнт дотичної.`,
          `Дотична проходить через точки $${pt(la[0], la[1])}$ і $${pt(lb[0], lb[1])}$ (вершини клітинок).`,
          `$k = \\dfrac{\\Delta y}{\\Delta x} = \\dfrac{${lb[1]} - ${par(la[1])}}{${lb[0]} - ${par(la[0])}} = \\dfrac{${lb[1] - la[1]}}{${lb[0] - la[0]}} = ${tnum(k)}$.`,
          k < 0 ? 'Перевірка: дотична йде вниз, тож похідна від\'ємна.' : 'Перевірка: дотична йде вгору, тож похідна додатна.',
        ],
        solutionFigure: plot({
          ...graph,
          polys: [{ pts: [la, [lb[0], la[1]], lb], bold: false, dash: true }],
          marks: [{ at: [x0, y0] }, { at: [x1, y1] }],
          texts: [
            { at: [(la[0] + lb[0]) / 2, la[1]], s: `Δx = ${lb[0] - la[0]}`, push: [0, dy > 0 ? -1 : 1], small: true },
            { at: [lb[0], (la[1] + lb[1]) / 2], s: `Δy = ${fmt(lb[1] - la[1])}`, push: [1, 0], small: true },
          ],
        }),
      };
    }
  },
};

export const topic21: Topic = {
  id: 'm21',
  subject: 'math',
  number: 21,
  title: 'Похідна',
  summary: [
    'Похідна $f\'(x_0)$ — швидкість зміни функції в точці. Геометрично це кутовий коефіцієнт (тангенс кута нахилу) дотичної до графіка.',
    'Фізично: якщо $s(t)$ — шлях, то $s\'(t)$ — швидкість, а $s\'\'(t)$ — прискорення.',
    'Правила: похідна суми — сума похідних; сталий множник виноситься; $(uv)\' = u\'v + uv\'$.',
  ],
  formulas: [
    { name: 'Степінь', tex: "(x^n)' = nx^{n - 1}" },
    { name: 'Тригонометричні', tex: "(\\sin x)' = \\cos x,\\quad (\\cos x)' = -\\sin x" },
    { name: 'Показникова і логарифм', tex: "(e^x)' = e^x,\\quad (\\ln x)' = \\dfrac{1}{x}" },
    { name: 'Добуток', tex: "(uv)' = u'v + uv'" },
    { name: 'Частка', tex: "\\left(\\dfrac{u}{v}\\right)' = \\dfrac{u'v - uv'}{v^2}" },
  ],
  prototypes: [powerValue, table, tangentSlope, tangentGraph, velocity, product],
};
