import type { Prototype, Topic } from '../../engine/types';
import { adjacentFig, bisectorFig, clockFig, parallelFig } from './figs-plane';
import { M } from './tex';

/** Кут у градусах; хибні варіанти округлюємо до цілих, як у справжньому тесті. */
const deg = (x: number) => M(`${Math.round(x)}^\\circ`);

const adjacent: Prototype = {
  id: 'm26-adjacent',
  topic: 'm26',
  title: 'Суміжні кути',
  difficulty: 1,
  rule: 'Сума суміжних кутів дорівнює $180^\\circ$; вертикальні кути рівні.',
  trap: 'Суміжні кути в сумі дають $180^\\circ$, а не $90^\\circ$ чи $360^\\circ$.',
  generate(rng) {
    const kind = rng.pick(['ratio', 'diff'] as const);
    if (kind === 'ratio') {
      for (;;) {
        const [p, q] = rng.pick([[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [3, 7], [4, 5], [1, 8], [5, 7], [7, 11]] as const);
        if (180 % (p + q)) continue;
        const part = 180 / (p + q);
        const askBig = rng.next() < 0.5;
        const v = (askBig ? q : p) * part;
        return {
          kind: 'single_choice',
          stem: `Суміжні кути відносяться як ${p} : ${q}. Знайдіть ${askBig ? 'більший' : 'менший'} з них.`,
          figure: adjacentFig(`${p}x`, `${q}x`, Math.min(135, Math.max(45, (180 * q) / (p + q)))),
          correct: deg(v),
          distractors: [deg((askBig ? p : q) * part), deg(part), deg((askBig ? q : p) * (90 / (p + q))), deg(360 / (p + q) * (askBig ? q : p) > 179 ? 90 : (360 / (p + q)) * (askBig ? q : p)), deg(v + 10), deg(180 - part)],
          steps: [`Нехай кути $${p}x$ і $${q}x$: $${p + q}x = 180^\\circ$, $x = ${part}^\\circ$.`, `${askBig ? 'Більший' : 'Менший'}: $${askBig ? q : p} \\cdot ${part}^\\circ = ${v}^\\circ$.`],
        };
      }
    }
    for (;;) {
      const small = rng.int(20, 85);
      const d = 180 - 2 * small;
      if (d <= 0) continue;
      const big = small + d;
      return {
        kind: 'single_choice',
        stem: `Один із суміжних кутів на ${deg(d)} більший за інший. Знайдіть менший кут.`,
        figure: adjacentFig('x', `x + ${d}°`, Math.min(135, big)),
        correct: deg(small),
        distractors: [deg(big), deg((180 + d) / 2 === big ? big - 5 : (180 + d) / 2), deg(90 - d / 2 > 0 ? 90 - d / 2 : 45), deg(180 - d), deg(small + 10)],
        steps: [`$x + (x + ${d}^\\circ) = 180^\\circ$, $2x = ${180 - d}^\\circ$.`, `$x = ${small}^\\circ$.`],
      };
    }
  },
};

const parallel: Prototype = {
  id: 'm26-parallel',
  topic: 'm26',
  title: 'Паралельні прямі та січна',
  difficulty: 2,
  rule: 'При паралельних прямих і січній: відповідні та внутрішні різносторонні кути рівні, а внутрішні односторонні в сумі дають $180^\\circ$.',
  trap: 'Односторонні кути не рівні, а доповнюють один одного до $180^\\circ$.',
  generate(rng) {
    const a = rng.int(25, 155);
    if (a === 90) return this.generate(rng);
    const kind = rng.pick(['corr', 'alt', 'same'] as const);
    const name = kind === 'corr' ? 'відповідних' : kind === 'alt' ? 'внутрішніх різносторонніх' : 'внутрішніх односторонніх';
    const v = kind === 'same' ? 180 - a : a;
    return {
      kind: 'single_choice',
      stem: `Дві паралельні прямі перетнуто січною. Один із ${name} кутів дорівнює ${deg(a)}. Знайдіть другий кут цієї пари.`,
      figure: parallelFig(kind, a),
      correct: deg(v),
      distractors: [deg(kind === 'same' ? a : 180 - a), deg(90 - (a % 90)), deg(360 - a), deg(a / 2 === Math.floor(a / 2) ? a / 2 : a + 1), deg(v + 10)],
      steps: [kind === 'same' ? `Внутрішні односторонні кути в сумі дають $180^\\circ$: $180^\\circ - ${a}^\\circ = ${v}^\\circ$.` : `${kind === 'corr' ? 'Відповідні' : 'Внутрішні різносторонні'} кути при паралельних прямих рівні: $${v}^\\circ$.`],
    };
  },
};

const clock: Prototype = {
  id: 'm26-clock',
  topic: 'm26',
  title: 'Кут між стрілками годинника',
  difficulty: 2,
  rule: 'Циферблат — $360^\\circ$ на 12 поділок: між сусідніми цифрами $30^\\circ$. Годинна стрілка за хвилину проходить $0{,}5^\\circ$.',
  trap: 'О пів на якусь годину годинна стрілка стоїть посередині між цифрами, а не на цифрі.',
  generate(rng) {
    const h = rng.int(1, 11);
    const half = rng.next() < 0.5;
    const m = half ? 30 : 0;
    const hourAngle = h * 30 + m * 0.5;
    const minAngle = m * 6;
    let v = Math.abs(hourAngle - minAngle);
    if (v > 180) v = 360 - v;
    return {
      kind: 'short_answer',
      stem: `Який кут (у градусах) утворюють годинна і хвилинна стрілки о ${h}:${half ? '30' : '00'}? Укажіть менший із кутів.`,
      figure: clockFig(h, m),
      value: v,
      unit: '°',
      steps: half
        ? [`Хвилинна стрілка — на 6 (кут $180^\\circ$ від 12). Годинна — посередині між ${h} і ${h + 1}: $${h} \\cdot 30^\\circ + 15^\\circ = ${hourAngle}^\\circ$.`, `Різниця: $|${hourAngle}^\\circ - 180^\\circ| = ${Math.abs(hourAngle - 180)}^\\circ$${Math.abs(hourAngle - 180) > 180 ? `, менший кут ${v}°` : ''}.`]
        : [`Між стрілками ${Math.min(h, 12 - h)} поділок по $30^\\circ$.`, `$${Math.min(h, 12 - h)} \\cdot 30^\\circ = ${v}^\\circ$.`],
      shortcut: half
        ? [`Готова формула для часу $h$ год $m$ хв: кут $= |30h - 5{,}5m|$.`, `$|30 \\cdot ${h} - 5{,}5 \\cdot 30| = |${30 * h} - 165| = ${Math.abs(30 * h - 165)}^\\circ$${Math.abs(30 * h - 165) > 180 ? `; це більше за $180^\\circ$, тож менший кут $360^\\circ - ${Math.abs(30 * h - 165)}^\\circ = ${v}^\\circ$` : ''}.`]
        : undefined,
    };
  },
};

const bisector: Prototype = {
  id: 'm26-bisector',
  topic: 'm26',
  title: 'Бісектриса кута',
  difficulty: 2,
  rule: 'Бісектриса ділить кут навпіл. Кут між бісектрисами суміжних кутів завжди $90^\\circ$.',
  generate(rng) {
    const a = 2 * rng.int(15, 80);
    const kind = rng.pick(['half', 'withAdj'] as const);
    if (kind === 'half') {
      return {
        kind: 'single_choice',
        stem: `Промінь ${M('OC')} — бісектриса кута ${M('AOB')}, ${M(`\\angle AOB = ${a}^\\circ`)}. Знайдіть кут ${M('AOC')}.`,
        figure: bisectorFig('half', a),
        correct: deg(a / 2),
        distractors: [deg(a), deg(2 * a > 179 ? 90 : 2 * a), deg(180 - a), deg(90 - a / 2 > 0 ? 90 - a / 2 : 30), deg(a / 2 + 10)],
        steps: [`Бісектриса ділить кут навпіл: $${a}^\\circ : 2 = ${a / 2}^\\circ$.`],
      };
    }
    const b = 180 - a;
    const v = a / 2 + b;
    return {
      kind: 'single_choice',
      stem: `Кути ${M('AOB')} і ${M('BOC')} суміжні, ${M(`\\angle AOB = ${a}^\\circ`)}. Знайдіть кут між бісектрисою кута ${M('AOB')} і променем ${M('OC')}.`,
      figure: bisectorFig('withAdj', a),
      correct: deg(v),
      distractors: [deg(a / 2), deg(b), deg(90), deg(b / 2 + a / 2 === v ? b / 2 : b / 2 + a / 2), deg(180 - a / 2 === v ? v - 10 : 180 - a / 2)],
      steps: [`$\\angle BOC = 180^\\circ - ${a}^\\circ = ${b}^\\circ$.`, `Бісектриса відтинає від $\\angle AOB$ половину біля променя $OB$: $${a / 2}^\\circ$.`, `Шуканий кут: $${a / 2}^\\circ + ${b}^\\circ = ${v}^\\circ$.`],
    };
  },
};

export const topic26: Topic = {
  id: 'm26',
  subject: 'math',
  number: 26,
  title: 'Кути і прямі на площині',
  summary: [
    'Суміжні кути мають спільну сторону, а дві інші утворюють пряму — їх сума $180^\\circ$. Вертикальні кути рівні.',
    'Якщо дві паралельні прямі перетнуто січною, то відповідні кути рівні, внутрішні різносторонні рівні, а внутрішні односторонні в сумі дають $180^\\circ$.',
    'Бісектриса ділить кут навпіл. Повний оберт — $360^\\circ$.',
  ],
  formulas: [
    { name: 'Суміжні кути', tex: '\\alpha + \\beta = 180^\\circ' },
    { name: 'Односторонні кути', tex: '\\alpha + \\beta = 180^\\circ' },
    { name: 'Бісектриса', tex: '\\angle AOC = \\dfrac{1}{2}\\angle AOB' },
  ],
  prototypes: [adjacent, bisector, parallel, clock],
};
