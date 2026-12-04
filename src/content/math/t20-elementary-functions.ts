import type { Prototype, Topic } from '../../engine/types';
import { M, poly, pt } from './tex';

const logDomain: Prototype = {
  id: 'm20-log-domain',
  topic: 'm20',
  title: 'Область визначення логарифмічної функції',
  difficulty: 1,
  rule: 'Вираз під логарифмом має бути додатним: $\\log_a f(x)$ існує лише при $f(x) > 0$.',
  trap: 'Нерівність строга: нуль під логарифмом не можна.',
  generate(rng) {
    const b = rng.int(-8, 8);
    const rev = rng.next() < 0.4;
    const base = rng.pick(['\\lg', '\\log_{2}', '\\log_{3}', '\\log_{0{,}5}'] as const);
    const inner = rev ? poly([[b, ''], [-1, 'x']]) : poly([[1, 'x'], [-b, '']]);
    const ans = rev ? `(-\\infty;\\ ${b})` : `(${b};\\ +\\infty)`;
    return {
      kind: 'single_choice',
      stem: `Знайдіть область визначення функції ${M(`y = ${base}(${inner})`)}.`,
      correct: M(ans),
      distractors: [
        M(rev ? `(-\\infty;\\ ${b}]` : `[${b};\\ +\\infty)`),
        M(rev ? `(${b};\\ +\\infty)` : `(-\\infty;\\ ${b})`),
        M(rev ? `(-\\infty;\\ ${-b})` : `(${-b};\\ +\\infty)`),
        M('(0;\\ +\\infty)'),
        M('(-\\infty;\\ +\\infty)'),
      ],
      steps: [`$${inner} > 0$, тобто $x ${rev ? '<' : '>'} ${b}$.`, `$D(y) = ${ans}$.`],
    };
  },
};

const trigRange: Prototype = {
  id: 'm20-trig-range',
  topic: 'm20',
  title: 'Область значень тригонометричної функції',
  difficulty: 2,
  rule: '$-1 \\le \\sin x \\le 1$ і $-1 \\le \\cos x \\le 1$. Тому $y = k\\sin x + b$ при $k > 0$ набуває значень від $b - k$ до $b + k$.',
  trap: 'Множник $k$ розтягує проміжок $[-1;\\ 1]$, а доданок $b$ зсуває його.',
  generate(rng) {
    const k = rng.int(1, 6);
    const b = rng.int(-5, 6);
    const fn = rng.pick(['\\sin x', '\\cos x', '\\sin 2x', '\\cos 3x'] as const);
    const f = `${k === 1 ? '' : k}${fn}${b === 0 ? '' : b > 0 ? ` + ${b}` : ` - ${-b}`}`;
    const ans = `[${b - k};\\ ${b + k}]`;
    return {
      kind: 'single_choice',
      stem: `Знайдіть область значень функції ${M(`y = ${f}`)}.`,
      correct: M(ans),
      distractors: [M(`[-1;\\ 1]`), M(`[${-k};\\ ${k}]`), M(`[${b - 1};\\ ${b + 1}]`), M(`[${b};\\ ${b + k}]`), M(`(${b - k};\\ ${b + k})`), M(`[${b - 2 * k};\\ ${b + 2 * k}]`)],
      steps: [`$-1 \\le ${fn} \\le 1$, тому $${-k} \\le ${k === 1 ? '' : k}${fn} \\le ${k}$.`, `Додаємо $${b}$: $${b - k} \\le y \\le ${b + k}$.`, `$E(y) = ${ans}$.`],
    };
  },
};

const period: Prototype = {
  id: 'm20-period',
  topic: 'm20',
  title: 'Період тригонометричної функції',
  difficulty: 2,
  rule: 'Період $\\sin kx$ і $\\cos kx$ дорівнює $\\dfrac{2\\pi}{k}$, а $\\operatorname{tg} kx$ — $\\dfrac{\\pi}{k}$.',
  trap: 'Період тангенса $\\pi$, а не $2\\pi$.',
  generate(rng) {
    const k = rng.int(2, 6);
    const fn = rng.pick(['sin', 'cos', 'tg'] as const);
    const name = fn === 'tg' ? '\\operatorname{tg}' : `\\${fn}`;
    const frac = (num: number, den: number) => {
      const g = gcd(num, den);
      const p = num / g;
      const q = den / g;
      const top = p === 1 ? '\\pi' : `${p}\\pi`;
      return q === 1 ? top : `\\dfrac{${top}}{${q}}`;
    };
    const ans = fn === 'tg' ? frac(1, k) : frac(2, k);
    return {
      kind: 'single_choice',
      stem: `Знайдіть найменший додатний період функції ${M(`y = ${name} ${k}x`)}.`,
      correct: M(ans),
      distractors: [M(fn === 'tg' ? frac(2, k) : frac(1, k)), M(`${2 * k}\\pi`), M(`${k}\\pi`), M('2\\pi'), M('\\pi'), M(frac(4, k))].filter((x) => x !== M(ans)),
      steps: [`Період $${name} x$ — $${fn === 'tg' ? '\\pi' : '2\\pi'}$; для $${name} ${k}x$ ділимо на $${k}$: $${ans}$.`],
    };
  },
};

function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : Math.abs(a);
}

const expPoint: Prototype = {
  id: 'm20-exp-point',
  topic: 'm20',
  title: 'Графік показникової функції',
  difficulty: 1,
  rule: 'Графік $y = a^x$ завжди проходить через точку $(0;\\ 1)$, бо $a^0 = 1$. Графік $y = a^x + b$ зсунутий на $b$ угору.',
  generate(rng) {
    const a = rng.pick([2, 3, 5] as const);
    const b = rng.int(-5, 6);
    const x0 = rng.int(0, 3);
    const y0 = a ** x0 + b;
    const f = `${a}^x${b === 0 ? '' : b > 0 ? ` + ${b}` : ` - ${-b}`}`;
    return {
      kind: 'single_choice',
      stem: `Через яку з точок проходить графік функції ${M(`y = ${f}`)}?`,
      correct: M(pt(x0, y0)),
      distractors: [M(pt(x0, y0 + 1)), M(pt(y0, x0)), M(pt(x0, a * x0 + b)), M(pt(x0 + 1, y0)), M(pt(0, b)), M(pt(x0, y0 - 1))],
      steps: [`Підставимо $x = ${x0}$: $y = ${a}^{${x0}}${b === 0 ? '' : b > 0 ? ` + ${b}` : ` - ${-b}`} = ${y0}$.`, `Точка $${pt(x0, y0)}$ лежить на графіку.`],
    };
  },
};

const monotone: Prototype = {
  id: 'm20-monotone',
  topic: 'm20',
  title: 'Зростає чи спадає',
  difficulty: 2,
  rule: '$y = a^x$ і $y = \\log_a x$ зростають при $a > 1$ і спадають при $0 < a < 1$. $y = x^n$ з непарним $n$ зростає на всій прямій.',
  trap: 'Основа $0{,}5$ або $\\dfrac{1}{3}$ менша за 1 — така функція спадає.',
  generate(rng) {
    const inc = ['y = 2^x', 'y = 3^x', 'y = \\log_{2} x', 'y = \\lg x', 'y = x^3', 'y = 1{,}5^x', 'y = \\log_{5} x', 'y = x^5'];
    const dec = ['y = 0{,}5^x', 'y = \\left(\\dfrac{1}{3}\\right)^x', 'y = \\log_{0{,}5} x', 'y = \\log_{\\frac{1}{3}} x', 'y = 0{,}2^x', 'y = -x^3', 'y = \\left(\\dfrac{2}{3}\\right)^x'];
    const askInc = rng.next() < 0.5;
    const pick = askInc ? rng.pick(inc) : rng.pick(dec);
    const others = rng.shuffle(askInc ? dec : inc).slice(0, 6);
    return {
      kind: 'single_choice',
      stem: `Яка з функцій ${askInc ? 'зростає' : 'спадає'} на всій області визначення?`,
      correct: M(pick),
      distractors: others.map(M),
      steps: [`$${pick}$: ${askInc ? 'основа більша за 1 (або непарний степінь), тому функція зростає' : 'основа між 0 і 1 (або мінус перед зростаючою), тому функція спадає'}. Решта функцій ${askInc ? 'спадають' : 'зростають'}.`],
    };
  },
};

export const topic20: Topic = {
  id: 'm20',
  subject: 'math',
  number: 20,
  title: 'Степенева, показникова, логарифмічна, тригонометричні функції',
  summary: [
    'Показникова $y = a^x$: визначена для всіх $x$, значення додатні, графік проходить через $(0;\\ 1)$. Логарифмічна $y = \\log_a x$: визначена для $x > 0$, проходить через $(1;\\ 0)$.',
    'Обидві зростають при $a > 1$ і спадають при $0 < a < 1$.',
    '$\\sin x$ і $\\cos x$ набувають значень від $-1$ до $1$, період $2\\pi$. $\\operatorname{tg} x$ — будь-яких значень, період $\\pi$.',
  ],
  formulas: [
    { name: 'Область значень синуса', tex: '-1 \\le \\sin x \\le 1' },
    { name: 'Період', tex: 'T(\\sin kx) = \\dfrac{2\\pi}{k},\\quad T(\\operatorname{tg} kx) = \\dfrac{\\pi}{k}' },
    { name: 'Логарифм', tex: 'y = \\log_a x:\\ D(y) = (0;\\ +\\infty)' },
  ],
  prototypes: [expPoint, logDomain, monotone, trigRange, period],
};
