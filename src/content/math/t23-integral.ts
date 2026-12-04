import { tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import type { P } from '../../engine/figure';
import { brokenLine, frame, plot } from './graphs';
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
      solutionFigure: (() => {
        const g = (x: number) => k * x + c;
        const ys = [g(a), g(b), 0];
        return plot({
          x: [Math.min(a, 0) - 1, b + 1],
          y: [Math.min(...ys) - 1, Math.max(...ys) + 1],
          areas: [[[a, 0], [a, g(a)], [b, g(b)], [b, 0]]],
          polys: [{ pts: [[Math.min(a, 0) - 1, g(Math.min(a, 0) - 1)], [b + 1, g(b + 1)]] }],
          vlines: [a, b],
          xticks: [a, b],
        });
      })(),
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
    for (;;) {
      const deg = rng.pick([2, 2, 3] as const);
      const k = rng.int(1, deg === 2 ? 4 : 3);
      const a = rng.int(1, deg === 2 ? 6 : 4);
      const b = rng.next() < 0.3 ? rng.int(1, a - 1) : 0;
      if (b >= a) continue;
      // S = ∫_b^a k·x^deg dx = k(a^(deg+1) − b^(deg+1))/(deg + 1)
      const top = k * (a ** (deg + 1) - b ** (deg + 1));
      const S = top / (deg + 1);
      if (!Number.isInteger(S * 100)) continue;
      const f = `${k === 1 ? '' : k}x^${deg}`;
      const g = (x: number) => k * x ** deg;
      const ymax = g(a + 0.6);
      return {
        kind: 'short_answer',
        stem: `Обчисліть площу фігури, обмеженої лініями ${M(`y = ${f}`)}, ${M('y = 0')}${b ? `, ${M(`x = ${b}`)}` : ''} і ${M(`x = ${a}`)}.`,
        value: S,
        figure: plot({
          sketch: true,
          x: [-1, a + 1],
          y: [-1, ymax],
          areas: [[[b, 0], ...Array.from({ length: 31 }, (_, i) => [b + ((a - b) * i) / 30, g(b + ((a - b) * i) / 30)] as P), [a, 0]]],
          curves: [{ f: g, from: deg === 3 ? 0 : -1, to: a + 1 }],
          polys: [{ pts: [[a, 0], [a, ymax]], bold: false }, ...(b ? [{ pts: [[b, 0], [b, ymax]] as P[], bold: false }] : [])],
          texts: [
            { at: [a, 0], s: `x = ${a}`, push: [1, -1], small: true },
            ...(b ? [{ at: [b, 0] as P, s: `x = ${b}`, push: [-1, -1] as P, small: true }] : []),
            { at: [a / 2, g(a / 2)], s: `y = ${k === 1 ? '' : k}x${deg === 2 ? '²' : '³'}`, push: [-1, 1], small: true },
          ],
        }),
        steps: [
          `$S = \\displaystyle\\int_{${b}}^{${a}} ${f}\\,dx = ${k === 1 ? '' : k}\\dfrac{x^${deg + 1}}{${deg + 1}}\\Big|_{${b}}^{${a}}$.`,
          `$= ${k === 1 ? '' : `${k} \\cdot `}\\dfrac{${a ** (deg + 1)}${b ? ` - ${b ** (deg + 1)}` : ''}}{${deg + 1}} = \\dfrac{${top}}{${deg + 1}} = ${tnum(S)}$.`,
        ],
      };
    }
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

const integralGraph: Prototype = {
  id: 'm23-integral-graph',
  topic: 'm23',
  title: 'Інтеграл за графіком',
  difficulty: 3,
  rule: 'Інтеграл $\\displaystyle\\int_a^b f(x)\\,dx$ — це площа між графіком і віссю $Ox$: частини над віссю беремо з «+», під віссю — з «−». Для ламаної це сума площ трапецій і трикутників: на кожній ділянці $\\dfrac{f(\\text{ліва}) + f(\\text{права})}{2} \\cdot \\text{довжина}$.',
  trap: 'Площа частини під віссю $Ox$ входить в інтеграл з мінусом.',
  generate(rng) {
    for (;;) {
      const pts = brokenLine(rng, 3, 3);
      const pieces = pts.slice(0, -1).map((p, i) => ({ l: p[0], r: pts[i + 1][0], ya: p[1], yb: pts[i + 1][1] }));
      const parts = pieces.map((s) => ((s.ya + s.yb) / 2) * (s.r - s.l));
      const v = parts.reduce((x, y) => x + y, 0);
      if (v === 0) continue;
      const [a, b] = [pts[0][0], pts[pts.length - 1][0]];
      const graph = { ...frame(pts), polys: [{ pts }], marks: [{ at: pts[0] }, { at: pts[pts.length - 1] }] };
      return {
        kind: 'short_answer',
        stem: `На рисунку зображено графік функції ${M('y = f(x)')}, визначеної на відрізку ${M(`[${a};\\ ${b}]`)} (ламана). Обчисліть ${M(`\\displaystyle\\int_{${a}}^{${b}} f(x)\\,dx`)}.`,
        value: v,
        figure: plot(graph),
        steps: [
          'Розбиваємо відрізок на ділянки між вершинами ламаної; на кожній інтеграл дорівнює $\\dfrac{f(\\text{ліва}) + f(\\text{права})}{2} \\cdot \\text{довжина}$ (площа трапеції; під віссю — з мінусом).',
          ...pieces.map((s, i) => `$[${s.l};\\ ${s.r}]$: $\\dfrac{${s.ya} + ${par(s.yb)}}{2} \\cdot ${s.r - s.l} = ${tnum(parts[i])}$.`),
          `Разом: $${parts.map((x, i) => (i && x >= 0 ? `+ ${tnum(x)}` : i ? `- ${tnum(-x)}` : tnum(x))).join(' ')} = ${tnum(v)}$.`,
        ],
        solutionFigure: plot({ ...graph, areas: [[[a, 0], ...pts, [b, 0]]] }),
      };
    }
  },
};

export const topic23: Topic = {
  id: 'm23',
  subject: 'math',
  number: 23,
  title: 'Первісна та інтеграл',
  formulas: [
    { name: 'Степінь', tex: '\\int x^n\\,dx = \\dfrac{x^{n + 1}}{n + 1} + C' },
    { name: 'Тригонометричні', tex: '\\int \\sin x\\,dx = -\\cos x + C,\\quad \\int \\cos x\\,dx = \\sin x + C' },
    { name: 'Ньютон — Лейбніц', tex: '\\int_a^b f(x)\\,dx = F(b) - F(a)' },
  ],
  prototypes: [antiderivative, definite, integralGraph, constantC, area],
};
