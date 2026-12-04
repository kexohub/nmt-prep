import type { Prototype, Topic } from '../../engine/types';
import { M, poly } from './tex';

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
    };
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
  prototypes: [monotonic, extremum, extremumValue, segmentMax],
};
