import { num, tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { angleSumFig, isoscelesFig, midlineFig, rightTrigFig, rightTriangleFig, similarFig } from './figs-plane';
import { frac, M, pythTriples, tripleHint } from './tex';

/** Пифагорові трійки (катет, катет, гіпотенуза). */
const TRIPLES = pythTriples(50);

const pythagoras: Prototype = {
  id: 'm27-pythagoras',
  topic: 'm27',
  title: 'Теорема Піфагора',
  difficulty: 1,
  rule: 'У прямокутному трикутнику $c^2 = a^2 + b^2$, де $c$ — гіпотенуза, $a$ і $b$ — катети.',
  trap: 'Катет шукаємо через різницю: $a = \\sqrt{c^2 - b^2}$. Корінь із суми квадратів дає гіпотенузу, а не катет.',
  generate(rng) {
    const [a0, b0, c] = rng.pick(TRIPLES);
    const [a, b] = rng.next() < 0.5 ? [a0, b0] : [b0, a0];
    if (rng.next() < 0.5) {
      return {
        kind: 'short_answer',
        stem: `Катети прямокутного трикутника дорівнюють ${a} см і ${b} см. Знайдіть гіпотенузу.`,
        figure: rightTriangleFig(a, b, `${a}`, `${b}`, '?'),
        value: c,
        unit: 'см',
        steps: [`$c^2 = ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$.`, `$c = \\sqrt{${c * c}} = ${c}$ см.`],
        shortcut: tripleHint(a, b, c) ? [`Катети ${a} і ${b} — це піфагорова трійка $${tripleHint(a, b, c)}$, тож гіпотенуза $${c}$ см без жодних квадратів.`] : undefined,
      };
    }
    return {
      kind: 'short_answer',
      stem: `Гіпотенуза прямокутного трикутника дорівнює ${c} см, а один із катетів — ${a} см. Знайдіть другий катет.`,
      figure: rightTriangleFig(a, b, `${a}`, '?', `${c}`),
      value: b,
      unit: 'см',
      steps: [`$b^2 = c^2 - a^2 = ${c}^2 - ${a}^2 = ${c * c} - ${a * a} = ${b * b}$.`, `$b = \\sqrt{${b * b}} = ${b}$ см.`],
      shortcut: [
        ...(tripleHint(a, b, c) ? [`Гіпотенуза ${c} і катет ${a} — з піфагорової трійки $${tripleHint(a, b, c)}$, тож другий катет $${b}$ см.`] : []),
        `${tripleHint(a, b, c) ? 'Або' : 'Через'} різницю квадратів, без великих чисел: $\\sqrt{${c}^2 - ${a}^2} = \\sqrt{(${c} - ${a})(${c} + ${a})} = \\sqrt{${c - a} \\cdot ${c + a}} = \\sqrt{${b * b}} = ${b}$ см.`,
      ],
    };
  },
};

const angleSum: Prototype = {
  id: 'm27-angle-sum',
  topic: 'm27',
  title: 'Сума кутів трикутника',
  difficulty: 1,
  rule: 'Сума кутів трикутника дорівнює $180^\\circ$.',
  generate(rng) {
    for (;;) {
      const a = rng.int(20, 100);
      const b = rng.int(15, 90);
      const c = 180 - a - b;
      if (c < 10 || a === b || b === c || a === c) continue;
      return {
        kind: 'single_choice',
        stem: `Два кути трикутника дорівнюють ${M(`${a}^\\circ`)} і ${M(`${b}^\\circ`)}. Знайдіть третій кут.`,
        figure: angleSumFig(a, b, `${a}°`, `${b}°`, '?'),
        correct: M(`${c}^\\circ`),
        distractors: [M(`${360 - a - b}^\\circ`), M(`${a + b}^\\circ`), M(`${Math.abs(a - b)}^\\circ`), M(`${90 - Math.min(a, b) > 0 ? 90 - Math.min(a, b) : 45}^\\circ`), M(`${c + 10}^\\circ`), M(`${180 - a}^\\circ`)],
        steps: [`$180^\\circ - ${a}^\\circ - ${b}^\\circ = ${c}^\\circ$.`],
      };
    }
  },
};

const isosceles: Prototype = {
  id: 'm27-isosceles',
  topic: 'm27',
  title: 'Рівнобедрений трикутник',
  difficulty: 2,
  rule: 'У рівнобедреному трикутнику кути при основі рівні: $\\alpha = \\dfrac{180^\\circ - \\beta}{2}$, де $\\beta$ — кут при вершині.',
  trap: 'Уважно прочитайте, який кут дано — при вершині чи при основі.',
  generate(rng) {
    const top = rng.next() < 0.5;
    if (top) {
      const beta = 2 * rng.int(10, 70);
      const alpha = (180 - beta) / 2;
      return {
        kind: 'single_choice',
        stem: `Кут при вершині рівнобедреного трикутника дорівнює ${M(`${beta}^\\circ`)}. Знайдіть кут при основі.`,
        figure: isoscelesFig(alpha, '?', `${beta}°`),
        correct: M(`${alpha}^\\circ`),
        distractors: [M(`${180 - beta}^\\circ`), M(`${beta}^\\circ`), M(`${beta / 2}^\\circ`), M(`${180 - 2 * beta > 0 ? 180 - 2 * beta : 90 - beta / 2 + 10}^\\circ`), M(`${alpha + 10}^\\circ`), M(`${90 - beta / 2 + 5}^\\circ`)],
        steps: [`Кути при основі рівні, тому кожен $= \\dfrac{180^\\circ - ${beta}^\\circ}{2} = ${alpha}^\\circ$.`],
      };
    }
    const alpha = rng.int(25, 85);
    const beta = 180 - 2 * alpha;
    return {
      kind: 'single_choice',
      stem: `Кут при основі рівнобедреного трикутника дорівнює ${M(`${alpha}^\\circ`)}. Знайдіть кут при вершині.`,
      figure: isoscelesFig(alpha, `${alpha}°`, '?'),
      correct: M(`${beta}^\\circ`),
      distractors: [M(`${180 - alpha}^\\circ`), M(`${alpha}^\\circ`), M(`${(180 - alpha) / 2}^\\circ`), M(`${2 * alpha}^\\circ`), M(`${90 - alpha + 1}^\\circ`), M(`${beta + 10}^\\circ`)],
      steps: [`Два кути при основі по $${alpha}^\\circ$.`, `Кут при вершині: $180^\\circ - 2 \\cdot ${alpha}^\\circ = ${beta}^\\circ$.`],
    };
  },
};

const midline: Prototype = {
  id: 'm27-midline',
  topic: 'm27',
  title: 'Середня лінія трикутника',
  difficulty: 1,
  rule: 'Середня лінія трикутника паралельна стороні і дорівнює її половині.',
  generate(rng) {
    const form = rng.pick(['back', 'fwd', 'perim'] as const);
    if (form === 'perim') {
      for (;;) {
        const [a, b, c] = [rng.int(4, 30), rng.int(4, 30), rng.int(4, 30)];
        if (a + b <= c || a + c <= b || b + c <= a) continue;
        const P = a + b + c;
        return {
          kind: 'short_answer',
          stem: `Сторони трикутника дорівнюють ${a} см, ${b} см і ${c} см. Знайдіть периметр трикутника, вершинами якого є середини сторін даного трикутника.`,
          value: P / 2,
          unit: 'см',
          steps: [`Сторони нового трикутника — середні лінії, кожна вдвічі менша за сторону.`, `Тому периметр теж удвічі менший: $(${a} + ${b} + ${c}) : 2 = ${P} : 2 = ${tnum(P / 2)}$ см.`],
        };
      }
    }
    if (form === 'back') {
      const m = rng.int(6, 80) / 2;
      return {
        kind: 'short_answer',
        stem: `Середня лінія трикутника, паралельна стороні ${M('AC')}, дорівнює ${num(m)} см. Знайдіть ${M('AC')}.`,
        figure: midlineFig('?', num(m)),
        value: 2 * m,
        unit: 'см',
        steps: [`Середня лінія вдвічі менша за сторону, тому $AC = 2 \\cdot ${tnum(m)} = ${2 * m}$ см.`],
      };
    }
    const side = rng.int(6, 80);
    return {
      kind: 'short_answer',
      stem: `Сторона ${M('AC')} трикутника ${M('ABC')} дорівнює ${side} см. Знайдіть середню лінію, паралельну ${M('AC')}.`,
      figure: midlineFig(`${side}`, '?'),
      value: side / 2,
      unit: 'см',
      steps: [`Середня лінія дорівнює половині сторони: $${side} : 2 = ${tnum(side / 2)}$ см.`],
    };
  },
};

const similar: Prototype = {
  id: 'm27-similar',
  topic: 'm27',
  title: 'Подібні трикутники',
  difficulty: 2,
  rule: 'У подібних трикутників відповідні сторони пропорційні: $\\dfrac{A_1B_1}{AB} = \\dfrac{B_1C_1}{BC} = k$.',
  trap: 'Ставте у відношення відповідні сторони — ті, що лежать проти рівних кутів.',
  generate(rng) {
    const [p, q] = rng.pick([[1, 2], [1, 3], [2, 3], [3, 2], [2, 1], [3, 4], [4, 3], [5, 2], [2, 5], [3, 1]] as const);
    const u = rng.int(1, 4);
    const ab = q * u * 2;
    const bc = q * u * rng.pick([3, 5, 7] as const);
    const a1b1 = (ab * p) / q;
    const b1c1 = (bc * p) / q;
    return {
      kind: 'short_answer',
      stem: `Трикутник ${M('ABC')} подібний до трикутника ${M('A_1B_1C_1')}, ${M(`AB = ${ab}`)} см, ${M(`BC = ${bc}`)} см, ${M(`A_1B_1 = ${tnum(a1b1)}`)} см. Знайдіть ${M('B_1C_1')}.`,
      figure: similarFig(ab, bc, p / q, [`${ab}`, `${bc}`, tnum(a1b1).replace('{,}', ','), '?']),
      value: b1c1,
      unit: 'см',
      steps: [
        `Коефіцієнт подібності: $k = \\dfrac{A_1B_1}{AB} = \\dfrac{${tnum(a1b1)}}{${ab}} = ${frac(p, q)}$.`,
        `$B_1C_1 = k \\cdot BC = ${frac(p, q)} \\cdot ${bc} = ${tnum(b1c1)}$ см.`,
      ],
    };
  },
};

const rightTrig: Prototype = {
  id: 'm27-right-trig',
  topic: 'm27',
  title: 'Катет проти кута 30°',
  difficulty: 2,
  rule: 'Катет, що лежить проти кута $30^\\circ$, дорівнює половині гіпотенузи. Загалом: $a = c \\sin\\alpha$, де $\\alpha$ — кут проти катета $a$.',
  trap: 'Половині гіпотенузи дорівнює катет проти кута $30^\\circ$, а не проти $60^\\circ$.',
  generate(rng) {
    const c = 2 * rng.int(2, 15);
    const askOpp30 = rng.next() < 0.6;
    if (askOpp30) {
      return {
        kind: 'single_choice',
        stem: `У прямокутному трикутнику гіпотенуза дорівнює ${c} см, а один із гострих кутів — ${M('30^\\circ')}. Знайдіть катет, що лежить проти цього кута.`,
        figure: rightTrigFig(`${c}`, 30),
        correct: `${num(c / 2)} см`,
        distractors: [`${num(c * 2)} см`, M(`${tnum(c / 2)}\\sqrt{3}`) + ' см', M(`${tnum(c / 2)}\\sqrt{2}`) + ' см', `${num(c / 3)} см`, `${num(c - 1)} см`, `${num(c / 2 + 1)} см`],
        steps: [`$a = c \\sin 30^\\circ = ${c} \\cdot \\dfrac{1}{2} = ${tnum(c / 2)}$ см.`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `У прямокутному трикутнику гіпотенуза дорівнює ${c} см, а один із гострих кутів — ${M('60^\\circ')}. Знайдіть катет, що лежить проти цього кута.`,
      figure: rightTrigFig(`${c}`, 60),
      correct: M(`${tnum(c / 2)}\\sqrt{3}`) + ' см',
      distractors: [`${num(c / 2)} см`, M(`${tnum(c / 2)}\\sqrt{2}`) + ' см', M(`${c}\\sqrt{3}`) + ' см', `${num(c * 2)} см`, M(`\\dfrac{${c}}{\\sqrt{3}}`) + ' см'],
      steps: [`$a = c \\sin 60^\\circ = ${c} \\cdot \\dfrac{\\sqrt{3}}{2} = ${tnum(c / 2)}\\sqrt{3}$ см.`],
    };
  },
};

export const topic27: Topic = {
  id: 'm27',
  subject: 'math',
  number: 27,
  title: 'Трикутники',
  formulas: [
    { name: 'Сума кутів', tex: '\\alpha + \\beta + \\gamma = 180^\\circ' },
    { name: 'Теорема Піфагора', tex: 'c^2 = a^2 + b^2' },
    { name: 'Синус гострого кута', tex: '\\sin\\alpha = \\dfrac{a}{c}' },
    { name: 'Середня лінія', tex: 'm = \\dfrac{a}{2}' },
    { name: 'Теорема косинусів', tex: 'c^2 = a^2 + b^2 - 2ab\\cos\\gamma' },
  ],
  prototypes: [angleSum, midline, pythagoras, isosceles, similar, rightTrig],
};
