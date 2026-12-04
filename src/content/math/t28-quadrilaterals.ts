import { num } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { parallelogramFig, rectFig, rhombusFig, trapezoidFig } from './figs-plane';
import { M, tripleHint } from './tex';

const deg = (x: number) => M(`${x}^\\circ`);

const parallelogramAngles: Prototype = {
  id: 'm28-parallelogram-angles',
  topic: 'm28',
  title: 'Кути паралелограма',
  difficulty: 1,
  rule: 'У паралелограмі протилежні кути рівні, а сума кутів, прилеглих до однієї сторони, дорівнює $180^\\circ$.',
  trap: 'Сусідні кути в сумі дають $180^\\circ$, а не $360^\\circ$ і не $90^\\circ$.',
  generate(rng) {
    for (;;) {
      const a = rng.int(35, 85);
      const diff = rng.next() < 0.5;
      if (diff) {
        const d = 180 - 2 * a;
        if (d < 10) continue;
        const b = 180 - a;
        return {
          kind: 'single_choice',
          stem: `Один із кутів паралелограма на ${M(`${d}^\\circ`)} більший за інший. Знайдіть більший кут паралелограма.`,
          figure: parallelogramFig(a, 'x', `x + ${d}°`),
          correct: deg(b),
          distractors: [deg(a), deg(a + d / 2), deg(180 - d), deg((360 - d) / 2), deg(b + 10), deg(d)],
          steps: [`Сусідні кути: $x + (x + ${d}^\\circ) = 180^\\circ$, тобто $2x = ${180 - d}^\\circ$, $x = ${a}^\\circ$.`, `Більший кут: $${a}^\\circ + ${d}^\\circ = ${b}^\\circ$.`],
        };
      }
      const b = 180 - a;
      return {
        kind: 'single_choice',
        stem: `Один із кутів паралелограма дорівнює ${deg(a)}. Знайдіть його тупий кут.`,
        figure: parallelogramFig(a, `${a}°`, '?'),
        correct: deg(b),
        distractors: [deg(a), deg(360 - a), deg(90 + a), deg(360 - 2 * a), deg(2 * a), deg(b - 10)],
        steps: [`Сусідні кути паралелограма в сумі дають $180^\\circ$.`, `$180^\\circ - ${a}^\\circ = ${b}^\\circ$.`],
      };
    }
  },
};

const rectDiagonal: Prototype = {
  id: 'm28-rect-diagonal',
  topic: 'm28',
  title: 'Діагональ прямокутника',
  difficulty: 1,
  rule: 'Діагональ ділить прямокутник на два прямокутні трикутники: $d^2 = a^2 + b^2$.',
  generate(rng) {
    const [a, b, d] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25]] as const);
    const findD = rng.next() < 0.5;
    return findD
      ? {
          kind: 'short_answer',
          stem: `Сторони прямокутника дорівнюють ${a} см і ${b} см. Знайдіть його діагональ.`,
          figure: rectFig(b, a, `${b}`, `${a}`, '?'),
          value: d,
          unit: 'см',
          steps: [`$d^2 = ${a}^2 + ${b}^2 = ${a * a + b * b}$.`, `$d = ${d}$ см.`],
        }
      : {
          kind: 'short_answer',
          stem: `Діагональ прямокутника дорівнює ${d} см, а одна з його сторін — ${a} см. Знайдіть площу прямокутника.`,
          figure: rectFig(b, a, '?', `${a}`, `${d}`),
          value: a * b,
          unit: 'см²',
          steps: [`Друга сторона: $b = \\sqrt{${d}^2 - ${a}^2} = \\sqrt{${d * d - a * a}} = ${b}$ см.`, `$S = ${a} \\cdot ${b} = ${a * b}$ см².`],
        };
  },
};

const rhombus: Prototype = {
  id: 'm28-rhombus',
  topic: 'm28',
  title: 'Ромб',
  difficulty: 2,
  rule: 'Діагоналі ромба перпендикулярні й діляться точкою перетину навпіл. Площа ромба $S = \\dfrac{d_1 d_2}{2}$.',
  trap: 'Площа ромба — половина добутку діагоналей, а не сам добуток.',
  generate(rng) {
    const [x, y, s] = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [4, 3, 5], [12, 5, 13]] as const);
    const d1 = 2 * x;
    const d2 = 2 * y;
    if (rng.next() < 0.5) {
      const S = (d1 * d2) / 2;
      return {
        kind: 'single_choice',
        stem: `Діагоналі ромба дорівнюють ${d1} см і ${d2} см. Знайдіть площу ромба.`,
        figure: rhombusFig(d1, d2, `${d1}`, `${d2}`),
        correct: `${num(S)} см²`,
        distractors: [`${num(d1 * d2)} см²`, `${num(S / 2)} см²`, `${num(d1 + d2)} см²`, `${num(s * s)} см²`, `${num(2 * (d1 + d2))} см²`],
        steps: [`$S = \\dfrac{d_1 d_2}{2} = \\dfrac{${d1} \\cdot ${d2}}{2} = ${S}$ см².`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `Діагоналі ромба дорівнюють ${d1} см і ${d2} см. Знайдіть сторону ромба.`,
      figure: rhombusFig(d1, d2, `${d1}`, `${d2}`, '?'),
      correct: `${s} см`,
      distractors: [`${2 * s} см`, `${(d1 + d2) / 2} см`, `${x + y} см`, `${Math.abs(d1 - d2) || s + 1} см`, `${s + 1} см`],
      steps: [`Половини діагоналей: $${x}$ см і $${y}$ см — це катети прямокутного трикутника, а сторона ромба — гіпотенуза.`, `$a = \\sqrt{${x}^2 + ${y}^2} = \\sqrt{${s * s}} = ${s}$ см.`],
      shortcut: tripleHint(x, y, s) ? [`Половини діагоналей $${x}$ і $${y}$ — катети з піфагорової трійки $${tripleHint(x, y, s)}$, тож сторона $${s}$ см одразу.`] : undefined,
    };
  },
};

const trapezoidMidline: Prototype = {
  id: 'm28-trapezoid-midline',
  topic: 'm28',
  title: 'Середня лінія трапеції',
  difficulty: 1,
  rule: 'Середня лінія трапеції дорівнює півсумі основ: $m = \\dfrac{a + b}{2}$.',
  trap: 'Півсума, а не піврізниця і не сума основ.',
  generate(rng) {
    for (;;) {
      const a = rng.int(3, 20);
      const b = rng.int(a + 2, 30);
      if ((a + b) % 2) continue;
      const m = (a + b) / 2;
      if (rng.next() < 0.5) {
        return {
          kind: 'short_answer',
          stem: `Основи трапеції дорівнюють ${a} см і ${b} см. Знайдіть середню лінію трапеції.`,
          figure: trapezoidFig(a, b, { top: `${a}`, bottom: `${b}`, midline: '?' }),
          value: m,
          unit: 'см',
          steps: [`$m = \\dfrac{${a} + ${b}}{2} = ${m}$ см.`],
        };
      }
      return {
        kind: 'short_answer',
        stem: `Середня лінія трапеції дорівнює ${m} см, а менша основа — ${a} см. Знайдіть більшу основу.`,
        figure: trapezoidFig(a, b, { top: `${a}`, bottom: '?', midline: `${m}` }),
        value: b,
        unit: 'см',
        steps: [`$\\dfrac{${a} + b}{2} = ${m}$, тобто $${a} + b = ${2 * m}$.`, `$b = ${2 * m} - ${a} = ${b}$ см.`],
      };
    }
  },
};

const perimeter: Prototype = {
  id: 'm28-perimeter',
  topic: 'm28',
  title: 'Периметр прямокутника',
  difficulty: 1,
  rule: 'Периметр прямокутника $P = 2(a + b)$, площа $S = ab$.',
  trap: 'Півпериметр $a + b = \\dfrac{P}{2}$ — не забудьте поділити периметр на 2.',
  generate(rng) {
    const a = rng.int(2, 15);
    const b = a + rng.int(1, 10);
    const P = 2 * (a + b);
    return {
      kind: 'single_choice',
      stem: `Периметр прямокутника дорівнює ${P} см, а одна з його сторін — ${a} см. Знайдіть площу прямокутника.`,
      figure: rectFig(b, a, '?', `${a}`, ''),
      correct: `${num(a * b)} см²`,
      distractors: [`${num(a * (P - a))} см²`, `${num(a * (P / 2))} см²`, `${num(a * (P - 2 * a))} см²`, `${num(b * b)} см²`, `${num(a * a)} см²`, `${num(a * b * 2)} см²`],
      steps: [`Півпериметр: $${P} : 2 = ${a + b}$ см, друга сторона $${a + b} - ${a} = ${b}$ см.`, `$S = ${a} \\cdot ${b} = ${a * b}$ см².`],
    };
  },
};

export const topic28: Topic = {
  id: 'm28',
  subject: 'math',
  number: 28,
  title: 'Чотирикутники',
  summary: [
    'Сума кутів опуклого чотирикутника $360^\\circ$. Паралелограм: протилежні сторони й кути рівні, сусідні кути в сумі $180^\\circ$, діагоналі діляться навпіл.',
    'Прямокутник — паралелограм із прямими кутами, діагоналі рівні. Ромб — паралелограм з рівними сторонами, діагоналі перпендикулярні. Квадрат — і те, й інше.',
    'Трапеція — дві сторони паралельні (основи). Середня лінія трапеції паралельна основам і дорівнює їх півсумі.',
  ],
  formulas: [
    { name: 'Периметр прямокутника', tex: 'P = 2(a + b)' },
    { name: 'Діагональ прямокутника', tex: 'd^2 = a^2 + b^2' },
    { name: 'Площа ромба', tex: 'S = \\dfrac{d_1 d_2}{2}' },
    { name: 'Середня лінія трапеції', tex: 'm = \\dfrac{a + b}{2}' },
  ],
  prototypes: [parallelogramAngles, perimeter, rectDiagonal, trapezoidMidline, rhombus],
};
