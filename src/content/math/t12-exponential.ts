import { num } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { M, poly } from './tex';

const simpleEq: Prototype = {
  id: 'm12-simple',
  topic: 'm12',
  title: 'Найпростіше показникове рівняння',
  difficulty: 1,
  rule: 'Зведіть обидві частини до однієї основи: $a^{f(x)} = a^c \\iff f(x) = c$.',
  trap: '$\\dfrac{1}{a^n} = a^{-n}$, а $\\sqrt{a} = a^{\\frac{1}{2}}$ — так і число в правій частині стає степенем тієї ж основи.',
  generate(rng) {
    const a = rng.pick([2, 3, 5] as const);
    const n = rng.int(-3, a === 2 ? 6 : 3);
    const k = rng.pick([1, 2] as const);
    const x0 = rng.int(-5, 6);
    // a^{kx + b} = a^n ⇒ kx + b = n ⇒ b = n − k·x0
    const b = n - k * x0;
    const exp = poly([[k, 'x'], [b, '']]);
    const right = n >= 0 ? `${a ** n}` : `\\dfrac{1}{${a ** -n}}`;
    return {
      kind: 'short_answer',
      stem: `Розв'яжіть рівняння ${M(`${a}^{${exp}} = ${right}`)}.`,
      value: x0,
      steps: [`$${right} = ${a}^{${n}}$.`, `$${exp} = ${n}$, звідки $x = ${x0}$.`],
    };
  },
};

const baseChange: Prototype = {
  id: 'm12-base-change',
  topic: 'm12',
  title: 'Зведення до спільної основи',
  difficulty: 2,
  rule: '$4 = 2^2$, $8 = 2^3$, $9 = 3^2$, $\\dfrac{1}{2} = 2^{-1}$… Запишіть обидві частини як степені однієї основи і прирівняйте показники.',
  generate(rng) {
    const [c, m] = rng.pick([[2, 2], [2, 3], [3, 2], [2, -1], [3, -1], [5, 2]] as const);
    const base = m > 0 ? `${c ** m}` : `\\left(\\dfrac{1}{${c}}\\right)`;
    const n = rng.int(1, 6) * (rng.next() < 0.3 ? -1 : 1);
    // base^x = c^n ⇒ m·x = n
    if (n % m !== 0) {
      const x0 = rng.int(-3, 4);
      const right = c ** Math.abs(m * x0);
      const rightTex = m * x0 >= 0 ? `${right}` : `\\dfrac{1}{${right}}`;
      return {
        kind: 'single_choice',
        stem: `Розв'яжіть рівняння ${M(`${base}^{x} = ${rightTex}`)}.`,
        correct: num(x0),
        distractors: [num(-x0 || 1), num(m * x0), num(x0 + 1), num(x0 - 1), num(2 * x0 || 2)],
        steps: [`$${base} = ${c}^{${m}}$, $${rightTex} = ${c}^{${m * x0}}$.`, `$${m}x = ${m * x0}$, $x = ${x0}$.`],
      };
    }
    const x0 = n / m;
    const rightTex = n >= 0 ? `${c ** n}` : `\\dfrac{1}{${c ** -n}}`;
    return {
      kind: 'single_choice',
      stem: `Розв'яжіть рівняння ${M(`${base}^{x} = ${rightTex}`)}.`,
      correct: num(x0),
      distractors: [num(-x0), num(n), num(x0 + 1), num(n * m), num(x0 - 1)],
      steps: [`$${base} = ${c}^{${m}}$, $${rightTex} = ${c}^{${n}}$.`, `$${m}x = ${n}$, $x = ${x0}$.`],
    };
  },
};

const inequality: Prototype = {
  id: 'm12-inequality',
  topic: 'm12',
  title: 'Показникова нерівність',
  difficulty: 3,
  rule: 'Якщо основа $a > 1$, знак нерівності зберігається: $a^{x} > a^c \\iff x > c$. Якщо $0 < a < 1$ — знак змінюється на протилежний.',
  trap: 'Для основи між 0 і 1 (наприклад, $\\dfrac{1}{2}$ або $0{,}3$) знак нерівності перевертається.',
  generate(rng) {
    const small = rng.next() < 0.5;
    const [a, aTex] = small ? rng.pick([[2, '\\dfrac{1}{2}'], [3, '\\dfrac{1}{3}'], [5, '0{,}2']] as const) : rng.pick([[2, '2'], [3, '3'], [5, '5']] as const);
    const n = rng.int(1, 3);
    const rightVal = a ** n;
    const rightTex = small ? (a === 5 ? `0{,}${'0'.repeat(n - 1)}${n === 1 ? 2 : n === 2 ? 4 : 8}` : `\\dfrac{1}{${rightVal}}`) : `${rightVal}`;
    const sign = rng.pick(['>', '<', '\\ge', '\\le'] as const);
    const flip: Record<string, string> = { '>': '<', '<': '>', '\\ge': '\\le', '\\le': '\\ge' };
    const s2 = small ? flip[sign] : sign;
    const strict = sign === '>' || sign === '<';
    const interval = (s: string) =>
      s === '>' ? `(${n};\\ +\\infty)` : s === '<' ? `(-\\infty;\\ ${n})` : s === '\\ge' ? `[${n};\\ +\\infty)` : `(-\\infty;\\ ${n}]`;
    const ans = interval(s2);
    return {
      kind: 'single_choice',
      stem: `Розв'яжіть нерівність ${M(`\\left(${aTex}\\right)^{x} ${sign} ${rightTex}`)}.`,
      correct: M(ans),
      distractors: [M(interval(flip[s2])), M(interval(s2).replace(`${n}`, `${-n}`)), M(interval(flip[s2]).replace(`${n}`, `${-n}`)), M(strict ? interval(s2 === '>' ? '\\ge' : '\\le') : interval(s2 === '\\ge' ? '>' : '<')), M(`(${rightVal};\\ +\\infty)`)],
      steps: [
        `$${rightTex} = \\left(${aTex}\\right)^{${n}}$.`,
        small ? `Основа $${aTex}$ менша за 1, тому знак змінюється: $x ${s2} ${n}$.` : `Основа $${aTex} > 1$, тому знак зберігається: $x ${s2} ${n}$.`,
        `Відповідь: $${ans}$.`,
      ],
    };
  },
};

const substitution: Prototype = {
  id: 'm12-substitution',
  topic: 'm12',
  title: 'Рівняння із заміною',
  difficulty: 3,
  rule: 'Рівняння виду $a^{2x} + p \\cdot a^x + q = 0$ розв\'язують заміною $t = a^x > 0$.',
  trap: '$t = a^x$ завжди додатне: від\'ємний корінь для $t$ відкидаємо.',
  generate(rng) {
    const a = rng.pick([2, 3, 5] as const);
    const maxN = { 2: 5, 3: 3, 5: 2 }[a];
    const n = rng.int(1, maxN);
    const good = a ** n;
    const both = rng.next() < 0.35;
    const m = both ? rng.int(0, n - 1) : 0;
    const other = both ? a ** m : -rng.int(1, 9);
    // t² − (good + other)t + good·other = 0
    const p = -(good + other);
    const mid = p === 0 ? '' : ` ${p > 0 ? '+' : '-'} ${Math.abs(p) === 1 ? '' : `${Math.abs(p)} \\cdot `}${a}^{x}`;
    const c = good * other;
    const eq = `${a}^{2x}${mid} ${c > 0 ? '+' : '-'} ${Math.abs(c)}`;
    if (both) {
      return {
        kind: 'short_answer',
        stem: `Розв'яжіть рівняння ${M(`${eq} = 0`)}. У відповідь запишіть суму його коренів.`,
        value: n + m,
        steps: [
          `Заміна $t = ${a}^x > 0$: $${poly([[1, 't^2'], [p, 't'], [c, '']])} = 0$.`,
          `$t_1 = ${good}$, $t_2 = ${other}$ — обидва додатні, обидва підходять.`,
          `$${a}^x = ${good}$, $x = ${n}$; $${a}^x = ${other}$, $x = ${m}$.`,
          `Сума коренів: $${n} + ${m} = ${n + m}$.`,
        ],
      };
    }
    return {
      kind: 'short_answer',
      stem: `Розв'яжіть рівняння ${M(`${eq} = 0`)}.`,
      value: n,
      steps: [
        `Заміна $t = ${a}^x > 0$: $${poly([[1, 't^2'], [p, 't'], [c, '']])} = 0$.`,
        `$t_1 = ${good}$, $t_2 = ${other}$ — не підходить, бо $t > 0$.`,
        `$${a}^x = ${good} = ${a}^{${n}}$, $x = ${n}$.`,
      ],
    };
  },
};

export const topic12: Topic = {
  id: 'm12',
  subject: 'math',
  number: 12,
  title: 'Показникові рівняння і нерівності',
  formulas: [
    { name: 'Рівняння', tex: 'a^{f(x)} = a^{g(x)} \\iff f(x) = g(x)' },
    { name: 'Нерівність, a > 1', tex: 'a^{f(x)} > a^{g(x)} \\iff f(x) > g(x)' },
    { name: 'Нерівність, 0 < a < 1', tex: 'a^{f(x)} > a^{g(x)} \\iff f(x) < g(x)' },
    { name: 'Від\'ємний показник', tex: 'a^{-n} = \\dfrac{1}{a^n}' },
  ],
  prototypes: [simpleEq, baseChange, substitution, inequality],
};
