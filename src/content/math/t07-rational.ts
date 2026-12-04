import type { Prototype, Topic } from '../../engine/types';
import { frac, M, poly } from './tex';

const xm = (a: number) => poly([[1, 'x'], [-a, '']]); // x − a
const xp = (a: number) => poly([[1, 'x'], [a, '']]); // x + a

const reduce: Prototype = {
  id: 'm07-reduce',
  topic: 'm07',
  title: 'Скорочення дробу',
  difficulty: 1,
  rule: 'Розкладіть чисельник і знаменник на множники і скоротіть однакові множники: $\\dfrac{(x - a)(x + a)}{x - a} = x + a$.',
  trap: 'Скорочувати можна лише множники, а не доданки: у $\\dfrac{x + 3}{x}$ ікс не скорочується.',
  generate(rng) {
    const a = rng.int(1, 9);
    const kind = rng.pick(['diff', 'common', 'square'] as const);
    if (kind === 'diff') {
      const minusDen = rng.next() < 0.5;
      return {
        kind: 'single_choice',
        stem: `Скоротіть дріб ${M(`\\dfrac{x^2 - ${a * a}}{${minusDen ? xm(a) : xp(a)}}`)}.`,
        correct: M(minusDen ? xp(a) : xm(a)),
        distractors: [M(minusDen ? xm(a) : xp(a)), M(`x - ${a * a}`), M(`x + ${a * a}`), M(`x^2 - ${a}`), M(`\\dfrac{1}{${minusDen ? xp(a) : xm(a)}}`)],
        steps: [`$x^2 - ${a * a} = (${xm(a)})(${xp(a)})$.`, `Скорочуємо на $${minusDen ? xm(a) : xp(a)}$: $${minusDen ? xp(a) : xm(a)}$.`],
      };
    }
    if (kind === 'common') {
      const k = rng.int(2, 6);
      return {
        kind: 'single_choice',
        stem: `Скоротіть дріб ${M(`\\dfrac{${k}x^2 - ${k * a}x}{${k}x}`)}.`,
        correct: M(xm(a)),
        distractors: [M(`x - ${k * a}`), M(`${k}x - ${a}`), M(`x^2 - ${a}`), M(xp(a)), M(`x - ${a}x`)],
        steps: [`Чисельник: $${k}x^2 - ${k * a}x = ${k}x(${xm(a)})$.`, `Скорочуємо на $${k}x$: $${xm(a)}$.`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `Скоротіть дріб ${M(`\\dfrac{x^2 - ${2 * a}x + ${a * a}}{x^2 - ${a * a}}`)}.`,
      correct: M(`\\dfrac{${xm(a)}}{${xp(a)}}`),
      distractors: [M(`\\dfrac{${xp(a)}}{${xm(a)}}`), M(`-\\dfrac{${2 * a}x}{1}`), M(`\\dfrac{${xm(a)}}{${xm(a)}}`), M(`${xm(a)}`), M(`\\dfrac{1}{${xp(a)}}`)],
      steps: [`Чисельник: $(${xm(a)})^2$; знаменник: $(${xm(a)})(${xp(a)})$.`, `Скорочуємо на $${xm(a)}$: $\\dfrac{${xm(a)}}{${xp(a)}}$.`],
    };
  },
};

const addFractions: Prototype = {
  id: 'm07-add',
  topic: 'm07',
  title: 'Додавання і віднімання дробів',
  difficulty: 2,
  rule: 'Зведіть дроби до спільного знаменника: $\\dfrac{1}{x - a} - \\dfrac{1}{x + a} = \\dfrac{(x + a) - (x - a)}{x^2 - a^2} = \\dfrac{2a}{x^2 - a^2}$.',
  trap: 'Віднімаючи чисельник, беріть його в дужки: $-(x - a) = -x + a$.',
  generate(rng) {
    const a = rng.int(1, 9);
    const plus = rng.next() < 0.5;
    const num = plus ? '2x' : `${2 * a}`;
    return {
      kind: 'single_choice',
      stem: `Спростіть вираз ${M(`\\dfrac{1}{${xm(a)}} ${plus ? '+' : '-'} \\dfrac{1}{${xp(a)}}`)}.`,
      correct: M(`\\dfrac{${num}}{x^2 - ${a * a}}`),
      distractors: [M(`\\dfrac{${plus ? `${2 * a}` : '2x'}}{x^2 - ${a * a}}`), M(`\\dfrac{2}{2x}`), M(`\\dfrac{${plus ? 2 : 0}}{x^2 - ${a * a}}`), M(`\\dfrac{${num}}{x^2 + ${a * a}}`), M(`\\dfrac{${num}}{x^2 - ${a}}`)],
      steps: [
        `Спільний знаменник $(${xm(a)})(${xp(a)}) = x^2 - ${a * a}$.`,
        plus ? `Чисельник: $(${xp(a)}) + (${xm(a)}) = 2x$.` : `Чисельник: $(${xp(a)}) - (${xm(a)}) = ${2 * a}$.`,
        `Відповідь: $\\dfrac{${num}}{x^2 - ${a * a}}$.`,
      ],
    };
  },
};

const evaluate: Prototype = {
  id: 'm07-evaluate',
  topic: 'm07',
  title: 'Значення дробового виразу',
  difficulty: 2,
  rule: 'Спершу спростіть дріб, потім підставте значення змінної.',
  generate(rng) {
    for (;;) {
      const a = rng.int(1, 8);
      const b = rng.int(1, 8);
      const x0 = rng.pick([-6, -5, -4, -3, 3, 4, 5, 6, 7, 8, 9, 11, 12] as const);
      if (x0 === a || x0 === -a || x0 === -b) continue;
      // (x² − a²)/(x − a) · 1/(x + b)… простіше: (x² − a²)/(x − a) + b = x + a + b
      const v = x0 + a + b;
      return {
        kind: 'short_answer',
        stem: `Знайдіть значення виразу ${M(`\\dfrac{x^2 - ${a * a}}{${xm(a)}} + ${b}`)} при ${M(`x = ${x0}`)}.`,
        value: v,
        steps: [`$\\dfrac{(${xm(a)})(${xp(a)})}{${xm(a)}} = ${xp(a)}$.`, `Вираз дорівнює $x + ${a + b}$; при $x = ${x0}$: $${x0} + ${a + b} = ${v}$.`],
      };
    }
  },
};

const undefinedAt: Prototype = {
  id: 'm07-undefined',
  topic: 'm07',
  title: 'Коли дріб не має змісту',
  difficulty: 1,
  rule: 'Дріб не має змісту, коли його знаменник дорівнює нулю.',
  trap: 'Дивимося на знаменник, а не на чисельник: нуль у чисельнику цілком допустимий.',
  generate(rng) {
    const a = rng.int(1, 9);
    const b = rng.int(1, 9);
    const kind = rng.pick(['linear', 'square'] as const);
    if (kind === 'linear') {
      const k = rng.int(2, 5);
      const root = frac(a, k);
      return {
        kind: 'single_choice',
        stem: `При якому значенні ${M('x')} вираз ${M(`\\dfrac{x + ${b}}{${k}x - ${a}}`)} не має змісту?`,
        correct: M(`x = ${root}`),
        distractors: [M(`x = -${b}`), M(`x = ${a}`), M(`x = ${k * a}`), M(`x = ${frac(-a, k)}`), M(`x = ${frac(k, a)}`), M('x = 0')],
        steps: [`Знаменник дорівнює нулю: $${k}x - ${a} = 0$.`, `$x = ${root}$.`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `При яких значеннях ${M('x')} вираз ${M(`\\dfrac{x - ${b}}{x^2 - ${a * a}}`)} не має змісту?`,
      correct: M(`x = ${a}\\ \\text{і}\\ x = -${a}`),
      distractors: [M(`x = ${a}`), M(`x = ${b}`), M(`x = ${a * a}`), M(`x = ${a * a}\\ \\text{і}\\ x = -${a * a}`), M(`x = ${b}\\ \\text{і}\\ x = ${a}`)],
      steps: [`Знаменник дорівнює нулю: $x^2 - ${a * a} = 0$.`, `$x^2 = ${a * a}$, $x = \\pm ${a}$.`],
    };
  },
};

export const topic07: Topic = {
  id: 'm07',
  subject: 'math',
  number: 7,
  title: 'Дробово-раціональні вирази',
  summary: [
    'Дробово-раціональний вираз — дріб, у знаменнику якого є змінна. Він не має змісту при тих значеннях змінної, де знаменник дорівнює нулю.',
    'Щоб скоротити дріб, розкладіть чисельник і знаменник на множники (спільний множник, формули скороченого множення) і поділіть на однаковий множник.',
    'Додають і віднімають дроби так само, як числові: зводять до спільного знаменника.',
  ],
  formulas: [
    { name: 'Основна властивість дробу', tex: '\\dfrac{ac}{bc} = \\dfrac{a}{b},\\ c \\ne 0' },
    { name: 'Додавання', tex: '\\dfrac{a}{b} + \\dfrac{c}{d} = \\dfrac{ad + bc}{bd}' },
    { name: 'Множення і ділення', tex: '\\dfrac{a}{b} \\cdot \\dfrac{c}{d} = \\dfrac{ac}{bd},\\quad \\dfrac{a}{b} : \\dfrac{c}{d} = \\dfrac{ad}{bc}' },
  ],
  prototypes: [undefinedAt, reduce, evaluate, addFractions],
};
