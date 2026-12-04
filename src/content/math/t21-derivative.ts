import type { Prototype, Topic } from '../../engine/types';
import { M, poly } from './tex';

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
  prototypes: [powerValue, table, tangentSlope, velocity, product],
};
