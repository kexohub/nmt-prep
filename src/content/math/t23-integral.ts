import { tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { M, poly } from './tex';

const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);

const antiderivative: Prototype = {
  id: 'm23-antiderivative',
  topic: 'm23',
  title: 'Первісна',
  difficulty: 1,
  rule: 'Первісна $x^n$ — це $\\dfrac{x^{n + 1}}{n + 1} + C$; первісна сталої $k$ — $kx + C$.',
  trap: 'Показник збільшуємо на 1 і ділимо на новий показник (а не множимо).',
  generate(rng) {
    const n = rng.int(1, 4);
    const k = (n + 1) * rng.int(1, 4);
    const c = rng.int(-6, 6);
    const coef = k / (n + 1);
    const f = poly([[k, n === 1 ? 'x' : `x^{${n}}`], [c, '']]);
    const F = (cf: number, e: number, lin: number) => M(`${poly([[cf, `x^{${e}}`], [lin, 'x']])} + C`);
    return {
      kind: 'single_choice',
      stem: `Укажіть загальний вигляд первісних функції ${M(`f(x) = ${f}`)}.`,
      correct: F(coef, n + 1, c),
      distractors: [F(k * n, n - 1 || 1, 0), F(k, n + 1, c), F(k * (n + 1), n + 1, c), F(coef, n, c), F(coef, n + 1, 0)],
      steps: [`Первісна $${k === 1 ? '' : k}x^{${n}}$: $${k} \\cdot \\dfrac{x^{${n + 1}}}{${n + 1}} = ${coef === 1 ? '' : coef}x^{${n + 1}}$.`, c === 0 ? 'Сталого доданка немає.' : `Первісна $${c}$: $${c}x$.`, `Не забуваємо $+ C$.`],
    };
  },
};

const definite: Prototype = {
  id: 'm23-definite',
  topic: 'm23',
  title: 'Визначений інтеграл',
  difficulty: 2,
  rule: 'Формула Ньютона — Лейбніца: $\\displaystyle\\int_a^b f(x)\\,dx = F(b) - F(a)$.',
  trap: 'Віднімаємо значення первісної на нижній межі від значення на верхній, а не навпаки.',
  generate(rng) {
    const k = rng.pick([2, 4, 6, 3] as const);
    const c = rng.int(-4, 5);
    const a = rng.int(-2, 2);
    const b = a + rng.int(1, 4);
    // ∫ (kx + c) = k/2 x² + cx
    const F = (x: number) => (k / 2) * x * x + c * x;
    const v = F(b) - F(a);
    return {
      kind: 'short_answer',
      stem: `Обчисліть ${M(`\\displaystyle\\int_{${a}}^{${b}} (${poly([[k, 'x'], [c, '']])})\\,dx`)}.`,
      value: v,
      steps: [
        `Первісна: $F(x) = ${poly([[k / 2, 'x^2'], [c, 'x']])}$.`,
        `$F(${b}) - F(${a}) = ${tnum(F(b))} - ${par(F(a))} = ${tnum(v)}$.`,
      ],
    };
  },
};

const area: Prototype = {
  id: 'm23-area',
  topic: 'm23',
  title: 'Площа під параболою',
  difficulty: 3,
  rule: 'Площа фігури під графіком $y = f(x) \\ge 0$ на $[a;\\ b]$ дорівнює $\\displaystyle\\int_a^b f(x)\\,dx$.',
  generate(rng) {
    const a = rng.pick([3, 6, 9] as const);
    const k = rng.int(1, 4);
    // S = ∫_0^a k·x² dx = k·a³/3
    const S = (k * a ** 3) / 3;
    const f = k === 1 ? 'x^2' : `${k}x^2`;
    return {
      kind: 'short_answer',
      stem: `Обчисліть площу фігури, обмеженої лініями ${M(`y = ${f}`)}, ${M('y = 0')} і ${M(`x = ${a}`)}.`,
      value: S,
      steps: [`$S = \\displaystyle\\int_0^{${a}} ${f}\\,dx = ${k === 1 ? '' : k}\\dfrac{x^3}{3}\\Big|_0^{${a}} = ${k === 1 ? '' : `${k} \\cdot `}\\dfrac{${a ** 3}}{3} = ${S}$.`],
    };
  },
};

const constantC: Prototype = {
  id: 'm23-constant',
  topic: 'm23',
  title: 'Первісна, що проходить через точку',
  difficulty: 3,
  rule: 'Знайдіть загальний вигляд $F(x) + C$, підставте координати точки і знайдіть $C$.',
  generate(rng) {
    const b = rng.int(-6, 6);
    const x0 = rng.int(-3, 3);
    const y0 = rng.int(-10, 10);
    // f = 2x + b ⇒ F = x² + bx + C, F(x0) = y0
    const C = y0 - x0 * x0 - b * x0;
    return {
      kind: 'short_answer',
      stem: `Для функції ${M(`f(x) = ${poly([[2, 'x'], [b, '']])}`)} знайдіть первісну, графік якої проходить через точку ${M(`(${x0};\\ ${y0})`)}. У відповіді запишіть значення ${M('C')} у формулі ${M('F(x) = x^2 + bx + C')}.`,
      value: C,
      steps: [`$F(x) = ${poly([[1, 'x^2'], [b, 'x']])} + C$.`, `$F(${x0}) = ${x0 * x0 + b * x0} + C = ${y0}$, звідси $C = ${C}$.`],
    };
  },
};

export const topic23: Topic = {
  id: 'm23',
  subject: 'math',
  number: 23,
  title: 'Первісна та інтеграл',
  summary: [
    'Первісна $F$ для $f$ — функція, похідна якої дорівнює $f$: $F\'(x) = f(x)$. Усі первісні відрізняються на сталу: $F(x) + C$.',
    'Визначений інтеграл обчислюють за формулою Ньютона — Лейбніца: $F(b) - F(a)$.',
    'Геометрично інтеграл від невід\'ємної функції — площа криволінійної трапеції під графіком.',
  ],
  formulas: [
    { name: 'Степінь', tex: '\\int x^n\\,dx = \\dfrac{x^{n + 1}}{n + 1} + C' },
    { name: 'Тригонометричні', tex: '\\int \\sin x\\,dx = -\\cos x + C,\\quad \\int \\cos x\\,dx = \\sin x + C' },
    { name: 'Ньютон — Лейбніц', tex: '\\int_a^b f(x)\\,dx = F(b) - F(a)' },
  ],
  prototypes: [antiderivative, definite, constantC, area],
};
