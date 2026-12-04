import type { Prototype, Topic } from '../../engine/types';
import { M, poly } from './tex';

const square: Prototype = {
  id: 'm06-square',
  topic: 'm06',
  title: 'Квадрат суми і різниці',
  difficulty: 1,
  rule: '$(a + b)^2 = a^2 + 2ab + b^2$, $\\;(a - b)^2 = a^2 - 2ab + b^2$',
  trap: '$(a + b)^2 \\ne a^2 + b^2$ — не забудьте подвоєний добуток $2ab$.',
  generate(rng) {
    const k = rng.int(1, 5);
    const b = rng.pick([-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7] as const);
    const inner = poly([[k, 'x'], [b, '']]);
    const sq = (c2: number, c1: number, c0: number) => M(poly([[c2, 'x^2'], [c1, 'x'], [c0, '']]));
    return {
      kind: 'single_choice',
      stem: `Розкрийте дужки: ${M(`(${inner})^2`)}.`,
      correct: sq(k * k, 2 * k * b, b * b),
      distractors: [sq(k * k, 0, b * b), sq(k * k, k * b, b * b), sq(k * k, -2 * k * b, b * b), sq(k, 2 * k * b, b * b), sq(k * k, 2 * k * b, -b * b), sq(2 * k, 2 * b, 0)],
      steps: [
        `$a = ${k === 1 ? '' : k}x$, $b = ${b}$.`,
        `$(${inner})^2 = ${k === 1 ? 'x' : `(${k}x)`}^2 + 2 \\cdot ${k === 1 ? '' : `${k}`}x \\cdot ${b < 0 ? `(${b})` : b} + ${b < 0 ? `(${b})` : b}^2 = ${poly([[k * k, 'x^2'], [2 * k * b, 'x'], [b * b, '']])}$.`,
      ],
    };
  },
};

const diffSquares: Prototype = {
  id: 'm06-diff-squares',
  topic: 'm06',
  title: 'Різниця квадратів в обчисленнях',
  difficulty: 2,
  rule: '$a^2 - b^2 = (a - b)(a + b)$',
  trap: 'Не підносьте великі числа до квадрата — розкладіть різницю квадратів на множники.',
  generate(rng) {
    const s = rng.pick([50, 60, 80, 100, 120, 150, 200] as const);
    // a + b = s (кругле), a − b = d (парне, менше за s) — тоді a і b цілі й додатні.
    const d = 2 * rng.int(1, 18);
    const a = (s + d) / 2;
    const b = (s - d) / 2;
    return {
      kind: 'short_answer',
      stem: `Обчисліть ${M(`${a}^2 - ${b}^2`)}.`,
      value: a * a - b * b,
      steps: [`$${a}^2 - ${b}^2 = (${a} - ${b})(${a} + ${b}) = ${a - b} \\cdot ${a + b} = ${a * a - b * b}$.`],
    };
  },
};

const mental: Prototype = {
  id: 'm06-mental',
  topic: 'm06',
  title: 'Усний рахунок через формули',
  difficulty: 1,
  rule: '$(a - b)(a + b) = a^2 - b^2$, $\\;(a \\pm b)^2 = a^2 \\pm 2ab + b^2$: беремо $a$ круглим, і рахувати стає легко.',
  trap: 'У $(a - b)(a + b)$ квадрат $b^2$ віднімається, а не додається.',
  generate(rng) {
    const mode = rng.pick(['product', 'square', 'five'] as const);
    if (mode === 'product') {
      // (R − d)(R + d) = R² − d²
      const R = rng.pick([20, 30, 40, 50, 60, 70, 80, 90, 100]);
      const d = rng.int(1, 9);
      const v = R * R - d * d;
      return {
        kind: 'short_answer',
        stem: `Обчисліть ${M(`${R - d} \\cdot ${R + d}`)}.`,
        value: v,
        steps: [`Числа $${R - d}$ і $${R + d}$ однаково віддалені від $${R}$: це $(${R} - ${d})(${R} + ${d})$.`, `За різницею квадратів: $${R}^2 - ${d}^2 = ${R * R} - ${d * d} = ${v}$.`],
      };
    }
    if (mode === 'square') {
      // (R ± d)²
      const R = rng.pick([30, 40, 50, 60, 70, 80, 90, 100]);
      const d = rng.int(1, 2);
      const plus = rng.next() < 0.5;
      const n = plus ? R + d : R - d;
      const v = n * n;
      return {
        kind: 'short_answer',
        stem: `Обчисліть ${M(`${n}^2`)}.`,
        value: v,
        steps: [`$${n} = ${R} ${plus ? '+' : '-'} ${d}$.`, `$(${R} ${plus ? '+' : '-'} ${d})^2 = ${R * R} ${plus ? '+' : '-'} ${2 * R * d} + ${d * d} = ${v}$.`],
      };
    }
    // (10k + 5)²
    const k = rng.int(1, 9);
    const n = 10 * k + 5;
    const v = n * n;
    return {
      kind: 'short_answer',
      stem: `Обчисліть ${M(`${n}^2`)}.`,
      value: v,
      steps: [`$(${10 * k} + 5)^2 = ${100 * k * k} + 2 \\cdot ${10 * k} \\cdot 5 + 25 = ${100 * k * k} + ${100 * k} + 25 = ${v}$.`],
      shortcut: [`Число закінчується на 5: помнож число десятків на наступне за ним і допиши 25.`, `$${k} \\cdot ${k + 1} = ${k * (k + 1)}$, дописуємо 25: $${v}$.`],
    };
  },
};

const factor: Prototype = {
  id: 'm06-factor',
  topic: 'm06',
  title: 'Розкладання на множники',
  difficulty: 2,
  rule: 'Спершу винесіть спільний множник, потім шукайте формулу: $a^2 - b^2 = (a - b)(a + b)$, $a^2 \\pm 2ab + b^2 = (a \\pm b)^2$.',
  generate(rng) {
    const kind = rng.pick(['diff', 'common', 'square'] as const);
    if (kind === 'diff') {
      const k = rng.int(1, 4);
      const m = rng.int(1, 9);
      const kx = k === 1 ? 'x' : `${k}x`;
      return {
        kind: 'single_choice',
        stem: `Розкладіть на множники: ${M(`${poly([[k * k, 'x^2'], [-m * m, '']])}`)}.`,
        correct: M(`(${kx} - ${m})(${kx} + ${m})`),
        distractors: [M(`(${kx} - ${m})^2`), M(`(${kx} + ${m})^2`), M(`(${kx} - ${m * m})(${kx} + ${m * m})`), M(`${k * k}(x - ${m})(x + ${m})`), M(`(${kx} - ${m})(${kx} - ${m})`)],
        steps: [`$${poly([[k * k, 'x^2'], [-m * m, '']])} = (${kx})^2 - ${m}^2$.`, `За формулою різниці квадратів: $(${kx} - ${m})(${kx} + ${m})$.`],
      };
    }
    if (kind === 'common') {
      const a = rng.int(2, 9);
      const b = rng.int(1, 9);
      return {
        kind: 'single_choice',
        stem: `Розкладіть на множники: ${M(poly([[a, 'x^2'], [-a * b, 'x']]))}.`,
        correct: M(`${a}x(x - ${b})`),
        distractors: [M(`${a}x(x - ${a * b})`), M(`x(${a}x - ${b})`), M(`${a}(x^2 - ${b})`), M(`${a}x(x + ${b})`), M(`${a}x^2(1 - ${b})`)],
        steps: [`Спільний множник $${a}x$: $${a}x \\cdot x - ${a}x \\cdot ${b} = ${a}x(x - ${b})$.`],
      };
    }
    const m = rng.int(1, 9);
    const sign = rng.next() < 0.5 ? 1 : -1;
    return {
      kind: 'single_choice',
      stem: `Розкладіть на множники: ${M(poly([[1, 'x^2'], [2 * m * sign, 'x'], [m * m, '']]))}.`,
      correct: M(`(x ${sign > 0 ? '+' : '-'} ${m})^2`),
      distractors: [M(`(x ${sign > 0 ? '-' : '+'} ${m})^2`), M(`(x - ${m})(x + ${m})`), M(`(x ${sign > 0 ? '+' : '-'} ${2 * m})^2`), M(`(x ${sign > 0 ? '+' : '-'} ${m * m})^2`), M(`x(x ${sign > 0 ? '+' : '-'} ${2 * m})`)],
      steps: [`$${m * m} = ${m}^2$, а $${2 * m}x = 2 \\cdot x \\cdot ${m}$ — це повний квадрат.`, `$(x ${sign > 0 ? '+' : '-'} ${m})^2$.`],
    };
  },
};

const simplifyValue: Prototype = {
  id: 'm06-simplify-value',
  topic: 'm06',
  title: 'Спростіть і обчисліть',
  difficulty: 3,
  rule: 'Спершу спростіть вираз (розкрийте дужки, зведіть подібні), а потім підставте число — так менше обчислень.',
  generate(rng) {
    const a = rng.int(1, 6);
    const b = rng.int(1, 6);
    const x0 = rng.pick([-3, -2, -1, 2, 3, 4, 5] as const);
    // (x + a)^2 - (x - b)(x + b) = 2ax + a^2 + b^2
    const k = 2 * a;
    const c = a * a + b * b;
    const v = k * x0 + c;
    return {
      kind: 'short_answer',
      stem: `Знайдіть значення виразу ${M(`(x + ${a})^2 - (x - ${b})(x + ${b})`)}, якщо ${M(`x = ${x0}`)}.`,
      value: v,
      steps: [
        `$(x + ${a})^2 = x^2 + ${2 * a}x + ${a * a}$, $(x - ${b})(x + ${b}) = x^2 - ${b * b}$.`,
        `Різниця: $x^2 + ${2 * a}x + ${a * a} - x^2 + ${b * b} = ${k}x + ${c}$.`,
        `При $x = ${x0}$: $${k} \\cdot ${x0 < 0 ? `(${x0})` : x0} + ${c} = ${v}$.`,
      ],
    };
  },
};

export const topic06: Topic = {
  id: 'm06',
  subject: 'math',
  number: 6,
  title: 'Многочлени, формули скороченого множення',
  summary: [
    'Многочлен — сума одночленів. Щоб помножити многочлени, кожен член першого множать на кожен член другого, а потім зводять подібні.',
    'Формули скороченого множення економлять час: квадрат суми, квадрат різниці, різниця квадратів. Їх використовують в обидва боки — і щоб розкрити дужки, і щоб розкласти на множники.',
    'Розкладаючи на множники, спершу винесіть спільний множник, а потім шукайте формулу.',
  ],
  formulas: [
    { name: 'Квадрат суми', tex: '(a + b)^2 = a^2 + 2ab + b^2' },
    { name: 'Квадрат різниці', tex: '(a - b)^2 = a^2 - 2ab + b^2' },
    { name: 'Різниця квадратів', tex: 'a^2 - b^2 = (a - b)(a + b)' },
    { name: 'Сума кубів', tex: 'a^3 + b^3 = (a + b)(a^2 - ab + b^2)' },
    { name: 'Різниця кубів', tex: 'a^3 - b^3 = (a - b)(a^2 + ab + b^2)' },
  ],
  prototypes: [mental, square, diffSquares, factor, simplifyValue],
};
