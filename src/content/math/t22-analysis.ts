import type { Prototype, Topic } from '../../engine/types';
import type { P } from '../../engine/figure';
import { n } from './fig';
import { plot, yRange } from './graphs';
import { M, poly } from './tex';

const fmt = (x: number) => n(x).replace('-', '−');

const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);

const extremum: Prototype = {
  id: 'm22-extremum',
  topic: 'm22',
  title: 'Точки екстремуму',
  difficulty: 2,
  rule: 'Критичні точки — де $f\'(x) = 0$. Якщо похідна змінює знак з «+» на «−», це точка максимуму; з «−» на «+» — мінімуму.',
  trap: 'Точка максимуму — це значення $x$, а не значення функції в ній.',
  generate(rng) {
    const a = rng.int(1, 5);
    const shift = rng.int(-6, 6);
    // f = x³ − 3a²x + shift; f' = 3(x − a)(x + a): max у −a, min у a
    const askMax = rng.next() < 0.5;
    const f = poly([[1, 'x^3'], [-3 * a * a, 'x'], [shift, '']]);
    return {
      kind: 'short_answer',
      stem: `Знайдіть точку ${askMax ? 'максимуму' : 'мінімуму'} функції ${M(`f(x) = ${f}`)}.`,
      value: askMax ? -a : a,
      steps: [
        `$f'(x) = 3x^2 - ${3 * a * a} = 3(x - ${a})(x + ${a})$; критичні точки $x = \\pm ${a}$.`,
        `Знаки $f'$: на $(-\\infty;\\ ${-a})$ «+», на $(${-a};\\ ${a})$ «−», на $(${a};\\ +\\infty)$ «+».`,
        askMax ? `З «+» на «−» у точці $x = ${-a}$ — максимум.` : `З «−» на «+» у точці $x = ${a}$ — мінімум.`,
      ],
      solutionFigure: (() => {
        const fx = (x: number) => x ** 3 - 3 * a * a * x + shift;
        return plot({
          sketch: true,
          x: [-2 * a, 2 * a],
          y: [fx(-2 * a), fx(2 * a)],
          curves: [{ f: fx, from: -2 * a, to: 2 * a }],
          marks: [{ at: [-a, fx(-a)], label: 'max', push: [0, 1], guides: 'x' }, { at: [a, fx(a)], label: 'min', push: [0, -1], guides: 'x' }],
          xticks: [-a, a],
        });
      })(),
    };
  },
};

const segmentMax: Prototype = {
  id: 'm22-segment',
  topic: 'm22',
  title: 'Найбільше і найменше значення на відрізку',
  difficulty: 3,
  rule: 'Знайдіть значення функції на кінцях відрізка і в критичних точках, що лежать усередині, і виберіть найбільше (найменше).',
  trap: 'Критична точка поза відрізком не враховується.',
  generate(rng) {
    for (;;) {
      const p = rng.int(-3, 4);
      const q = rng.int(-6, 6);
      const l = rng.int(-5, 2);
      const r = l + rng.int(2, 6);
      // f = (x − p)² + q = x² − 2px + p² + q
      const f = (x: number) => (x - p) ** 2 + q;
      const pts = [l, r, ...(p > l && p < r ? [p] : [])];
      const vals = pts.map(f);
      const askMax = rng.next() < 0.5;
      const v = askMax ? Math.max(...vals) : Math.min(...vals);
      if (askMax && f(l) === f(r)) continue;
      const fx = poly([[1, 'x^2'], [-2 * p, 'x'], [p * p + q, '']]);
      return {
        kind: 'short_answer',
        stem: `Знайдіть ${askMax ? 'найбільше' : 'найменше'} значення функції ${M(`f(x) = ${fx}`)} на відрізку ${M(`[${l};\\ ${r}]`)}.`,
        value: v,
        steps: [
          `$f'(x) = ${poly([[2, 'x'], [-2 * p, '']])} = 0$ при $x = ${p}$${p > l && p < r ? ' — точка всередині відрізка' : ' — не лежить усередині відрізка'}.`,
          `${pts.map((x) => `$f(${x}) = ${f(x)}$`).join(', ')}.`,
          `${askMax ? 'Найбільше' : 'Найменше'}: $${v}$.`,
        ],
        solutionFigure: (() => {
          const xr: [number, number] = [Math.min(l, p) - 1.5, Math.max(r, p) + 1.5];
          const [lo, hi] = yRange(f, xr[0], xr[1]);
          const best = pts.find((x) => f(x) === v)!;
          return plot({
            sketch: true,
            x: xr,
            y: [lo - 1, hi + 1],
            curves: [{ f, from: xr[0], to: xr[1], bold: false }, { f, from: l, to: r }],
            vlines: [l, r],
            marks: pts.map((x) => ({ at: [x, f(x)] as P, label: x === best ? `${askMax ? 'max' : 'min'} = ${fmt(v)}` : undefined, push: (x === p ? [0, 1] : x > p ? [-1, 0.5] : [1, 0.5]) as P })),
            xticks: [...new Set([l, r, ...(p > l && p < r ? [p] : [])])],
          });
        })(),
      };
    }
  },
};

const monotonic: Prototype = {
  id: 'm22-monotonic',
  topic: 'm22',
  title: 'Проміжки монотонності',
  difficulty: 2,
  rule: 'Де $f\'(x) > 0$, функція зростає; де $f\'(x) < 0$ — спадає.',
  generate(rng) {
    const a = rng.int(1, 4);
    const c = rng.int(-5, 5);
    // f = x³ − 3a·x² + c ⇒ f' = 3x(x − 2a): спадає на [0; 2a]
    const askDec = rng.next() < 0.5;
    const f = poly([[1, 'x^3'], [-3 * a, 'x^2'], [c, '']]);
    const dec = `[0;\\ ${2 * a}]`;
    const ans = askDec ? dec : `(-\\infty;\\ 0]\\ \\text{і}\\ [${2 * a};\\ +\\infty)`;
    return {
      kind: 'single_choice',
      stem: `Укажіть ${askDec ? 'проміжок спадання' : 'проміжки зростання'} функції ${M(`f(x) = ${f}`)}.`,
      correct: M(ans),
      distractors: [
        M(askDec ? `(-\\infty;\\ 0]\\ \\text{і}\\ [${2 * a};\\ +\\infty)` : dec),
        M(askDec ? `[0;\\ ${a}]` : `(-\\infty;\\ 0]\\ \\text{і}\\ [${a};\\ +\\infty)`),
        M(askDec ? `[${-2 * a};\\ 0]` : `[${2 * a};\\ +\\infty)`),
        M(askDec ? `[0;\\ ${3 * a}]` : `(-\\infty;\\ ${-2 * a}]\\ \\text{і}\\ [0;\\ +\\infty)`),
        M('(-\\infty;\\ +\\infty)'),
      ],
      steps: [`$f'(x) = 3x^2 - ${6 * a}x = 3x(x - ${2 * a})$; нулі: $0$ і $${2 * a}$.`, `$f' < 0$ між коренями — на $${dec}$ функція спадає; поза ними $f' > 0$ — зростає.`],
      solutionFigure: (() => {
        const fx = (x: number) => x ** 3 - 3 * a * x * x + c;
        return plot({
          sketch: true,
          x: [-a, 3 * a],
          y: [fx(-a), c + a ** 3],
          curves: [{ f: fx, from: -a, to: 3 * a }],
          marks: [{ at: [0, c], guides: 'x' }, { at: [2 * a, fx(2 * a)], guides: 'x' }],
          xticks: [2 * a],
          texts: [{ at: [a, fx(a)], s: 'спадає', push: [1, 0.3], small: true }],
        });
      })(),
    };
  },
};

const extremumValue: Prototype = {
  id: 'm22-extremum-value',
  topic: 'm22',
  title: 'Значення функції в точці екстремуму',
  difficulty: 2,
  rule: 'Спершу знайдіть точку екстремуму з умови $f\'(x) = 0$, потім обчисліть значення функції в ній.',
  trap: 'Питають значення функції (максимум), а не точку максимуму.',
  generate(rng) {
    const p = rng.int(-4, 4);
    const q = rng.int(-9, 9);
    const a = rng.pick([-1, -2] as const);
    // f = a(x − p)² + q, максимум q у точці p
    const f = poly([[a, 'x^2'], [-2 * a * p, 'x'], [a * p * p + q, '']]);
    return {
      kind: 'short_answer',
      stem: `Знайдіть максимум функції ${M(`f(x) = ${f}`)}.`,
      value: q,
      steps: [`$f'(x) = ${poly([[2 * a, 'x'], [-2 * a * p, '']])} = 0$ при $x = ${p}$.`, `$f(${p}) = ${a} \\cdot ${par(p)}^2 + ${par(-2 * a * p)} \\cdot ${par(p)} + ${par(a * p * p + q)} = ${q}$.`],
      solutionFigure: plot({
        x: [p - 3, p + 3],
        y: [q - 6, Math.max(q, 0) + 2],
        curves: [{ f: (x) => a * (x - p) ** 2 + q, from: p - 4, to: p + 4 }],
        marks: [{ at: [p, q], label: `max (${p}; ${fmt(q)})`, push: [0, 1], guides: true }],
      }),
    };
  },
};

const derivativeGraph: Prototype = {
  id: 'm22-derivative-graph',
  topic: 'm22',
  title: 'Екстремуми за графіком похідної',
  difficulty: 3,
  rule: "На графіку $y = f'(x)$ дивимось на знак: вище осі $Ox$ — $f$ зростає, нижче — спадає. Точка, де графік $f'$ перетинає вісь з «+» на «−», — максимум $f$; з «−» на «+» — мінімум.",
  trap: "Це графік похідної, а не самої функції: його вершини нічого не означають. А точка, де графік $f'$ лише торкається осі, не є екстремумом — знак не змінюється.",
  generate(rng) {
    for (;;) {
      const count = rng.int(2, 3);
      const roots: number[] = [];
      let x = rng.int(-5, -2);
      for (let i = 0; i < count; i++) {
        roots.push(x);
        x += rng.int(2, 3);
      }
      if (roots[roots.length - 1] > 5) continue;
      const mult = roots.map(() => 1);
      if (rng.next() < 0.45) mult[rng.int(0, count - 1)] = 2;
      const sgn = rng.next() < 0.5 ? 1 : -1;
      const g = (t: number) => sgn * roots.reduce((s, r, i) => s * (t - r) ** mult[i], 1);
      const a = roots[0] - 1;
      const b = roots[roots.length - 1] + 1;
      if (a < -7 || b > 7) continue;
      // М'яке стискання (арктангенс): знаки й нулі ті самі, а кожен горбик помітний, навіть малий.
      const edges0 = [a, ...roots, b];
      const bump = Math.min(...edges0.slice(0, -1).map((l, i) => Math.max(...yRange(g, l, edges0[i + 1]).map(Math.abs))));
      const d = (t: number) => ((3.5 * 2) / Math.PI) * Math.atan(g(t) / (1.5 * bump));
      const sign = (t: number) => (g(t) > 0 ? '+' : '−');
      const changes = roots.filter((_, i) => mult[i] === 1);
      const maxes = changes.filter((r) => g(r - 0.5) > 0);
      const mins = changes.filter((r) => g(r - 0.5) < 0);
      let kind = rng.pick(['max', 'min', 'count'] as const);
      if (kind === 'max' && maxes.length !== 1) kind = mins.length === 1 ? 'min' : 'count';
      if (kind === 'min' && mins.length !== 1) kind = maxes.length === 1 ? 'max' : 'count';
      const edges = [a, ...roots, b];
      const signs = edges.slice(0, -1).map((l, i) => ({ mid: (l + edges[i + 1]) / 2, s: sign((l + edges[i + 1]) / 2) }));
      const graph = { x: [a, b] as [number, number], y: [-3.8, 3.8] as [number, number], curves: [{ f: d, from: a, to: b }] };
      const ends = [{ at: [a, d(a)] as P }, { at: [b, d(b)] as P }];
      const name = { at: [b, d(b)] as P, s: "y = f′(x)", push: [1, 0] as P, small: true };
      const value = kind === 'max' ? maxes[0] : kind === 'min' ? mins[0] : changes.length;
      const touch = roots.filter((_, i) => mult[i] === 2);
      return {
        kind: 'short_answer',
        stem: `На рисунку зображено графік похідної ${M("y = f'(x)")} функції ${M('f')}, визначеної на відрізку ${M(`[${a};\\ ${b}]`)}. ${kind === 'count' ? `Скільки точок екстремуму має функція ${M('f')}?` : `Укажіть точку ${kind === 'max' ? 'максимуму' : 'мінімуму'} функції ${M('f')}.`}`,
        value,
        figure: plot({ ...graph, marks: ends, texts: [name] }),
        steps: [
          `Знаки $f'$ на проміжках між нулями: ${signs.map((t) => `«${t.s}»`).join(', ')} (вище осі — «+», нижче — «−»).`,
          changes.length ? `Знак змінюється в точках ${changes.map((r) => `$x = ${r}$`).join(', ')}${touch.length ? `; у точці $x = ${touch[0]}$ графік лише торкається осі — це не екстремум` : ''}.` : 'Знак ніде не змінюється.',
          kind === 'count'
            ? `Точок екстремуму: $${changes.length}$.`
            : `З «${kind === 'max' ? '+' : '−'}» на «${kind === 'max' ? '−' : '+'}» знак змінюється в точці $x = ${value}$ — це ${kind === 'max' ? 'максимум' : 'мінімум'}.`,
        ],
        solutionFigure: plot({
          ...graph,
          marks: [...ends, ...roots.map((r) => ({ at: [r, 0] as P }))],
          texts: [
            name,
            ...signs.map((t) => ({ at: [t.mid, 0] as P, s: t.s, push: [0, t.s === '+' ? -1 : 1] as P, off: 14 })),
          ],
        }),
      };
    }
  },
};

export const topic22: Topic = {
  id: 'm22',
  subject: 'math',
  number: 22,
  title: 'Дослідження функції',
  summary: [
    'Знак похідної показує поведінку функції: $f\' > 0$ — зростає, $f\' < 0$ — спадає.',
    'Точки, де $f\'(x) = 0$ (або не існує), — критичні. Якщо в критичній точці похідна змінює знак з «+» на «−», це максимум; з «−» на «+» — мінімум.',
    'Найбільше і найменше значення на відрізку шукаємо серед значень на кінцях і в критичних точках усередині.',
  ],
  formulas: [
    { name: 'Критичні точки', tex: "f'(x) = 0" },
    { name: 'Максимум', tex: "f': + \\to -" },
    { name: 'Мінімум', tex: "f': - \\to +" },
  ],
  prototypes: [monotonic, extremum, extremumValue, derivativeGraph, segmentMax],
};
