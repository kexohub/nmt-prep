import { num } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { boxFig, prismFig, pyramidFig } from './figs-space';
import { M, quadHint } from './tex';

/** Цілі (a, b, c, d) з a² + b² + c² = d². */
const QUADS = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 10, 11, 15], [2, 5, 14, 15], [4, 8, 8, 12]] as const;

const cube: Prototype = {
  id: 'm33-cube',
  topic: 'm33',
  title: 'Куб',
  difficulty: 1,
  rule: 'Куб з ребром $a$: об\'єм $V = a^3$, площа поверхні $S = 6a^2$, діагональ $d = a\\sqrt{3}$.',
  trap: 'Поверхня куба — шість граней, а не чотири.',
  generate(rng) {
    const a = rng.int(2, 10);
    const ask = rng.pick(['volume', 'surface', 'edge'] as const);
    if (ask === 'volume') {
      return {
        kind: 'short_answer',
        stem: `Площа поверхні куба дорівнює ${6 * a * a} см². Знайдіть його об'єм.`,
        figure: boxFig(1, 1, 1, {}),
        value: a ** 3,
        unit: 'см³',
        steps: [`Площа однієї грані: $${6 * a * a} : 6 = ${a * a}$ см², ребро $a = ${a}$ см.`, `$V = ${a}^3 = ${a ** 3}$ см³.`],
      };
    }
    if (ask === 'surface') {
      return {
        kind: 'short_answer',
        stem: `Об'єм куба дорівнює ${a ** 3} см³. Знайдіть площу його поверхні.`,
        figure: boxFig(1, 1, 1, {}),
        value: 6 * a * a,
        unit: 'см²',
        steps: [`Ребро: $a = \\sqrt[3]{${a ** 3}} = ${a}$ см.`, `$S = 6a^2 = 6 \\cdot ${a * a} = ${6 * a * a}$ см².`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `Ребро куба дорівнює ${a} см. Знайдіть діагональ куба.`,
      figure: boxFig(1, 1, 1, { a: `${a}`, diag: '?' }),
      correct: M(`${a}\\sqrt{3}`) + ' см',
      distractors: [M(`${a}\\sqrt{2}`) + ' см', `${3 * a} см`, `${a * a} см`, M(`${2 * a}\\sqrt{3}`) + ' см', M(`\\sqrt{${2 * a}}`) + ' см'],
      steps: [`$d = \\sqrt{a^2 + a^2 + a^2} = a\\sqrt{3} = ${a}\\sqrt{3}$ см.`],
    };
  },
};

const boxDiagonal: Prototype = {
  id: 'm33-box-diagonal',
  topic: 'm33',
  title: 'Діагональ прямокутного паралелепіпеда',
  difficulty: 2,
  rule: '$d^2 = a^2 + b^2 + c^2$, де $a$, $b$, $c$ — виміри паралелепіпеда.',
  generate(rng) {
    const [a, b, c, d] = rng.pick(QUADS);
    const k = rng.pick([1, 1, 2, 3] as const);
    const [x, y, z] = rng.shuffle([a * k, b * k, c * k]);
    if (rng.next() < 0.35) {
      // Відомі діагональ і два виміри — знайти третій.
      return {
        kind: 'short_answer',
        stem: `Діагональ прямокутного паралелепіпеда дорівнює ${d * k} см, а два його виміри — ${x} см і ${y} см. Знайдіть третій вимір.`,
        figure: boxFig(x, y, z, { a: `${x}`, b: `${y}`, c: '?', diag: `${d * k}` }),
        value: z,
        unit: 'см',
        steps: [`$d^2 = a^2 + b^2 + c^2$, тому $c^2 = ${d * k}^2 - ${x}^2 - ${y}^2 = ${(d * k) ** 2} - ${x * x} - ${y * y} = ${z * z}$.`, `$c = ${z}$ см.`],
      };
    }
    return {
      kind: 'short_answer',
      stem: `Виміри прямокутного паралелепіпеда дорівнюють ${x} см, ${y} см і ${z} см. Знайдіть його діагональ.`,
      figure: boxFig(x, y, z, { a: `${x}`, b: `${y}`, c: `${z}`, diag: '?' }),
      value: d * k,
      unit: 'см',
      steps: [`$d = \\sqrt{${x}^2 + ${y}^2 + ${z}^2} = \\sqrt{${x * x + y * y + z * z}} = ${d * k}$ см.`],
      shortcut: quadHint(x, y, z, d * k) ? [`Виміри $${x}, ${y}, ${z}$ — це «просторова трійка» $${quadHint(x, y, z, d * k)}$. Діагональ $${d * k}$ см.`] : undefined,
    };
  },
};

const prismVolume: Prototype = {
  id: 'm33-prism',
  topic: 'm33',
  title: 'Об\'єм призми',
  difficulty: 2,
  rule: 'Об\'єм призми $V = S_{\\text{осн}} \\cdot h$.',
  trap: 'Площа прямокутного трикутника в основі — половина добутку катетів.',
  generate(rng) {
    const a = rng.int(2, 10);
    const b = rng.int(2, 10);
    const h = rng.int(2, 12);
    const S = (a * b) / 2;
    return {
      kind: 'short_answer',
      stem: `Основа прямої призми — прямокутний трикутник з катетами ${a} см і ${b} см. Висота призми ${h} см. Знайдіть об'єм призми.`,
      figure: prismFig(`${a}`, `${b}`, `${h}`),
      value: S * h,
      unit: 'см³',
      steps: [`$S_{\\text{осн}} = \\dfrac{${a} \\cdot ${b}}{2} = ${num(S).replace(',', '{,}')}$ см².`, `$V = ${num(S).replace(',', '{,}')} \\cdot ${h} = ${num(S * h).replace(',', '{,}')}$ см³.`],
    };
  },
};

const pyramidVolume: Prototype = {
  id: 'm33-pyramid',
  topic: 'm33',
  title: 'Об\'єм піраміди',
  difficulty: 2,
  rule: 'Об\'єм піраміди $V = \\dfrac{1}{3} S_{\\text{осн}} \\cdot h$.',
  trap: 'Не забудьте множник $\\dfrac{1}{3}$ — без нього вийде об\'єм призми.',
  generate(rng) {
    const a = rng.int(2, 12);
    const h = 3 * rng.int(1, 6);
    const V = (a * a * h) / 3;
    return {
      kind: 'single_choice',
      stem: `Основа піраміди — квадрат зі стороною ${a} см, висота піраміди ${h} см. Знайдіть об'єм піраміди.`,
      figure: pyramidFig(`${a}`, `${h}`),
      correct: `${num(V)} см³`,
      distractors: [`${num(a * a * h)} см³`, `${num((a * a * h) / 2)} см³`, `${num((a * h) / 3)} см³`, `${num((4 * a * h) / 3)} см³`, `${num(V + a)} см³`],
      steps: [`$S_{\\text{осн}} = ${a}^2 = ${a * a}$ см².`, `$V = \\dfrac{1}{3} \\cdot ${a * a} \\cdot ${h} = ${V}$ см³.`],
    };
  },
};

const elements: Prototype = {
  id: 'm33-elements',
  topic: 'm33',
  title: 'Вершини, ребра, грані',
  difficulty: 1,
  rule: '$n$-кутна призма: $2n$ вершин, $3n$ ребер, $n + 2$ грані. $n$-кутна піраміда: $n + 1$ вершина, $2n$ ребер, $n + 1$ грань.',
  generate(rng) {
    const n = rng.int(3, 20);
    const prism = rng.next() < 0.5;
    const vals = prism ? { v: 2 * n, e: 3 * n, f: n + 2 } : { v: n + 1, e: 2 * n, f: n + 1 };
    const word = { v: 'вершин', e: 'ребер', f: 'граней' } as const;
    const body = prism ? 'призма' : 'піраміда';
    const why = prism
      ? `Призма з $${n}$-кутником в основі: вершин $2 \\cdot ${n} = ${2 * n}$, ребер $3 \\cdot ${n} = ${3 * n}$ (по $${n}$ у кожній основі й $${n}$ бічних), граней $${n} + 2 = ${n + 2}$.`
      : `Піраміда з $${n}$-кутником в основі: вершин $${n} + 1 = ${n + 1}$, ребер $2 \\cdot ${n} = ${2 * n}$ (по $${n}$ в основі й бічних), граней $${n} + 1 = ${n + 1}$.`;
    const ask = rng.pick(['v', 'e', 'f'] as const);
    if (rng.next() < 0.4) {
      // Обернена задача: відома кількість ребер, знайти вершини або грані.
      const want = rng.pick(['v', 'f'] as const);
      return {
        kind: 'short_answer',
        stem: `${prism ? 'Призма' : 'Піраміда'} має ${vals.e} ${word.e}. Скільки ${word[want]} має ця ${body}?`,
        value: vals[want],
        steps: [`У ${prism ? 'призми' : 'піраміди'} з $n$-кутником в основі ${prism ? '$3n$' : '$2n$'} ребер: $n = ${vals.e} : ${prism ? 3 : 2} = ${n}$.`, why, `Відповідь: $${vals[want]}$.`],
      };
    }
    return {
      kind: 'short_answer',
      stem: `Скільки ${word[ask]} має ${n}-кутна ${body}?`,
      value: vals[ask],
      steps: [why, `Відповідь: $${vals[ask]}$.`],
    };
  },
};

export const topic33: Topic = {
  id: 'm33',
  subject: 'math',
  number: 33,
  title: 'Многогранники',
  formulas: [
    { name: 'Куб', tex: 'V = a^3,\\quad S = 6a^2,\\quad d = a\\sqrt{3}' },
    { name: 'Прямокутний паралелепіпед', tex: 'V = abc,\\quad d^2 = a^2 + b^2 + c^2' },
    { name: 'Призма', tex: 'V = S_{\\text{осн}} \\cdot h' },
    { name: 'Піраміда', tex: 'V = \\dfrac{1}{3} S_{\\text{осн}} \\cdot h' },
  ],
  prototypes: [elements, cube, boxDiagonal, prismVolume, pyramidVolume],
};
