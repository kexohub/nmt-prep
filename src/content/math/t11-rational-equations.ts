import { num } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { M, poly } from './tex';

const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);

const fractionEq: Prototype = {
  id: 'm11-fraction',
  topic: 'm11',
  title: 'Дробове рівняння',
  difficulty: 1,
  rule: '$\\dfrac{A}{B} = c \\iff A = cB$ і $B \\ne 0$.',
  trap: 'Після розв\'язання перевірте, що знаменник не дорівнює нулю.',
  generate(rng) {
    for (;;) {
      const x0 = rng.int(-9, 9);
      const b = rng.int(-6, 6);
      const c = rng.pick([-3, -2, 2, 3, 4, 5] as const);
      if (x0 === b) continue;
      // (x + a)/(x − b) = c  ⇒  x + a = c(x − b)  ⇒  a = c(x0 − b) − x0
      const a = c * (x0 - b) - x0;
      if (a === 0 || a === -b) continue;
      const top = poly([[1, 'x'], [a, '']]);
      const bottom = poly([[1, 'x'], [-b, '']]);
      return {
        kind: 'short_answer',
        stem: `Розв'яжіть рівняння ${M(`\\dfrac{${top}}{${bottom}} = ${c}`)}.`,
        value: x0,
        steps: [
          `ОДЗ: $${bottom} \\ne 0$, тобто $x \\ne ${b}$.`,
          `$${top} = ${c}(${bottom})$, $${top} = ${poly([[c, 'x'], [-c * b, '']])}$.`,
          `$${poly([[1 - c, 'x']])} = ${-c * b - a}$, $x = ${x0}$ — входить в ОДЗ.`,
        ],
      };
    }
  },
};

const sqrtSimple: Prototype = {
  id: 'm11-sqrt-simple',
  topic: 'm11',
  title: 'Найпростіше ірраціональне рівняння',
  difficulty: 1,
  rule: '$\\sqrt{f(x)} = b$ при $b \\ge 0$ рівносильне $f(x) = b^2$. Якщо $b < 0$, коренів немає.',
  trap: 'Корінь не може дорівнювати від\'ємному числу: $\\sqrt{x} = -3$ розв\'язків не має.',
  generate(rng) {
    const k = rng.pick([1, 2, 3] as const);
    const b = rng.int(2, 9);
    const x0 = rng.int(-10, 15);
    const a = b * b - k * x0;
    const inner = poly([[k, 'x'], [a, '']]);
    return {
      kind: 'short_answer',
      stem: `Розв'яжіть рівняння ${M(`\\sqrt{${inner}} = ${b}`)}.`,
      value: x0,
      steps: [`Підносимо до квадрата: $${inner} = ${b * b}$.`, `$${k === 1 ? '' : k}x = ${b * b - a}$, $x = ${x0}$.`],
    };
  },
};

const sqrtExtraneous: Prototype = {
  id: 'm11-sqrt-check',
  topic: 'm11',
  title: 'Ірраціональне рівняння з перевіркою',
  difficulty: 3,
  rule: 'Рівняння $\\sqrt{f(x)} = g(x)$ розв\'язують піднесенням до квадрата, але потім обов\'язково перевіряють $g(x) \\ge 0$: з\'являються сторонні корені.',
  trap: 'Корінь квадратного рівняння, при якому права частина від\'ємна, — сторонній.',
  generate(rng) {
    for (;;) {
      // √(x + c) = x − d, корені квадратного: x0 (правильний, x0 − d ≥ 0) і x1 (сторонній, x1 − d < 0)
      const d = rng.int(-2, 4);
      // (x − d)² = x + c ⇒ x² − (2d + 1)x + d² − c = 0, сума коренів 2d + 1
      const x0 = rng.int(d + 2, d + 7);
      const x1 = 2 * d + 1 - x0;
      const c = d * d - x0 * x1;
      if (c === 0) continue;
      const inner = poly([[1, 'x'], [c, '']]);
      const right = poly([[1, 'x'], [-d, '']]);
      return {
        kind: 'single_choice',
        stem: `Розв'яжіть рівняння ${M(`\\sqrt{${inner}} = ${right}`)}.`,
        correct: num(x0),
        distractors: [`${num(x0)} і ${num(x1)}`, num(x1), 'коренів немає', num(x0 + 1), num(d)],
        steps: [
          `Підносимо до квадрата: $${inner} = (${right})^2$, звідси $${poly([[1, 'x^2'], [-(2 * d + 1), 'x'], [d * d - c, '']])} = 0$.`,
          `Корені: $x_1 = ${x0}$, $x_2 = ${x1}$.`,
          `Перевірка: права частина має бути невід'ємною. При $x = ${x1}$: $${x1} - ${par(d)} = ${x1 - d} < 0$ — сторонній корінь.`,
          `Відповідь: $${x0}$.`,
        ],
      };
    }
  },
};

const quadFraction: Prototype = {
  id: 'm11-quad-fraction',
  topic: 'm11',
  title: 'Дробове рівняння, що зводиться до квадратного',
  difficulty: 2,
  rule: 'Помножте обидві частини на знаменник, розв\'яжіть квадратне рівняння і викиньте корені, при яких знаменник дорівнює нулю.',
  trap: 'Корінь, що обертає знаменник у нуль, не є розв\'язком.',
  generate(rng) {
    for (;;) {
      const r = rng.int(-6, 6);
      const s = rng.int(-6, 6);
      if (r === s) continue;
      // (x − r)(x − s)/(x − s) = 0 → лише x = r. Запишемо як (x² − (r+s)x + rs)/(x − s) = 0
      const top = poly([[1, 'x^2'], [-(r + s), 'x'], [r * s, '']]);
      const bottom = poly([[1, 'x'], [-s, '']]);
      return {
        kind: 'single_choice',
        stem: `Розв'яжіть рівняння ${M(`\\dfrac{${top}}{${bottom}} = 0`)}.`,
        correct: num(r),
        distractors: [`${num(Math.min(r, s))} і ${num(Math.max(r, s))}`, num(s), num(-r), 'коренів немає', num(r + s)],
        steps: [`Дріб дорівнює нулю, коли чисельник дорівнює нулю, а знаменник — ні.`, `$${top} = 0$: $x = ${r}$ або $x = ${s}$.`, `При $x = ${s}$ знаменник $${bottom} = 0$, тому лишається $x = ${r}$.`],
      };
    }
  },
};

export const topic11: Topic = {
  id: 'm11',
  subject: 'math',
  number: 11,
  title: 'Раціональні та ірраціональні рівняння',
  summary: [
    'Дробове рівняння: множимо на знаменник і розв\'язуємо, а потім перевіряємо, що знаменник не дорівнює нулю (ОДЗ).',
    'Ірраціональне рівняння (зі змінною під коренем): підносимо обидві частини до квадрата. Це може додати зайві (сторонні) корені, тому перевірка обов\'язкова.',
    'Корінь парного степеня завжди невід\'ємний: якщо права частина від\'ємна, розв\'язків немає.',
  ],
  formulas: [
    { name: 'Дріб дорівнює нулю', tex: '\\dfrac{A}{B} = 0 \\iff A = 0,\\ B \\ne 0' },
    { name: 'Ірраціональне рівняння', tex: '\\sqrt{f(x)} = g(x) \\iff f(x) = g^2(x),\\ g(x) \\ge 0' },
  ],
  prototypes: [sqrtSimple, fractionEq, quadFraction, sqrtExtraneous],
};
