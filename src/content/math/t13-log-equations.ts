import { num } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { M, poly } from './tex';

const log = (a: number) => (a === 10 ? '\\lg' : `\\log_{${a}}`);

const sameBase: Prototype = {
  id: 'm13-same-base',
  topic: 'm13',
  title: 'Рівняння з однаковою основою',
  difficulty: 1,
  rule: '$\\log_a f(x) = \\log_a g(x) \\iff f(x) = g(x)$, причому $f(x) > 0$ і $g(x) > 0$.',
  trap: 'Знайдений корінь обов\'язково підставте у вирази під логарифмами: вони мають бути додатні.',
  generate(rng) {
    for (;;) {
      const a = rng.pick([2, 3, 5, 7] as const);
      const k = rng.int(2, 4);
      const x0 = rng.int(1, 9);
      const b = rng.int(-5, 5);
      // log_a(kx + b) = log_a(x + d), k·x0 + b = x0 + d
      const d = (k - 1) * x0 + b;
      if (k * x0 + b <= 0) continue;
      const f = poly([[k, 'x'], [b, '']]);
      const g = poly([[1, 'x'], [d, '']]);
      return {
        kind: 'short_answer',
        stem: `Розв'яжіть рівняння ${M(`${log(a)}(${f}) = ${log(a)}(${g})`)}.`,
        value: x0,
        steps: [`$${f} = ${g}$, $${k - 1 === 1 ? '' : k - 1}x = ${d - b}$, $x = ${x0}$.`, `Перевірка: $${f} = ${k * x0 + b} > 0$ — корінь підходить.`],
      };
    }
  },
};

const definition: Prototype = {
  id: 'm13-definition',
  topic: 'm13',
  title: 'Рівняння за означенням логарифма',
  difficulty: 2,
  rule: '$\\log_a f(x) = c \\iff f(x) = a^c$.',
  generate(rng) {
    const a = rng.pick([2, 3, 4, 5, 10] as const);
    const c = rng.int(0, a === 2 ? 5 : 2);
    const k = rng.pick([1, 2, 3] as const);
    const target = a ** c;
    // k·x + b = a^c
    const x0 = rng.int(-4, 8);
    const b = target - k * x0;
    const f = poly([[k, 'x'], [b, '']]);
    return {
      kind: 'short_answer',
      stem: `Розв'яжіть рівняння ${M(`${log(a)}(${f}) = ${c}`)}.`,
      value: x0,
      steps: [`$${f} = ${a}^{${c}} = ${target}$.`, `$${k === 1 ? '' : k}x = ${target - b}$, $x = ${x0}$.`],
    };
  },
};

const sumLogs: Prototype = {
  id: 'm13-sum',
  topic: 'm13',
  title: 'Сума логарифмів у рівнянні',
  difficulty: 3,
  rule: '$\\log_a f + \\log_a g = \\log_a (f \\cdot g)$ — але спершу запишіть ОДЗ: $f > 0$, $g > 0$.',
  trap: 'Після об\'єднання логарифмів з\'являється сторонній корінь — відкиньте той, що не входить в ОДЗ.',
  generate(rng) {
    for (;;) {
      const a = rng.pick([2, 3, 4, 5, 6, 10] as const);
      const n = rng.int(1, a === 2 ? 6 : a === 3 ? 4 : 2);
      const T = a ** n;
      const d = rng.int(1, 30);
      // x(x − d) = T ⇒ x² − dx − T = 0; корені r і −T/r
      const disc = d * d + 4 * T;
      const s = Math.round(Math.sqrt(disc));
      if (s * s !== disc || (d + s) % 2) continue;
      const x0 = (d + s) / 2;
      const x1 = (d - s) / 2;
      return {
        kind: 'single_choice',
        stem: `Розв'яжіть рівняння ${M(`${log(a)} x + ${log(a)}(x - ${d}) = ${n}`)}.`,
        correct: num(x0),
        distractors: [`${num(x1)} і ${num(x0)}`, num(x1), 'коренів немає', num(T), num(x0 + d)],
        steps: [
          `ОДЗ: $x > 0$ і $x - ${d} > 0$, тобто $x > ${d}$.`,
          `$${log(a)}\\big(x(x - ${d})\\big) = ${n}$, $x^2 - ${d}x = ${T}$.`,
          `$x^2 - ${d}x - ${T} = 0$: $x = ${x0}$ або $x = ${x1}$.`,
          `В ОДЗ входить лише $x = ${x0}$.`,
        ],
      };
    }
  },
};

const logInequality: Prototype = {
  id: 'm13-inequality',
  topic: 'm13',
  title: 'Логарифмічна нерівність',
  difficulty: 3,
  rule: 'Якщо $a > 1$: $\\log_a f(x) > c \\iff f(x) > a^c$. Якщо $0 < a < 1$, знак змінюється. І завжди $f(x) > 0$.',
  trap: 'Не забудьте ОДЗ: для «менше» відповідь обмежена знизу умовою $f(x) > 0$.',
  generate(rng) {
    const a = rng.pick([2, 3] as const);
    const c = rng.int(1, a === 2 ? 4 : 2);
    const b = rng.int(-5, 5);
    const T = a ** c;
    const less = rng.next() < 0.5;
    const arg = poly([[1, 'x'], [b, '']]);
    const lo = -b;
    const hi = T - b;
    const ans = less ? `(${lo};\\ ${hi})` : `(${hi};\\ +\\infty)`;
    return {
      kind: 'single_choice',
      stem: `Розв'яжіть нерівність ${M(`\\log_{${a}}(${arg}) ${less ? '<' : '>'} ${c}`)}.`,
      correct: M(ans),
      distractors: [M(less ? `(-\\infty;\\ ${hi})` : `(${lo};\\ ${hi})`), M(less ? `(${hi};\\ +\\infty)` : `(-\\infty;\\ ${hi})`), M(`(${lo};\\ ${c - b})`), M(less ? `(${lo};\\ ${a * c - b})` : `(${a * c - b};\\ +\\infty)`), M(`(${lo};\\ +\\infty)`)],
      steps: [
        `ОДЗ: $${arg} > 0$, тобто $x > ${lo}$.`,
        `Основа $${a} > 1$, знак зберігається: $${arg} ${less ? '<' : '>'} ${a}^{${c}} = ${T}$, тобто $x ${less ? '<' : '>'} ${hi}$.`,
        `З урахуванням ОДЗ: $${ans}$.`,
      ],
    };
  },
};

export const topic13: Topic = {
  id: 'm13',
  subject: 'math',
  number: 13,
  title: 'Логарифмічні рівняння і нерівності',
  summary: [
    'Спершу ОДЗ: усі вирази під логарифмами мають бути додатні. Це найчастіше джерело помилок.',
    'Рівняння: або зводимо до $\\log_a f = \\log_a g$ і прирівнюємо аргументи, або за означенням $\\log_a f = c \\Rightarrow f = a^c$.',
    'Нерівність: при основі $a > 1$ знак зберігається, при $0 < a < 1$ — змінюється. Відповідь перетинаємо з ОДЗ.',
  ],
  formulas: [
    { name: 'Означення', tex: '\\log_a f(x) = c \\iff f(x) = a^c' },
    { name: 'Однакова основа', tex: '\\log_a f = \\log_a g \\iff f = g > 0' },
    { name: 'Сума логарифмів', tex: '\\log_a f + \\log_a g = \\log_a (fg)' },
  ],
  prototypes: [definition, sameBase, sumLogs, logInequality],
};
