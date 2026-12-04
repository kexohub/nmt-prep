import { num, tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { frac, M } from './tex';

/** log з основою: 10 → lg, інакше \log_a. */
const log = (a: number) => (a === 10 ? '\\lg ' : `\\log_{${a}} `);

const value: Prototype = {
  id: 'm08-value',
  topic: 'm08',
  title: 'Обчислення логарифма',
  difficulty: 1,
  rule: '$\\log_a b = c \\iff a^c = b$: логарифм — це показник степеня, до якого треба піднести основу, щоб отримати число.',
  trap: '$\\log_2 \\dfrac{1}{8} = -3$, бо $2^{-3} = \\dfrac{1}{8}$; логарифм дробу, меншого за 1, від\'ємний (для основи більшої за 1).',
  generate(rng) {
    const a = rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 10] as const);
    const maxN = a === 2 ? 7 : a === 10 ? 5 : a <= 5 ? 4 : 3;
    const form = rng.pick(['int', 'int', 'int', 'root', 'inv'] as const);
    if (form === 'root') {
      // log_a √a = 1/2, log_a (a√a) = 3/2, log_a (1/√a) = −1/2
      const [arg, v] = rng.pick([[`\\sqrt{${a}}`, 0.5], [`${a}\\sqrt{${a}}`, 1.5], [`\\dfrac{1}{\\sqrt{${a}}}`, -0.5]] as const);
      return {
        kind: 'short_answer',
        stem: `Обчисліть ${M(`${log(a)}${arg}`)}.`,
        value: v,
        steps: [`$${arg} = ${a}^{${tnum(v)}}$ (корінь — це степінь $\\dfrac{1}{2}$).`, `Отже, $${log(a)}${arg} = ${tnum(v)}$.`],
      };
    }
    if (form === 'inv' && a <= 5) {
      // log_{1/a} a^n = −n
      const n = rng.pick([-2, -1, 1, 2, 3, 4].filter((k) => k <= maxN));
      const arg = n > 0 ? `${a ** n}` : `\\dfrac{1}{${a ** -n}}`;
      return {
        kind: 'short_answer',
        stem: `Обчисліть ${M(`\\log_{\\frac{1}{${a}}} ${arg}`)}.`,
        value: -n,
        steps: [`$\\dfrac{1}{${a}} = ${a}^{-1}$, а $${arg} = ${a}^{${n}}$.`, `$\\left(${a}^{-1}\\right)^{${-n}} = ${a}^{${n}}$, тому відповідь $${-n}$.`],
      };
    }
    const n = rng.int(a ** 3 > 1000 ? -2 : -3, maxN);
    // від'ємний степінь 2, 4, 5, 10 можна записати десятковим дробом
    const dec = n < 0 && [2, 4, 5, 10].includes(a) && rng.next() < 0.5;
    const arg = n >= 0 ? `${a ** n}` : dec ? tnum(a ** n, 6) : `\\dfrac{1}{${a ** -n}}`;
    return {
      kind: 'short_answer',
      stem: `Обчисліть ${M(`${log(a)}${arg}`)}.`,
      value: n,
      steps: [`$${arg} = ${dec ? `\\dfrac{1}{${a ** -n}} = ` : ''}${a}^{${n}}$${n === 0 ? ' (будь-яке число в нульовому степені дорівнює 1)' : ''}.`, `Отже, $${log(a)}${arg} = ${n}$.`],
    };
  },
};

const sum: Prototype = {
  id: 'm08-sum',
  topic: 'm08',
  title: 'Сума і різниця логарифмів',
  difficulty: 2,
  rule: '$\\log_a b + \\log_a c = \\log_a (bc)$, $\\;\\log_a b - \\log_a c = \\log_a \\dfrac{b}{c}$',
  trap: 'Логарифм суми не дорівнює сумі логарифмів: правило працює для добутку, а не для суми.',
  generate(rng) {
    const a = rng.pick([2, 3, 6, 10] as const);
    const n = rng.int(2, a === 10 ? 3 : 4);
    const target = a ** n;
    const divs: number[] = [];
    for (let d = 2; d < target; d++) if (target % d === 0 && d !== a ** Math.round(Math.log(d) / Math.log(a))) divs.push(d);
    const plus = rng.next() < 0.6 || divs.length === 0;
    if (plus && divs.length) {
      const b = rng.pick(divs);
      const c = target / b;
      return {
        kind: 'short_answer',
        stem: `Обчисліть ${M(`${log(a)}${b} + ${log(a)}${c}`)}.`,
        value: n,
        steps: [`$${log(a)}${b} + ${log(a)}${c} = ${log(a)}(${b} \\cdot ${c}) = ${log(a)}${target}$.`, `$${target} = ${a}^{${n}}$, тому відповідь $${n}$.`],
      };
    }
    const c = rng.int(2, 9);
    const b = target * c;
    return {
      kind: 'short_answer',
      stem: `Обчисліть ${M(`${log(a)}${b} - ${log(a)}${c}`)}.`,
      value: n,
      steps: [`$${log(a)}${b} - ${log(a)}${c} = ${log(a)}\\dfrac{${b}}{${c}} = ${log(a)}${target}$.`, `$${target} = ${a}^{${n}}$, тому відповідь $${n}$.`],
    };
  },
};

const basicIdentity: Prototype = {
  id: 'm08-identity',
  topic: 'm08',
  title: 'Основна логарифмічна тотожність',
  difficulty: 2,
  rule: '$a^{\\log_a b} = b$; $\\;a^{k + \\log_a b} = a^k \\cdot b$',
  generate(rng) {
    const a = rng.pick([2, 3, 5, 7] as const);
    const b = rng.int(2, 13);
    const k = rng.int(0, 2);
    const v = a ** k * b;
    const exp = k === 0 ? `\\log_{${a}} ${b}` : `${k} + \\log_{${a}} ${b}`;
    return {
      kind: 'single_choice',
      stem: `Обчисліть ${M(`${a}^{${exp}}`)}.`,
      correct: num(v),
      distractors: [num(b), num(a * b), num(b + a ** k), num(k + b), num(a ** k), num(v * a), num(b ** a)],
      steps: k === 0 ? [`За основною логарифмічною тотожністю $${a}^{\\log_{${a}} ${b}} = ${b}$.`] : [`$${a}^{${exp}} = ${a}^{${k}} \\cdot ${a}^{\\log_{${a}} ${b}} = ${a ** k} \\cdot ${b} = ${v}$.`],
    };
  },
};

const changeBase: Prototype = {
  id: 'm08-change-base',
  topic: 'm08',
  title: 'Логарифм за різних основ',
  difficulty: 3,
  rule: 'Якщо основа і число — степені одного числа: $\\log_{c^m} c^n = \\dfrac{n}{m}$.',
  trap: 'Чисельник — показник числа, знаменник — показник основи, не навпаки.',
  generate(rng) {
    for (;;) {
      const c = rng.pick([2, 2, 3, 5, 7] as const);
      const lim = { 2: [5, 10], 3: [4, 6], 5: [3, 4], 7: [2, 3] }[c];
      const m = rng.int(2, lim[0]);
      const n = rng.int(1, lim[1]);
      if (n % m === 0 || c ** m > 1000 || c ** n > 100000) continue;
      const v = n / m;
      if (!Number.isInteger(v * 100)) continue;
      const neg = rng.next() < 0.3;
      const arg = neg ? `\\dfrac{1}{${c ** n}}` : `${c ** n}`;
      const sn = neg ? -n : n;
      return {
        kind: 'short_answer',
        stem: `Обчисліть ${M(`\\log_{${c ** m}} ${arg}`)}.`,
        value: neg ? -v : v,
        steps: [`$${c ** m} = ${c}^{${m}}$, $${arg} = ${c}^{${sn}}$.`, `$\\log_{${c}^{${m}}} ${c}^{${sn}} = ${neg ? '-' : ''}${frac(n, m)}$.`, `Десятковим дробом: $${tnum(neg ? -v : v)}$.`],
      };
    }
  },
};

const equation: Prototype = {
  id: 'm08-equation',
  topic: 'm08',
  title: 'Найпростіше логарифмічне рівняння',
  difficulty: 2,
  rule: '$\\log_a x = c \\iff x = a^c$ (при $a > 0$, $a \\ne 1$).',
  trap: 'Не плутайте: $\\log_2 x = 3$ дає $x = 2^3 = 8$, а не $3^2 = 9$ і не $2 \\cdot 3 = 6$.',
  generate(rng) {
    const a = rng.pick([2, 3, 4, 5] as const);
    const c = rng.int(2, a === 2 ? 5 : 3);
    const shift = rng.int(-6, 6);
    const v = a ** c - shift;
    const arg = shift === 0 ? 'x' : shift > 0 ? `x + ${shift}` : `x - ${-shift}`;
    return {
      kind: 'single_choice',
      stem: `Розв'яжіть рівняння ${M(`\\log_{${a}}(${arg}) = ${c}`)}.`,
      correct: num(v),
      distractors: [num(c ** a - shift), num(a * c - shift), num(a ** c), num(a ** c + shift), num(c - shift), num(v + 1)],
      steps: [`$${arg} = ${a}^{${c}} = ${a ** c}$.`, `$x = ${v}$.`],
    };
  },
};

export const topic08: Topic = {
  id: 'm08',
  subject: 'math',
  number: 8,
  title: 'Логарифми',
  formulas: [
    { name: 'Означення', tex: '\\log_a b = c \\iff a^c = b' },
    { name: 'Тотожність', tex: 'a^{\\log_a b} = b' },
    { name: 'Добуток і частка', tex: '\\log_a (bc) = \\log_a b + \\log_a c,\\quad \\log_a \\dfrac{b}{c} = \\log_a b - \\log_a c' },
    { name: 'Степінь', tex: '\\log_a b^k = k \\log_a b,\\quad \\log_{a^m} b = \\dfrac{1}{m} \\log_a b' },
    { name: 'Перехід до іншої основи', tex: '\\log_a b = \\dfrac{\\log_c b}{\\log_c a}' },
  ],
  prototypes: [value, equation, basicIdentity, sum, changeBase],
};
