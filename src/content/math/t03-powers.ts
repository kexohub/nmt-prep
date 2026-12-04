import { num, tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';

const M = (tex: string) => `$${tex}$`;

const intPower: Prototype = {
  id: 'm03-int-power',
  topic: 'm03',
  title: 'Степінь з натуральним показником',
  difficulty: 1,
  rule: '$a^n = \\underbrace{a \\cdot a \\cdot \\ldots \\cdot a}_{n}$',
  trap: '$a^n$ — це не $a \\cdot n$.',
  generate(rng) {
    const a = rng.int(2, 5);
    const n = rng.int(2, 4);
    const v = a ** n;
    return {
      kind: 'single_choice',
      stem: `Обчисліть ${M(`${a}^{${n}}`)}.`,
      correct: num(v),
      distractors: [num(a * n), num(a ** (n - 1)), num(n ** a), num(a ** (n + 1)), num(a + n), num(v + a)],
      steps: [`$${a}^{${n}} = ${Array(n).fill(a).join(' \\cdot ')} = ${v}$.`],
    };
  },
};

const negPower: Prototype = {
  id: 'm03-neg-power',
  topic: 'm03',
  title: "Степінь з від'ємним показником",
  difficulty: 1,
  rule: '$a^{-n} = \\dfrac{1}{a^n}$',
  trap: "Від'ємний показник не робить число від'ємним — він «перевертає» дріб.",
  generate(rng) {
    const n = rng.int(2, 3);
    const a = rng.int(2, n === 2 ? 10 : 5);
    const v = a ** n;
    return {
      kind: 'single_choice',
      stem: `Обчисліть ${M(`${a}^{-${n}}`)}.`,
      correct: M(`\\dfrac{1}{${v}}`),
      distractors: [M(`-${v}`), M(`-\\dfrac{1}{${v}}`), M(`${v}`), M(`\\dfrac{1}{${a * n}}`), M(`-${a * n}`), M(`\\dfrac{${n}}{${a}}`)],
      steps: [`За означенням: $${a}^{-${n}} = \\dfrac{1}{${a}^{${n}}} = \\dfrac{1}{${v}}$.`],
    };
  },
};

const productRule: Prototype = {
  id: 'm03-product-rule',
  topic: 'm03',
  title: 'Дії зі степенями',
  difficulty: 1,
  rule: '$a^m \\cdot a^k = a^{m+k}$, $\\;(a^m)^k = a^{mk}$, $\\;a^m : a^k = a^{m-k}$',
  trap: 'При множенні показники додають, а при піднесенні до степеня — множать.',
  generate(rng) {
    let m = 0;
    let k = 0;
    do {
      m = rng.int(2, 7);
      k = rng.int(2, 7);
    } while (m * k === m + k || m === k);
    const op = rng.pick(['mul', 'pow', 'div'] as const);
    const e = op === 'mul' ? m + k : op === 'pow' ? m * k : m - k;
    const stem = op === 'mul' ? `x^{${m}} \\cdot x^{${k}}` : op === 'pow' ? `\\left(x^{${m}}\\right)^{${k}}` : `x^{${m}} : x^{${k}}`;
    const why =
      op === 'mul'
        ? `показники додаємо: $${m} + ${k} = ${e}$`
        : op === 'pow'
          ? `показники множимо: $${m} \\cdot ${k} = ${e}$`
          : `показники віднімаємо: $${m} - ${k} = ${e}$`;
    return {
      kind: 'single_choice',
      stem: `Спростіть вираз ${M(stem)}.`,
      correct: M(`x^{${e}}`),
      distractors: [M(`x^{${m + k}}`), M(`x^{${m * k}}`), M(`x^{${m - k}}`), M(`x^{${k - m}}`), M(`2x^{${e}}`), M(`x^{${e + 1}}`)],
      steps: [`Основа однакова, тому ${why}.`, `Відповідь: $x^{${e}}$.`],
    };
  },
};

const fracExp: Prototype = {
  id: 'm03-frac-exp',
  topic: 'm03',
  title: 'Степінь з дробовим показником',
  difficulty: 2,
  rule: '$a^{\\frac{m}{n}} = \\left(\\sqrt[n]{a}\\right)^m$',
  trap: 'Спершу корінь (знаменник), потім степінь (чисельник).',
  generate(rng) {
    for (;;) {
      const n = rng.int(2, 3);
      const r = rng.int(2, n === 2 ? 10 : 5);
      const m = rng.int(1, 3);
      if (m === n) continue;
      const base = r ** n;
      if (m === 3 && r > 6) continue;
      const v = r ** m;
      return {
        kind: 'single_choice',
        stem: `Обчисліть ${M(`${base}^{\\frac{${m}}{${n}}}`)}.`,
        correct: num(v),
        distractors: [num((base * m) / n, 2), num(base), num(base ** m), num(r * m), num(v * r), num(r), num(r * n), num(base - r), num(v + 1), num(v * 2)],
        steps: [`$${n === 2 ? '\\sqrt' : '\\sqrt[3]'}{${base}} = ${r}$, бо $${r}^{${n}} = ${base}$.`, `$${r}^{${m}} = ${v}$.`],
      };
    }
  },
};

const takeOut: Prototype = {
  id: 'm03-take-out',
  topic: 'm03',
  title: 'Винесення множника з-під кореня',
  difficulty: 2,
  rule: '$\\sqrt{a^2 b} = a\\sqrt{b}$ для $a \\ge 0$',
  generate(rng) {
    const a = rng.int(2, 6);
    const b = rng.pick([2, 3, 5, 6, 7]);
    return {
      kind: 'single_choice',
      stem: `Винесіть множник з-під знака кореня: ${M(`\\sqrt{${a * a * b}}`)}.`,
      correct: M(`${a}\\sqrt{${b}}`),
      distractors: [M(`${b}\\sqrt{${a}}`), M(`${a * a}\\sqrt{${b}}`), M(`${a}\\sqrt{${a * b}}`), M(`${b}\\sqrt{${a * a}}`), M(`${a * b}\\sqrt{${a}}`)],
      steps: [`$${a * a * b} = ${a * a} \\cdot ${b} = ${a}^2 \\cdot ${b}$.`, `$\\sqrt{${a}^2 \\cdot ${b}} = ${a}\\sqrt{${b}}$.`],
    };
  },
};

const rootProduct: Prototype = {
  id: 'm03-root-product',
  topic: 'm03',
  title: 'Добуток коренів',
  difficulty: 2,
  rule: '$\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{ab}$ для $a, b \\ge 0$',
  trap: 'Корені не додаються: $\\sqrt{a} + \\sqrt{b} \\ne \\sqrt{a + b}$, а множаться — так.',
  generate(rng) {
    const p = rng.pick([2, 3, 5, 6, 7, 10]);
    const x = rng.int(1, 6);
    let y = rng.int(1, 6);
    if (y === x) y = x === 6 ? 5 : x + 1;
    const a = p * x * x;
    const b = p * y * y;
    const v = p * x * y;
    return {
      kind: 'short_answer',
      stem: `Обчисліть значення виразу ${M(`\\sqrt{${a}} \\cdot \\sqrt{${b}}`)}.`,
      value: v,
      steps: [`$\\sqrt{${a}} \\cdot \\sqrt{${b}} = \\sqrt{${a} \\cdot ${b}} = \\sqrt{${a * b}}$.`, `$${a * b} = ${v}^2$, тому $\\sqrt{${a * b}} = ${v}$.`],
    };
  },
};

const powerFraction: Prototype = {
  id: 'm03-power-fraction',
  topic: 'm03',
  title: 'Обчислення виразу зі степенями',
  difficulty: 2,
  rule: '$\\dfrac{a^m \\cdot a^k}{a^j} = a^{m + k - j}$',
  generate(rng) {
    const a = rng.pick([2, 3]);
    const e = rng.int(1, a === 2 ? 5 : 3);
    const m = rng.int(3, 9);
    const k = rng.int(2, 8);
    const j = m + k - e;
    return {
      kind: 'short_answer',
      stem: `Обчисліть ${M(`\\dfrac{${a}^{${m}} \\cdot ${a}^{${k}}}{${a}^{${j}}}`)}.`,
      value: a ** e,
      steps: [`Чисельник: $${a}^{${m}} \\cdot ${a}^{${k}} = ${a}^{${m + k}}$.`, `Ділимо: $${a}^{${m + k} - ${j}} = ${a}^{${e}} = ${a ** e}$.`],
    };
  },
};

const cubeRoot: Prototype = {
  id: 'm03-cube-root',
  topic: 'm03',
  title: 'Корінь непарного степеня',
  difficulty: 1,
  rule: "Корінь непарного степеня існує і з від'ємного числа: $\\sqrt[3]{-a} = -\\sqrt[3]{a}$",
  generate(rng) {
    const form = rng.pick(['int', 'int', 'dec', 'higher', 'product', 'product'] as const);
    if (form === 'dec') {
      // ∛0,008 = 0,2
      const r = rng.int(1, 9);
      const neg = rng.next() < 0.3;
      const c = r ** 3 / 1000;
      const s = neg ? '-' : '';
      return {
        kind: 'short_answer',
        stem: `Обчисліть ${M(`\\sqrt[3]{${s}${tnum(c, 3)}}`)}.`,
        value: (neg ? -r : r) / 10,
        steps: [`$${neg ? `(-${tnum(r / 10)})` : tnum(r / 10)}^3 = ${s}${tnum(c, 3)}$, тому $\\sqrt[3]{${s}${tnum(c, 3)}} = ${s}${tnum(r / 10)}$.`],
      };
    }
    if (form === 'higher') {
      const [k, r] = rng.pick([[4, 2], [4, 3], [4, 4], [4, 5], [5, 2], [5, 3], [6, 2], [7, 2], [4, 10], [5, 10]] as const);
      const c = r ** k;
      return {
        kind: 'short_answer',
        stem: `Обчисліть ${M(`\\sqrt[${k}]{${c}}`)}.`,
        value: r,
        steps: [`$${r}^{${k}} = ${c}$, тому $\\sqrt[${k}]{${c}} = ${r}$.`],
      };
    }
    if (form === 'product') {
      // ∛(p·x³) · ∛(p²·y³) = ∛(p³x³y³) = pxy
      const p = rng.pick([2, 3, 5] as const);
      const x = rng.int(1, p === 5 ? 2 : 3);
      const y = rng.int(1, p === 5 ? 2 : 3);
      const a = p * x ** 3;
      const b = p * p * y ** 3;
      const v = p * x * y;
      return {
        kind: 'short_answer',
        stem: `Обчисліть ${M(`\\sqrt[3]{${a}} \\cdot \\sqrt[3]{${b}}`)}.`,
        value: v,
        steps: [`$\\sqrt[3]{${a}} \\cdot \\sqrt[3]{${b}} = \\sqrt[3]{${a} \\cdot ${b}} = \\sqrt[3]{${a * b}}$.`, `$${v}^3 = ${a * b}$, тому відповідь $${v}$.`],
      };
    }
    const r = rng.int(2, 10);
    const neg = rng.next() < 0.5;
    const c = r ** 3;
    const s = neg ? '-' : '';
    return {
      kind: 'short_answer',
      stem: `Обчисліть ${M(`\\sqrt[3]{${s}${c}}`)}.`,
      value: neg ? -r : r,
      steps: [`$${neg ? `(-${r})` : r}^3 = ${s}${c}$, тому $\\sqrt[3]{${s}${c}} = ${s}${r}$.`],
    };
  },
};

export const topic03: Topic = {
  id: 'm03',
  subject: 'math',
  number: 3,
  title: 'Корені та степені',
  formulas: [
    { name: 'Множення степенів', tex: 'a^m \\cdot a^k = a^{m+k}' },
    { name: 'Ділення степенів', tex: 'a^m : a^k = a^{m-k}' },
    { name: 'Степінь степеня', tex: '(a^m)^k = a^{mk}' },
    { name: "Від'ємний показник", tex: 'a^{-n} = \\dfrac{1}{a^n}' },
    { name: 'Дробовий показник', tex: 'a^{\\frac{m}{n}} = \\sqrt[n]{a^m}' },
    { name: 'Корінь з добутку', tex: '\\sqrt{ab} = \\sqrt{a} \\cdot \\sqrt{b}' },
  ],
  prototypes: [intPower, negPower, cubeRoot, productRule, takeOut, fracExp, rootProduct, powerFraction],
};
