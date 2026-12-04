import type { Prototype, Topic } from '../../engine/types';
import { frac, gcd, M } from './tex';

/** Табличні значення: кут у градусах → sin, cos, tg (LaTeX). */
const TABLE: Record<number, { sin: string; cos: string; tg: string | null }> = {
  0: { sin: '0', cos: '1', tg: '0' },
  30: { sin: '\\dfrac{1}{2}', cos: '\\dfrac{\\sqrt{3}}{2}', tg: '\\dfrac{\\sqrt{3}}{3}' },
  45: { sin: '\\dfrac{\\sqrt{2}}{2}', cos: '\\dfrac{\\sqrt{2}}{2}', tg: '1' },
  60: { sin: '\\dfrac{\\sqrt{3}}{2}', cos: '\\dfrac{1}{2}', tg: '\\sqrt{3}' },
  90: { sin: '1', cos: '0', tg: null },
  120: { sin: '\\dfrac{\\sqrt{3}}{2}', cos: '-\\dfrac{1}{2}', tg: '-\\sqrt{3}' },
  135: { sin: '\\dfrac{\\sqrt{2}}{2}', cos: '-\\dfrac{\\sqrt{2}}{2}', tg: '-1' },
  150: { sin: '\\dfrac{1}{2}', cos: '-\\dfrac{\\sqrt{3}}{2}', tg: '-\\dfrac{\\sqrt{3}}{3}' },
  180: { sin: '0', cos: '-1', tg: '0' },
};
const ALL_VALUES = ['0', '1', '-1', '\\dfrac{1}{2}', '-\\dfrac{1}{2}', '\\dfrac{\\sqrt{2}}{2}', '-\\dfrac{\\sqrt{2}}{2}', '\\dfrac{\\sqrt{3}}{2}', '-\\dfrac{\\sqrt{3}}{2}', '\\sqrt{3}', '\\dfrac{\\sqrt{3}}{3}'];

/** Градуси → радіани в LaTeX: 150 → \dfrac{5\pi}{6}. */
function rad(deg: number): string {
  if (deg === 0) return '0';
  const g = gcd(deg, 180);
  const p = deg / g;
  const q = 180 / g;
  const top = p === 1 ? '\\pi' : `${p}\\pi`;
  return q === 1 ? top : `\\dfrac{${top}}{${q}}`;
}

const tableValue: Prototype = {
  id: 'm09-table',
  topic: 'm09',
  title: 'Табличні значення',
  difficulty: 1,
  rule: '$\\sin 30^\\circ = \\dfrac{1}{2}$, $\\sin 45^\\circ = \\dfrac{\\sqrt{2}}{2}$, $\\sin 60^\\circ = \\dfrac{\\sqrt{3}}{2}$; косинуси — у зворотному порядку; $\\operatorname{tg} = \\dfrac{\\sin}{\\cos}$.',
  trap: 'Не переплутайте $\\sin 30^\\circ = \\dfrac{1}{2}$ і $\\cos 30^\\circ = \\dfrac{\\sqrt{3}}{2}$.',
  generate(rng) {
    for (;;) {
      const deg = rng.pick([30, 45, 60, 90, 120, 135, 150, 180] as const);
      const fn = rng.pick(['sin', 'cos', 'tg'] as const);
      const v = TABLE[deg][fn];
      if (v === null) continue;
      const useRad = rng.next() < 0.5;
      const arg = useRad ? rad(deg) : `${deg}^\\circ`;
      const name = fn === 'tg' ? '\\operatorname{tg}' : `\\${fn}`;
      const other = fn === 'sin' ? TABLE[deg].cos : TABLE[deg].sin;
      return {
        kind: 'single_choice',
        stem: `Обчисліть ${M(`${name} ${arg}`)}.`,
        correct: M(v),
        distractors: [M(other), ...ALL_VALUES.filter((x) => x !== v && x !== other).map(M)],
        steps: [
          ...(useRad ? [`$${rad(deg)} = ${deg}^\\circ$.`] : []),
          deg > 90 ? `Формула зведення: $${name} ${deg}^\\circ = ${fn === 'sin' ? '' : '-'}${name} ${180 - deg}^\\circ$ (у II чверті синус додатний, косинус і тангенс від'ємні).` : `За таблицею значень.`,
          `$${name} ${arg} = ${v}$.`,
        ].filter((s) => !(deg === 180 && s.startsWith('Формула'))),
      };
    }
  },
};

const degRad: Prototype = {
  id: 'm09-deg-rad',
  topic: 'm09',
  title: 'Градуси і радіани',
  difficulty: 1,
  rule: '$180^\\circ = \\pi$ радіан, тому $\\alpha^\\circ = \\dfrac{\\alpha \\pi}{180}$.',
  generate(rng) {
    const deg = rng.pick([20, 30, 36, 40, 45, 60, 72, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330] as const);
    const toRad = rng.next() < 0.6;
    if (toRad) {
      return {
        kind: 'single_choice',
        stem: `Виразіть ${M(`${deg}^\\circ`)} у радіанах.`,
        correct: M(rad(deg)),
        distractors: [M(rad(180 - deg > 0 ? 180 - deg : 360 - deg)), M(rad(deg * 2 <= 360 ? deg * 2 : deg - 90)), M(`\\dfrac{${deg}}{\\pi}`), M(`${deg}\\pi`), M(rad(deg + 30))],
        steps: [`$${deg}^\\circ = \\dfrac{${deg} \\cdot \\pi}{180} = ${rad(deg)}$.`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `Виразіть ${M(rad(deg))} радіан у градусах.`,
      correct: M(`${deg}^\\circ`),
      distractors: [M(`${180 - deg > 0 ? 180 - deg : 360 - deg}^\\circ`), M(`${deg * 2}^\\circ`), M(`${deg / 2}^\\circ`), M(`${deg + 30}^\\circ`), M(`${Math.round(deg / 3.14)}^\\circ`)],
      steps: [`Замінюємо $\\pi$ на $180^\\circ$: $${rad(deg)} = ${deg}^\\circ$.`],
    };
  },
};

const pythagIdentity: Prototype = {
  id: 'm09-identity',
  topic: 'm09',
  title: 'Основна тригонометрична тотожність',
  difficulty: 2,
  rule: '$\\sin^2\\alpha + \\cos^2\\alpha = 1$, тому $\\cos\\alpha = \\pm\\sqrt{1 - \\sin^2\\alpha}$; знак визначає чверть.',
  trap: 'Не забудьте про знак: у II чверті косинус від\'ємний, у III — від\'ємні і синус, і косинус.',
  generate(rng) {
    const [p, q, h] = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25]] as const);
    const quarter = rng.pick([1, 2, 3, 4] as const);
    const sinSign = quarter <= 2 ? 1 : -1;
    const cosSign = quarter === 1 || quarter === 4 ? 1 : -1;
    const range = { 1: '0 < \\alpha < \\dfrac{\\pi}{2}', 2: '\\dfrac{\\pi}{2} < \\alpha < \\pi', 3: '\\pi < \\alpha < \\dfrac{3\\pi}{2}', 4: '\\dfrac{3\\pi}{2} < \\alpha < 2\\pi' }[quarter];
    const giveSin = rng.next() < 0.5;
    const given = giveSin ? frac(sinSign * p, h) : frac(cosSign * q, h);
    const askTg = rng.next() < 0.3;
    const ans = askTg ? frac(sinSign * cosSign * p, q) : giveSin ? frac(cosSign * q, h) : frac(sinSign * p, h);
    const wrongSign = askTg ? frac(-sinSign * cosSign * p, q) : giveSin ? frac(-cosSign * q, h) : frac(-sinSign * p, h);
    const askName = askTg ? '\\operatorname{tg}\\alpha' : giveSin ? '\\cos\\alpha' : '\\sin\\alpha';
    return {
      kind: 'single_choice',
      stem: `Відомо, що ${M(`${giveSin ? '\\sin' : '\\cos'}\\alpha = ${given}`)} і ${M(range)}. Знайдіть ${M(askName)}.`,
      correct: M(ans),
      distractors: [M(wrongSign), M(frac(q, p)), M(frac(-q, p)), M(frac(p, q)), M(frac(h - p, h)), M(frac(h, q))],
      steps: [
        giveSin
          ? `$\\cos^2\\alpha = 1 - \\left(${frac(p, h)}\\right)^2 = ${frac(q * q, h * h)}$, тож $|\\cos\\alpha| = ${frac(q, h)}$.`
          : `$\\sin^2\\alpha = 1 - \\left(${frac(q, h)}\\right)^2 = ${frac(p * p, h * h)}$, тож $|\\sin\\alpha| = ${frac(p, h)}$.`,
        `Кут у ${['', 'I', 'II', 'III', 'IV'][quarter]} чверті: синус ${sinSign > 0 ? 'додатний' : "від'ємний"}, косинус ${cosSign > 0 ? 'додатний' : "від'ємний"}.`,
        askTg ? `$\\operatorname{tg}\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha} = ${ans}$.` : `$${askName} = ${ans}$.`,
      ],
      shortcut: [
        `Без квадратів: ${giveSin ? `$${p}$ і $${h}$` : `$${q}$ і $${h}$`} — це числа з піфагорової трійки $(${Math.min(p, q)}, ${Math.max(p, q)}, ${h})$. Уяви прямокутний трикутник з гіпотенузою $${h}$: ${giveSin ? `протилежний катет $${p}$, тож прилеглий $${q}$` : `прилеглий катет $${q}$, тож протилежний $${p}$`}.`,
        `${askTg ? `$|\\operatorname{tg}\\alpha| = ${frac(p, q)}$` : giveSin ? `$|\\cos\\alpha| = ${frac(q, h)}$` : `$|\\sin\\alpha| = ${frac(p, h)}$`}, а знак беремо за чвертю: $${askName} = ${ans}$.`,
      ],
    };
  },
};

const reduction: Prototype = {
  id: 'm09-reduction',
  topic: 'm09',
  title: 'Формули зведення',
  difficulty: 2,
  rule: 'Для $\\pi \\pm \\alpha$ і $2\\pi - \\alpha$ функція не змінюється; для $\\dfrac{\\pi}{2} \\pm \\alpha$ і $\\dfrac{3\\pi}{2} \\pm \\alpha$ змінюється на кофункцію ($\\sin \\leftrightarrow \\cos$). Знак — як у вихідної функції в тій чверті (вважаючи $\\alpha$ гострим).',
  trap: 'Знак визначаємо за вихідною функцією, а не за тією, що вийшла.',
  generate(rng) {
    const cases = [
      { e: '\\sin(\\pi - \\alpha)', r: '\\sin\\alpha' },
      { e: '\\cos(\\pi - \\alpha)', r: '-\\cos\\alpha' },
      { e: '\\sin(\\pi + \\alpha)', r: '-\\sin\\alpha' },
      { e: '\\cos(\\pi + \\alpha)', r: '-\\cos\\alpha' },
      { e: '\\sin\\left(\\dfrac{\\pi}{2} + \\alpha\\right)', r: '\\cos\\alpha' },
      { e: '\\cos\\left(\\dfrac{\\pi}{2} + \\alpha\\right)', r: '-\\sin\\alpha' },
      { e: '\\sin\\left(\\dfrac{\\pi}{2} - \\alpha\\right)', r: '\\cos\\alpha' },
      { e: '\\cos\\left(\\dfrac{\\pi}{2} - \\alpha\\right)', r: '\\sin\\alpha' },
      { e: '\\sin\\left(\\dfrac{3\\pi}{2} - \\alpha\\right)', r: '-\\cos\\alpha' },
      { e: '\\cos\\left(\\dfrac{3\\pi}{2} + \\alpha\\right)', r: '\\sin\\alpha' },
      { e: '\\cos(2\\pi - \\alpha)', r: '\\cos\\alpha' },
      { e: '\\sin(2\\pi - \\alpha)', r: '-\\sin\\alpha' },
      { e: '\\operatorname{tg}(\\pi + \\alpha)', r: '\\operatorname{tg}\\alpha' },
      { e: '\\operatorname{tg}(\\pi - \\alpha)', r: '-\\operatorname{tg}\\alpha' },
    ];
    const c = rng.pick(cases);
    const pool = ['\\sin\\alpha', '-\\sin\\alpha', '\\cos\\alpha', '-\\cos\\alpha', '\\operatorname{tg}\\alpha', '-\\operatorname{tg}\\alpha', '\\operatorname{ctg}\\alpha'];
    return {
      kind: 'single_choice',
      stem: `Спростіть вираз ${M(c.e)}.`,
      correct: M(c.r),
      distractors: pool.filter((x) => x !== c.r).map(M),
      steps: [`За формулою зведення: $${c.e} = ${c.r}$.`],
    };
  },
};

const doubleAngle: Prototype = {
  id: 'm09-double',
  topic: 'm09',
  title: 'Формули подвійного кута',
  difficulty: 3,
  rule: '$\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha$, $\\;\\cos 2\\alpha = \\cos^2\\alpha - \\sin^2\\alpha$',
  generate(rng) {
    const k = rng.pick([1, 2, 3, 4, 6, 8, 10] as const);
    if (rng.next() < 0.5) {
      // 2k·sin α·cos α = k·sin 2α; для α = 15° або 75° маємо sin 2α = 1/2.
      const al = rng.pick([15, 75] as const);
      return {
        kind: 'short_answer',
        stem: `Обчисліть ${M(`${2 * k}\\sin ${al}^\\circ \\cos ${al}^\\circ`)}.`,
        value: k / 2,
        steps: [`$${2 * k}\\sin ${al}^\\circ \\cos ${al}^\\circ = ${k} \\cdot 2\\sin ${al}^\\circ \\cos ${al}^\\circ = ${k}\\sin ${2 * al}^\\circ$.`, `$\\sin ${2 * al}^\\circ = \\dfrac{1}{2}$, тому $${k} \\cdot \\dfrac{1}{2} = ${frac(k, 2)}$.`],
      };
    }
    // k(cos² α − sin² α) = k cos 2α, для 2α ∈ {60, 120} → ±1/2
    const al = rng.pick([30, 60] as const);
    const cv = al === 30 ? 0.5 : -0.5;
    return {
      kind: 'short_answer',
      stem: `Обчисліть ${M(`${k}\\left(\\cos^2 ${al}^\\circ - \\sin^2 ${al}^\\circ\\right)`)}.`,
      value: k * cv,
      steps: [`$\\cos^2 ${al}^\\circ - \\sin^2 ${al}^\\circ = \\cos ${2 * al}^\\circ = ${al === 30 ? '\\dfrac{1}{2}' : '-\\dfrac{1}{2}'}$.`, `$${k} \\cdot \\left(${al === 30 ? '\\dfrac{1}{2}' : '-\\dfrac{1}{2}'}\\right) = ${frac(al === 30 ? k : -k, 2)}$.`],
    };
  },
};

export const topic09: Topic = {
  id: 'm09',
  subject: 'math',
  number: 9,
  title: 'Тригонометричні вирази',
  summary: [
    'Кути вимірюють у градусах і радіанах: $180^\\circ = \\pi$. На одиничному колі $\\cos\\alpha$ — абсциса точки, $\\sin\\alpha$ — ордината.',
    'Знаки: у I чверті все додатне; у II — лише синус; у III — лише тангенс і котангенс; у IV — лише косинус.',
    'Головна тотожність $\\sin^2\\alpha + \\cos^2\\alpha = 1$ дозволяє за однією функцією знайти іншу, а формули зведення — перейти до гострого кута.',
  ],
  formulas: [
    { name: 'Основна тотожність', tex: '\\sin^2\\alpha + \\cos^2\\alpha = 1' },
    { name: 'Тангенс', tex: '\\operatorname{tg}\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha},\\quad \\operatorname{tg}\\alpha \\cdot \\operatorname{ctg}\\alpha = 1' },
    { name: 'Подвійний кут', tex: '\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha,\\quad \\cos 2\\alpha = \\cos^2\\alpha - \\sin^2\\alpha' },
    { name: 'Радіани', tex: '\\alpha^\\circ = \\dfrac{\\pi\\alpha}{180}' },
  ],
  prototypes: [degRad, tableValue, reduction, pythagIdentity, doubleAngle],
};
