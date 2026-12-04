import { num, tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { circleFig, heightTriangleFig, rightTriangleFig, sideAngleFig, trapezoidFig } from './figs-plane';
import { M } from './tex';

/** k·π у LaTeX: 1 → π, 9 → 9π. */
const kpi = (k: number) => (k === 1 ? '\\pi' : `${tnum(k)}\\pi`);
const PI = (k: number, unit: string) => `${M(kpi(k))} ${unit}`;

const circle: Prototype = {
  id: 'm30-circle',
  topic: 'm30',
  title: 'Довжина кола і площа круга',
  difficulty: 1,
  rule: 'Довжина кола $C = 2\\pi R$, площа круга $S = \\pi R^2$.',
  trap: 'Якщо дано діаметр, спершу знайдіть радіус: $R = \\dfrac{d}{2}$.',
  generate(rng) {
    const R = rng.int(2, 12);
    const byDiameter = rng.next() < 0.5;
    const area = rng.next() < 0.5;
    const given = byDiameter ? `діаметр ${2 * R} см` : `радіус ${R} см`;
    const first = byDiameter ? [`$R = ${2 * R} : 2 = ${R}$ см.`] : [];
    if (area) {
      return {
        kind: 'single_choice',
        stem: `Знайдіть площу круга, якщо його ${given}.`,
        figure: circleFig(byDiameter, byDiameter ? `d = ${2 * R}` : `R = ${R}`),
        correct: PI(R * R, 'см²'),
        distractors: [PI(2 * R, 'см²'), PI(4 * R * R, 'см²'), PI(R, 'см²'), PI(2 * R * R, 'см²'), PI(R * R + 1, 'см²')],
        steps: [...first, `$S = \\pi R^2 = \\pi \\cdot ${R}^2 = ${kpi(R * R)}$ см².`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `Знайдіть довжину кола, якщо його ${given}.`,
      figure: circleFig(byDiameter, byDiameter ? `d = ${2 * R}` : `R = ${R}`),
      correct: PI(2 * R, 'см'),
      distractors: [PI(R, 'см'), PI(R * R, 'см'), PI(4 * R, 'см'), PI(R / 2, 'см'), PI(2 * R + 1, 'см')],
      steps: [...first, `$C = 2\\pi R = 2\\pi \\cdot ${R} = ${kpi(2 * R)}$ см.`],
    };
  },
};

const triangleArea: Prototype = {
  id: 'm30-triangle-area',
  topic: 'm30',
  title: 'Площа трикутника',
  difficulty: 1,
  rule: 'Площа трикутника $S = \\dfrac{1}{2} a h_a$; для прямокутного — половина добутку катетів.',
  trap: 'Не забудьте помножити на $\\dfrac{1}{2}$.',
  generate(rng) {
    const right = rng.next() < 0.5;
    const a = rng.int(3, 16);
    const h = rng.int(2, 14);
    const S = (a * h) / 2;
    return {
      figure: right ? rightTriangleFig(h, a, `${h}`, `${a}`, '') : heightTriangleFig(a, h, `${a}`, `${h}`),
      kind: 'single_choice',
      stem: right
        ? `Катети прямокутного трикутника дорівнюють ${a} см і ${h} см. Знайдіть його площу.`
        : `Сторона трикутника дорівнює ${a} см, а висота, проведена до неї, — ${h} см. Знайдіть площу трикутника.`,
      correct: `${num(S)} см²`,
      distractors: [`${num(a * h)} см²`, `${num(a + h)} см²`, `${num(S / 2)} см²`, `${num(2 * (a + h))} см²`, `${num(S + a)} см²`],
      steps: [`$S = \\dfrac{1}{2} \\cdot ${a} \\cdot ${h} = ${tnum(S)}$ см².`],
    };
  },
};

const trapezoidArea: Prototype = {
  id: 'm30-trapezoid-area',
  topic: 'm30',
  title: 'Площа трапеції',
  difficulty: 2,
  rule: 'Площа трапеції $S = \\dfrac{a + b}{2} \\cdot h$ — середня лінія, помножена на висоту.',
  generate(rng) {
    const a = rng.int(2, 12);
    const b = a + rng.int(2, 12);
    const h = rng.int(2, 10);
    const S = ((a + b) / 2) * h;
    return {
      kind: 'short_answer',
      stem: `Основи трапеції дорівнюють ${a} см і ${b} см, а висота — ${h} см. Знайдіть площу трапеції.`,
      figure: trapezoidFig(a, b, { top: `${a}`, bottom: `${b}`, height: `${h}` }),
      value: S,
      unit: 'см²',
      steps: [`$S = \\dfrac{${a} + ${b}}{2} \\cdot ${h} = ${tnum((a + b) / 2)} \\cdot ${h} = ${tnum(S)}$ см².`],
    };
  },
};

const sideAngleArea: Prototype = {
  id: 'm30-side-angle',
  topic: 'm30',
  title: 'Площа через дві сторони і кут',
  difficulty: 3,
  rule: 'Площа трикутника $S = \\dfrac{1}{2} ab \\sin\\gamma$; площа паралелограма $S = ab \\sin\\gamma$.',
  trap: '$\\sin 30^\\circ = \\sin 150^\\circ = \\dfrac{1}{2}$ — синуси суміжних кутів рівні.',
  generate(rng) {
    const a = rng.int(3, 14);
    const b = rng.int(3, 14);
    const ang = rng.pick([30, 150] as const);
    const para = rng.next() < 0.5;
    const S = para ? (a * b) / 2 : (a * b) / 4;
    const fig = para ? 'паралелограма' : 'трикутника';
    return {
      kind: 'short_answer',
      stem: `Дві сторони ${fig} дорівнюють ${a} см і ${b} см, а кут між ними — ${M(`${ang}^\\circ`)}. Знайдіть площу ${fig}.`,
      figure: sideAngleFig(para, a, b, ang),
      value: S,
      unit: 'см²',
      steps: [
        `$\\sin ${ang}^\\circ = \\dfrac{1}{2}$.`,
        para ? `$S = ab\\sin\\gamma = ${a} \\cdot ${b} \\cdot \\dfrac{1}{2} = ${tnum(S)}$ см².` : `$S = \\dfrac{1}{2} ab\\sin\\gamma = \\dfrac{1}{2} \\cdot ${a} \\cdot ${b} \\cdot \\dfrac{1}{2} = ${tnum(S)}$ см².`,
      ],
      shortcut: [
        para
          ? `Кут $30^\\circ$ або $150^\\circ$: площа паралелограма — це половина добутку сторін: $\\dfrac{${a} \\cdot ${b}}{2} = ${tnum(S)}$ см².`
          : `Кут $30^\\circ$ або $150^\\circ$: площа трикутника — це чверть добутку сторін: $\\dfrac{${a} \\cdot ${b}}{4} = ${tnum(S)}$ см².`,
      ],
    };
  },
};

const scale: Prototype = {
  id: 'm30-scale',
  topic: 'm30',
  title: 'Площі подібних фігур',
  difficulty: 2,
  rule: 'Якщо всі лінійні розміри фігури збільшити в $k$ разів, площа збільшиться в $k^2$ разів.',
  trap: 'Площа змінюється не в $k$, а в $k^2$ разів.',
  generate(rng) {
    const k = rng.int(2, 5);
    const fig = rng.pick(['квадрата', 'круга', 'рівностороннього трикутника'] as const);
    const what = fig === 'круга' ? 'радіус' : 'сторону';
    const S = rng.int(2, 15);
    return {
      kind: 'single_choice',
      stem: `Площа ${fig} дорівнює ${S} см². Якою стане площа, якщо ${what} збільшити в ${k} ${k === 5 ? 'разів' : 'рази'}?`,
      correct: `${num(S * k * k)} см²`,
      distractors: [`${num(S * k)} см²`, `${num(S * k * k * k)} см²`, `${num(S + k)} см²`, `${num(S * 2 * k)} см²`, `${num(S + k * k)} см²`],
      steps: [`Лінійні розміри збільшилися в $${k}$ ${k === 5 ? 'разів' : 'рази'}, отже, площа — в $${k}^2 = ${k * k}$ разів.`, `$${S} \\cdot ${k * k} = ${S * k * k}$ см².`],
    };
  },
};

export const topic30: Topic = {
  id: 'm30',
  subject: 'math',
  number: 30,
  title: 'Довжини і площі',
  summary: [
    'Площа прямокутника $ab$, квадрата $a^2$, паралелограма $a h_a$, трикутника $\\dfrac{1}{2} a h_a$, трапеції $\\dfrac{a + b}{2} h$.',
    'Через дві сторони й кут між ними: трикутник $\\dfrac{1}{2} ab\\sin\\gamma$, паралелограм $ab\\sin\\gamma$.',
    'Коло: довжина $2\\pi R$, площа круга $\\pi R^2$. На НМТ відповідь часто записують через $\\pi$. Якщо розміри збільшити в $k$ разів, площа зросте в $k^2$ разів.',
  ],
  formulas: [
    { name: 'Трикутник', tex: 'S = \\dfrac{1}{2} a h_a = \\dfrac{1}{2} ab\\sin\\gamma' },
    { name: 'Паралелограм', tex: 'S = a h_a = ab\\sin\\gamma' },
    { name: 'Трапеція', tex: 'S = \\dfrac{a + b}{2} \\cdot h' },
    { name: 'Коло і круг', tex: 'C = 2\\pi R,\\quad S = \\pi R^2' },
  ],
  prototypes: [triangleArea, circle, trapezoidArea, scale, sideAngleArea],
};
