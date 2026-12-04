import { tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { plotFig } from './figs-space';
import { M, pt, tripleHint } from './tex';

const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);
const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5], [12, 5, 13], [9, 12, 15], [8, 15, 17]] as const;

const distance: Prototype = {
  id: 'm31-distance',
  topic: 'm31',
  title: 'Відстань між точками',
  difficulty: 1,
  rule: '$AB = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$',
  trap: 'Під коренем — сума квадратів різниць, а не квадрат суми.',
  generate(rng) {
    const [dx, dy, d] = rng.pick(TRIPLES);
    const x1 = rng.int(-6, 6);
    const y1 = rng.int(-6, 6);
    const sx = rng.next() < 0.5 ? 1 : -1;
    const sy = rng.next() < 0.5 ? 1 : -1;
    const x2 = x1 + sx * dx;
    const y2 = y1 + sy * dy;
    return {
      kind: 'short_answer',
      stem: `Знайдіть відстань між точками ${M(`A${pt(x1, y1)}`)} і ${M(`B${pt(x2, y2)}`)}.`,
      figure: plotFig([{ at: [x1, y1], name: 'A' }, { at: [x2, y2], name: 'B' }]),
      value: d,
      steps: [`$AB = \\sqrt{(${x2} - ${par(x1)})^2 + (${y2} - ${par(y1)})^2} = \\sqrt{${dx * dx} + ${dy * dy}} = \\sqrt{${d * d}} = ${d}$.`],
      shortcut: tripleHint(dx, dy, d) ? [`Різниці координат $${dx}$ і $${dy}$ — катети з піфагорової трійки $${tripleHint(dx, dy, d)}$, тож відстань $${d}$ без квадратів.`] : undefined,
    };
  },
};

const midpoint: Prototype = {
  id: 'm31-midpoint',
  topic: 'm31',
  title: 'Середина відрізка',
  difficulty: 1,
  rule: 'Координати середини відрізка — півсуми координат кінців: $\\left(\\dfrac{x_1 + x_2}{2};\\ \\dfrac{y_1 + y_2}{2}\\right)$.',
  trap: 'Півсума, а не піврізниця.',
  generate(rng) {
    const mx = rng.int(-5, 6);
    const my = rng.int(-5, 6);
    const hx = rng.int(1, 6);
    const hy = rng.int(1, 6);
    const [x1, y1, x2, y2] = [mx - hx, my + hy, mx + hx, my - hy];
    const back = rng.next() < 0.35;
    if (back) {
      return {
        kind: 'single_choice',
        stem: `Точка ${M(`M${pt(mx, my)}`)} — середина відрізка ${M('AB')}, ${M(`A${pt(x1, y1)}`)}. Знайдіть координати точки ${M('B')}.`,
        correct: M(pt(x2, y2)),
        distractors: [M(pt(tnum((x1 + mx) / 2), tnum((y1 + my) / 2))), M(pt(mx - x1, my - y1)), M(pt(-x2, -y2)), M(pt(x2, -y2)), M(pt(y2, x2))],
        steps: [`$x_B = 2x_M - x_A = 2 \\cdot ${par(mx)} - ${par(x1)} = ${x2}$.`, `$y_B = 2y_M - y_A = 2 \\cdot ${par(my)} - ${par(y1)} = ${y2}$.`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `Знайдіть координати середини відрізка ${M('AB')}, якщо ${M(`A${pt(x1, y1)}`)}, ${M(`B${pt(x2, y2)}`)}.`,
      figure: plotFig([{ at: [x1, y1], name: 'A' }, { at: [x2, y2], name: 'B' }]),
      correct: M(pt(mx, my)),
      distractors: [M(pt(x1 + x2, y1 + y2)), M(pt(hx, -hy)), M(pt(my, mx)), M(pt(-mx, -my)), M(pt(mx, -my)), M(pt(x2 - x1, y2 - y1))],
      steps: [`$x = \\dfrac{${x1} + ${par(x2)}}{2} = ${mx}$, $y = \\dfrac{${y1} + ${par(y2)}}{2} = ${my}$.`],
    };
  },
};

const vectorLength: Prototype = {
  id: 'm31-vector-length',
  topic: 'm31',
  title: 'Довжина вектора і дії з векторами',
  difficulty: 2,
  rule: '$|\\vec{a}| = \\sqrt{a_x^2 + a_y^2}$; $\\;k\\vec{a} \\pm \\vec{b} = (ka_x \\pm b_x;\\ ka_y \\pm b_y)$.',
  generate(rng) {
    for (;;) {
      const [rx, ry, len] = rng.pick(TRIPLES);
      const rxs = rng.next() < 0.5 ? rx : -rx;
      const rys = rng.next() < 0.5 ? ry : -ry;
      // 2a − b = (rxs; rys)
      const ax = rng.int(-4, 5);
      const ay = rng.int(-4, 5);
      const bx = 2 * ax - rxs;
      const by = 2 * ay - rys;
      if (Math.abs(bx) > 12 || Math.abs(by) > 12) continue;
      return {
        kind: 'short_answer',
        stem: `Дано вектори ${M(`\\vec{a}${pt(ax, ay)}`)} і ${M(`\\vec{b}${pt(bx, by)}`)}. Знайдіть довжину вектора ${M('2\\vec{a} - \\vec{b}')}.`,
        value: len,
        steps: [`$2\\vec{a} - \\vec{b} = (2 \\cdot ${par(ax)} - ${par(bx)};\\ 2 \\cdot ${par(ay)} - ${par(by)}) = ${pt(rxs, rys)}$.`, `$|2\\vec{a} - \\vec{b}| = \\sqrt{${rx * rx} + ${ry * ry}} = ${len}$.`],
      };
    }
  },
};

const dot: Prototype = {
  id: 'm31-dot',
  topic: 'm31',
  title: 'Скалярний добуток',
  difficulty: 2,
  rule: '$\\vec{a} \\cdot \\vec{b} = a_x b_x + a_y b_y$; вектори перпендикулярні, коли $\\vec{a} \\cdot \\vec{b} = 0$.',
  trap: 'Скалярний добуток — число, а не вектор.',
  generate(rng) {
    const ax = rng.int(-5, 6);
    const ay = rng.pick([-4, -3, -2, -1, 1, 2, 3, 4] as const);
    const bx = rng.int(-5, 6);
    if (rng.next() < 0.5) {
      const by = rng.int(-6, 6);
      const v = ax * bx + ay * by;
      return {
        kind: 'short_answer',
        stem: `Знайдіть скалярний добуток векторів ${M(`\\vec{a}${pt(ax, ay)}`)} і ${M(`\\vec{b}${pt(bx, by)}`)}.`,
        value: v,
        steps: [`$${par(ax)} \\cdot ${par(bx)} + ${par(ay)} \\cdot ${par(by)} = ${ax * bx} ${ay * by < 0 ? '-' : '+'} ${Math.abs(ay * by)} = ${v}$.`],
      };
    }
    // a · (bx; k) = 0 ⇒ k = −ax·bx / ay
    const k = (-ax * bx) / ay;
    if (!Number.isInteger(k * 100)) return this.generate(rng);
    return {
      kind: 'short_answer',
      stem: `При якому значенні ${M('k')} вектори ${M(`\\vec{a}${pt(ax, ay)}`)} і ${M(`\\vec{b}${pt(bx, 'k')}`)} перпендикулярні?`,
      value: k,
      steps: [`Перпендикулярні, коли скалярний добуток дорівнює нулю: $${par(ax)} \\cdot ${par(bx)} + ${par(ay)} \\cdot k = 0$.`, `$${ay}k = ${-ax * bx}$, $k = ${tnum(k)}$.`],
    };
  },
};

export const topic31: Topic = {
  id: 'm31',
  subject: 'math',
  number: 31,
  title: 'Координати і вектори на площині',
  summary: [
    'Відстань між точками — за теоремою Піфагора: різниці координат є катетами. Середина відрізка — півсума координат кінців.',
    'Координати вектора $\\overrightarrow{AB}$ — різниці координат кінця і початку. Вектори додають і множать на число покоординатно.',
    'Скалярний добуток $\\vec{a} \\cdot \\vec{b} = a_x b_x + a_y b_y = |\\vec{a}||\\vec{b}|\\cos\\varphi$; якщо він нуль — вектори перпендикулярні.',
  ],
  formulas: [
    { name: 'Відстань', tex: 'AB = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}' },
    { name: 'Середина', tex: 'M\\left(\\dfrac{x_1 + x_2}{2};\\ \\dfrac{y_1 + y_2}{2}\\right)' },
    { name: 'Довжина вектора', tex: '|\\vec{a}| = \\sqrt{a_x^2 + a_y^2}' },
    { name: 'Скалярний добуток', tex: '\\vec{a} \\cdot \\vec{b} = a_x b_x + a_y b_y' },
  ],
  prototypes: [midpoint, distance, dot, vectorLength],
};
