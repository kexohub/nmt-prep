import type { Prototype, Topic } from '../../engine/types';
import { M, poly } from './tex';

const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);

const absValue: Prototype = {
  id: 'm02-abs-value',
  topic: 'm02',
  title: 'Модуль числа',
  difficulty: 1,
  rule: "Модуль — відстань від числа до нуля: $|a| = a$, якщо $a \\ge 0$, і $|a| = -a$, якщо $a < 0$. Модуль завжди невід'ємний.",
  trap: 'Спершу обчисліть вираз під модулем, а вже потім беріть модуль: $|3 - 8| = |-5| = 5$.',
  generate(rng) {
    const a = rng.int(-9, 9);
    const b = rng.int(2, 15);
    const c = rng.int(-12, -2);
    const k = rng.int(2, 4);
    const v = Math.abs(a - b) - k * Math.abs(c);
    return {
      kind: 'short_answer',
      stem: `Обчисліть ${M(`|${a} - ${b}| - ${k} \\cdot |${c}|`)}.`,
      value: v,
      steps: [`$|${a} - ${b}| = |${a - b}| = ${Math.abs(a - b)}$, $|${c}| = ${-c}$.`, `$${Math.abs(a - b)} - ${k} \\cdot ${-c} = ${v}$.`],
    };
  },
};

const absEquation: Prototype = {
  id: 'm02-abs-equation',
  topic: 'm02',
  title: 'Рівняння з модулем',
  difficulty: 2,
  rule: 'Рівняння $|x - a| = b$ при $b > 0$ має два корені: $x = a + b$ і $x = a - b$; при $b = 0$ — один; при $b < 0$ — жодного.',
  trap: 'Не загубіть другий корінь: модуль «знімається» з двома знаками.',
  generate(rng) {
    const a = rng.int(-8, 8);
    const b = rng.int(1, 9);
    const ask = rng.pick(['sum', 'product', 'max'] as const);
    const [x1, x2] = [a - b, a + b];
    const v = ask === 'sum' ? x1 + x2 : ask === 'product' ? x1 * x2 : x2;
    const what = ask === 'sum' ? 'суму коренів' : ask === 'product' ? 'добуток коренів' : 'більший корінь';
    return {
      kind: 'short_answer',
      stem: `Розв'яжіть рівняння ${M(`|${poly([[1, 'x'], [-a, '']])}| = ${b}`)}. У відповіді запишіть ${what}.`,
      value: v,
      steps: [
        `$${poly([[1, 'x'], [-a, '']])} = ${b}$ або $${poly([[1, 'x'], [-a, '']])} = -${b}$.`,
        `$x_1 = ${x2}$, $x_2 = ${x1}$.`,
        ask === 'sum' ? `Сума: $${x2} + ${par(x1)} = ${v}$.` : ask === 'product' ? `Добуток: $${x2} \\cdot ${par(x1)} = ${v}$.` : `Більший корінь: $${x2}$.`,
      ],
    };
  },
};

const absInequality: Prototype = {
  id: 'm02-abs-inequality',
  topic: 'm02',
  title: 'Нерівність з модулем',
  difficulty: 3,
  rule: '$|x - a| < b \\iff a - b < x < a + b$ (точки ближче до $a$, ніж на $b$); $|x - a| > b \\iff x < a - b$ або $x > a + b$.',
  trap: 'Нерівність «менше» дає один проміжок, «більше» — два.',
  generate(rng) {
    const a = rng.int(-6, 6);
    const b = rng.int(1, 7);
    const less = rng.next() < 0.6;
    const strict = rng.next() < 0.5;
    const [lo, hi] = [a - b, a + b];
    const sign = less ? (strict ? '<' : '\\le') : strict ? '>' : '\\ge';
    const inside = strict ? `(${lo};\\ ${hi})` : `[${lo};\\ ${hi}]`;
    const outside = strict ? `(-\\infty;\\ ${lo}) \\cup (${hi};\\ +\\infty)` : `(-\\infty;\\ ${lo}] \\cup [${hi};\\ +\\infty)`;
    const ans = less ? inside : outside;
    const swapped = strict ? `(${-hi};\\ ${-lo})` : `[${-hi};\\ ${-lo}]`;
    return {
      kind: 'single_choice',
      stem: `Розв'яжіть нерівність ${M(`|${poly([[1, 'x'], [-a, '']])}| ${sign} ${b}`)}.`,
      correct: M(ans),
      distractors: [M(less ? outside : inside), M(swapped), M(strict ? `(-${b};\\ ${b})` : `[-${b};\\ ${b}]`), M(strict ? `(${lo};\\ +\\infty)` : `[${lo};\\ +\\infty)`), M(strict ? `(-\\infty;\\ ${hi})` : `(-\\infty;\\ ${hi}]`)],
      steps: [
        less ? `$-${b} ${sign} ${poly([[1, 'x'], [-a, '']])} ${sign} ${b}$.` : `$${poly([[1, 'x'], [-a, '']])} ${strict ? '<' : '\\le'} -${b}$ або $${poly([[1, 'x'], [-a, '']])} ${sign} ${b}$.`,
        less ? `Додаємо $${a}$ до всіх частин: $${lo} ${sign} x ${sign} ${hi}$.` : `$x ${strict ? '<' : '\\le'} ${lo}$ або $x ${sign} ${hi}$.`,
        `Відповідь: $${ans}$.`,
      ],
    };
  },
};

const integersIn: Prototype = {
  id: 'm02-integers-in',
  topic: 'm02',
  title: 'Цілі числа на проміжку',
  difficulty: 1,
  rule: 'Квадратна дужка $[a$ — кінець належить проміжку, кругла $(a$ — не належить.',
  trap: 'Кількість цілих чисел від $a$ до $b$ включно — це $b - a + 1$, а не $b - a$.',
  generate(rng) {
    const a = rng.int(-9, 4);
    const b = a + rng.int(3, 12);
    const left = rng.pick(['[', '('] as const);
    const right = rng.pick([']', ')'] as const);
    const first = left === '[' ? a : a + 1;
    const last = right === ']' ? b : b - 1;
    const count = last - first + 1;
    return {
      kind: 'short_answer',
      stem: `Скільки цілих чисел належить проміжку ${M(`${left}${a};\\ ${b}${right}`)}?`,
      value: count,
      steps: [
        `${left === '[' ? `$${a}$ належить проміжку` : `$${a}$ не належить проміжку`}, ${right === ']' ? `$${b}$ належить` : `$${b}$ не належить`}.`,
        `Цілі числа від $${first}$ до $${last}$: їх $${last} - ${par(first)} + 1 = ${count}$.`,
      ],
    };
  },
};

const intersection: Prototype = {
  id: 'm02-intersection',
  topic: 'm02',
  title: 'Перетин проміжків',
  difficulty: 2,
  rule: 'Перетин — числа, що належать обом проміжкам одночасно. Позначте проміжки на прямій і візьміть спільну частину.',
  generate(rng) {
    const a = rng.int(-8, 2);
    const c = a + rng.int(1, 5);
    const b = c + rng.int(1, 5);
    const d = b + rng.int(1, 5);
    // [a; b] ∩ (c; d) = (c; b]
    return {
      kind: 'single_choice',
      stem: `Знайдіть перетин проміжків ${M(`[${a};\\ ${b}]`)} і ${M(`(${c};\\ ${d})`)}.`,
      correct: M(`(${c};\\ ${b}]`),
      distractors: [M(`[${a};\\ ${d})`), M(`[${c};\\ ${b}]`), M(`(${c};\\ ${b})`), M(`[${a};\\ ${c})`), M(`(${b};\\ ${d})`), M(`[${a};\\ ${b}]`)],
      steps: [`Спільна частина починається з $${c}$ (не включно, бо в другому проміжку кругла дужка) і закінчується на $${b}$ (включно).`, `Перетин: $(${c};\\ ${b}]$.`],
    };
  },
};

export const topic02: Topic = {
  id: 'm02',
  subject: 'math',
  number: 2,
  title: 'Модуль числа, числові проміжки',
  summary: [
    "Модуль $|a|$ — відстань від точки $a$ до нуля на числовій прямій, тому він завжди невід'ємний: $|5| = 5$, $|-5| = 5$. А $|x - a|$ — відстань між точками $x$ і $a$.",
    'Проміжки: $[a;\\ b]$ — відрізок з кінцями, $(a;\\ b)$ — інтервал без кінців, $[a;\\ +\\infty)$ — промінь. Нескінченність завжди з круглою дужкою.',
    'Перетин $\\cap$ — спільна частина проміжків, об\'єднання $\\cup$ — усе разом.',
  ],
  formulas: [
    { name: 'Модуль', tex: '|a| = \\begin{cases} a, & a \\ge 0 \\\\ -a, & a < 0 \\end{cases}' },
    { name: 'Рівняння', tex: '|x - a| = b,\\ b > 0 \\iff x = a \\pm b' },
    { name: 'Нерівність «менше»', tex: '|x - a| < b \\iff a - b < x < a + b' },
    { name: 'Нерівність «більше»', tex: '|x - a| > b \\iff x < a - b \\ \\text{або}\\ x > a + b' },
  ],
  prototypes: [absValue, integersIn, absEquation, intersection, absInequality],
};
