import type { Prototype, Topic } from '../../engine/types';
import { coneFig, cylinderFig, rotationFig, sphereFig } from './figs-space';
import { gcd, M } from './tex';

/** p/q · π у LaTeX. */
function kpi(p0: number, q0 = 1): string {
  const g = gcd(p0, q0);
  const [p, q] = [p0 / g, q0 / g];
  const top = p === 1 ? '\\pi' : `${p}\\pi`;
  return q === 1 ? top : `\\dfrac{${top}}{${q}}`;
}
const opt = (p: number, q: number, unit: string) => `${M(kpi(p, q))} ${unit}`;

const cylinder: Prototype = {
  id: 'm34-cylinder',
  topic: 'm34',
  title: 'Циліндр',
  difficulty: 1,
  rule: 'Циліндр: $V = \\pi R^2 h$, бічна поверхня $S_{\\text{біч}} = 2\\pi R h$.',
  trap: 'Якщо дано діаметр, спершу поділіть його навпіл.',
  generate(rng) {
    const R = rng.int(1, 8);
    const h = rng.int(2, 12);
    const byD = rng.next() < 0.4;
    const ask = rng.pick(['V', 'S'] as const);
    const given = byD ? `діаметр основи ${2 * R} см` : `радіус основи ${R} см`;
    if (ask === 'V') {
      return {
        kind: 'single_choice',
        stem: `У циліндра ${given}, висота ${h} см. Знайдіть об'єм циліндра.`,
        figure: cylinderFig(byD ? `d = ${2 * R}` : `R = ${R}`, `h = ${h}`, byD),
        correct: opt(R * R * h, 1, 'см³'),
        distractors: [opt(2 * R * h, 1, 'см³'), opt(4 * R * R * h, 1, 'см³'), opt(R * R * h, 3, 'см³'), opt(R * h, 1, 'см³'), opt(R * R * h * 2, 1, 'см³')],
        steps: [...(byD ? [`$R = ${2 * R} : 2 = ${R}$ см.`] : []), `$V = \\pi \\cdot ${R}^2 \\cdot ${h} = ${kpi(R * R * h)}$ см³.`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `У циліндра ${given}, висота ${h} см. Знайдіть площу бічної поверхні.`,
      figure: cylinderFig(byD ? `d = ${2 * R}` : `R = ${R}`, `h = ${h}`, byD),
      correct: opt(2 * R * h, 1, 'см²'),
      distractors: [opt(R * h, 1, 'см²'), opt(R * R * h, 1, 'см²'), opt(4 * R * h, 1, 'см²'), opt(2 * R * h + 2 * R * R, 1, 'см²'), opt(2 * R * R, 1, 'см²')],
      steps: [...(byD ? [`$R = ${2 * R} : 2 = ${R}$ см.`] : []), `$S_{\\text{біч}} = 2\\pi \\cdot ${R} \\cdot ${h} = ${kpi(2 * R * h)}$ см².`],
    };
  },
};

const cone: Prototype = {
  id: 'm34-cone',
  topic: 'm34',
  title: 'Конус',
  difficulty: 2,
  rule: 'Конус: $V = \\dfrac{1}{3}\\pi R^2 h$; твірна $l = \\sqrt{R^2 + h^2}$; бічна поверхня $S_{\\text{біч}} = \\pi R l$.',
  trap: 'Об\'єм конуса втричі менший за об\'єм циліндра з тією ж основою і висотою.',
  generate(rng) {
    const [R, h, l] = rng.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [8, 15, 17]] as const);
    const ask = rng.pick(['V', 'S', 'l'] as const);
    if (ask === 'V') {
      return {
        kind: 'single_choice',
        stem: `Радіус основи конуса ${R} см, висота ${h} см. Знайдіть об'єм конуса.`,
        figure: coneFig(`${R}`, `${h}`, ''),
        correct: opt(R * R * h, 3, 'см³'),
        distractors: [opt(R * R * h, 1, 'см³'), opt(R * h, 3, 'см³'), opt(R * l, 1, 'см³'), opt(R * R * h, 2, 'см³'), opt(R * R * l, 3, 'см³')],
        steps: [`$V = \\dfrac{1}{3}\\pi \\cdot ${R}^2 \\cdot ${h} = ${kpi(R * R * h, 3)}$ см³.`],
      };
    }
    if (ask === 'S') {
      return {
        kind: 'single_choice',
        stem: `Радіус основи конуса ${R} см, висота ${h} см. Знайдіть площу бічної поверхні конуса.`,
        figure: coneFig(`${R}`, `${h}`, ''),
        correct: opt(R * l, 1, 'см²'),
        distractors: [opt(R * h, 1, 'см²'), opt(2 * R * l, 1, 'см²'), opt(R * R + R * l, 1, 'см²'), opt(R * R * h, 3, 'см²'), opt(l * l, 1, 'см²')],
        steps: [`Твірна: $l = \\sqrt{${R}^2 + ${h}^2} = ${l}$ см.`, `$S_{\\text{біч}} = \\pi \\cdot ${R} \\cdot ${l} = ${kpi(R * l)}$ см².`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `Радіус основи конуса ${R} см, висота ${h} см. Знайдіть твірну конуса.`,
      figure: coneFig(`${R}`, `${h}`, '?'),
      correct: `${l} см`,
      distractors: [`${R + h} см`, `${Math.abs(h - R) || 1} см`, M(`\\sqrt{${R + h}}`) + ' см', `${2 * R} см`, `${l + 1} см`],
      steps: [`$l = \\sqrt{R^2 + h^2} = \\sqrt{${R * R} + ${h * h}} = ${l}$ см.`],
    };
  },
};

const sphere: Prototype = {
  id: 'm34-sphere',
  topic: 'm34',
  title: 'Куля і сфера',
  difficulty: 2,
  rule: 'Об\'єм кулі $V = \\dfrac{4}{3}\\pi R^3$, площа сфери $S = 4\\pi R^2$.',
  trap: 'Площа сфери — у чотири рази більша за площу великого круга $\\pi R^2$.',
  generate(rng) {
    const R = rng.int(1, 9);
    const ask = rng.pick(['V', 'S'] as const);
    if (ask === 'V') {
      return {
        kind: 'single_choice',
        stem: `Радіус кулі ${R} см. Знайдіть її об'єм.`,
        figure: sphereFig(`R = ${R}`),
        correct: opt(4 * R ** 3, 3, 'см³'),
        distractors: [opt(4 * R * R, 1, 'см³'), opt(R ** 3, 1, 'см³'), opt(4 * R ** 3, 1, 'см³'), opt(R ** 3, 3, 'см³'), opt(2 * R ** 3, 3, 'см³')],
        steps: [`$V = \\dfrac{4}{3}\\pi \\cdot ${R}^3 = ${kpi(4 * R ** 3, 3)}$ см³.`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `Радіус сфери ${R} см. Знайдіть площу сфери.`,
      figure: sphereFig(`R = ${R}`),
      correct: opt(4 * R * R, 1, 'см²'),
      distractors: [opt(R * R, 1, 'см²'), opt(2 * R * R, 1, 'см²'), opt(4 * R ** 3, 3, 'см²'), opt(4 * R, 1, 'см²'), opt(8 * R * R, 1, 'см²')],
      steps: [`$S = 4\\pi \\cdot ${R}^2 = ${kpi(4 * R * R)}$ см².`],
    };
  },
};

const rotation: Prototype = {
  id: 'm34-rotation',
  topic: 'm34',
  title: 'Тіло, отримане обертанням',
  difficulty: 3,
  rule: 'Прямокутник, що обертається навколо сторони, дає циліндр: ця сторона — висота, друга — радіус. Прямокутний трикутник, що обертається навколо катета, дає конус.',
  trap: 'Сторона, навколо якої обертають, стає висотою, а не радіусом.',
  generate(rng) {
    const a = rng.int(2, 8);
    let b = rng.int(2, 8);
    if (a === b) b = a + 1;
    const tri = rng.next() < 0.5;
    if (tri) {
      return {
        kind: 'single_choice',
        stem: `Прямокутний трикутник з катетами ${a} см і ${b} см обертається навколо катета завдовжки ${a} см. Знайдіть об'єм утвореного тіла.`,
        figure: rotationFig(true, a, b),
        correct: opt(b * b * a, 3, 'см³'),
        distractors: [opt(a * a * b, 3, 'см³'), opt(b * b * a, 1, 'см³'), opt(a * a * b, 1, 'см³'), opt(a * b, 3, 'см³'), opt(b * b * a, 2, 'см³')],
        steps: [`Утворюється конус: висота $h = ${a}$ см (катет-вісь), радіус $R = ${b}$ см.`, `$V = \\dfrac{1}{3}\\pi \\cdot ${b}^2 \\cdot ${a} = ${kpi(b * b * a, 3)}$ см³.`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `Прямокутник зі сторонами ${a} см і ${b} см обертається навколо сторони завдовжки ${a} см. Знайдіть об'єм утвореного тіла.`,
      figure: rotationFig(false, a, b),
      correct: opt(b * b * a, 1, 'см³'),
      distractors: [opt(a * a * b, 1, 'см³'), opt(b * b * a, 3, 'см³'), opt(2 * a * b, 1, 'см³'), opt(a * b, 1, 'см³'), opt(4 * b * b * a, 1, 'см³')],
      steps: [`Утворюється циліндр: висота $h = ${a}$ см (сторона-вісь), радіус $R = ${b}$ см.`, `$V = \\pi \\cdot ${b}^2 \\cdot ${a} = ${kpi(b * b * a)}$ см³.`],
    };
  },
};

export const topic34: Topic = {
  id: 'm34',
  subject: 'math',
  number: 34,
  title: 'Тіла обертання',
  summary: [
    'Циліндр утворюється обертанням прямокутника навколо сторони, конус — прямокутного трикутника навколо катета, куля — півкруга навколо діаметра.',
    'Об\'єм конуса втричі менший за об\'єм циліндра з тією самою основою і висотою.',
    'На НМТ відповіді часто записують через $\\pi$, тож $\\pi$ не потрібно підставляти як $3{,}14$.',
  ],
  formulas: [
    { name: 'Циліндр', tex: 'V = \\pi R^2 h,\\quad S_{\\text{біч}} = 2\\pi R h' },
    { name: 'Конус', tex: 'V = \\dfrac{1}{3}\\pi R^2 h,\\quad S_{\\text{біч}} = \\pi R l' },
    { name: 'Куля і сфера', tex: 'V = \\dfrac{4}{3}\\pi R^3,\\quad S = 4\\pi R^2' },
  ],
  prototypes: [cylinder, cone, sphere, rotation],
};
