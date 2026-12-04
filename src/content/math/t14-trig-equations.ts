import type { Prototype, Topic } from '../../engine/types';
import { M } from './tex';

const n = 'n \\in \\mathbb{Z}';

/** Табличні рівняння і їхні корені на [0°; 360°). */
const ROOTS: { eq: string; roots: number[] }[] = [
  { eq: '\\sin x = \\dfrac{1}{2}', roots: [30, 150] },
  { eq: '\\sin x = \\dfrac{\\sqrt{2}}{2}', roots: [45, 135] },
  { eq: '\\sin x = \\dfrac{\\sqrt{3}}{2}', roots: [60, 120] },
  { eq: '\\sin x = -\\dfrac{1}{2}', roots: [210, 330] },
  { eq: '\\sin x = -\\dfrac{\\sqrt{2}}{2}', roots: [225, 315] },
  { eq: '\\sin x = -\\dfrac{\\sqrt{3}}{2}', roots: [240, 300] },
  { eq: '\\sin x = 1', roots: [90] },
  { eq: '\\sin x = -1', roots: [270] },
  { eq: '\\sin x = 0', roots: [0, 180] },
  { eq: '\\cos x = \\dfrac{1}{2}', roots: [60, 300] },
  { eq: '\\cos x = \\dfrac{\\sqrt{2}}{2}', roots: [45, 315] },
  { eq: '\\cos x = \\dfrac{\\sqrt{3}}{2}', roots: [30, 330] },
  { eq: '\\cos x = -\\dfrac{1}{2}', roots: [120, 240] },
  { eq: '\\cos x = -\\dfrac{\\sqrt{2}}{2}', roots: [135, 225] },
  { eq: '\\cos x = -\\dfrac{\\sqrt{3}}{2}', roots: [150, 210] },
  { eq: '\\cos x = 0', roots: [90, 270] },
  { eq: '\\cos x = 1', roots: [0] },
  { eq: '\\cos x = -1', roots: [180] },
  { eq: '\\operatorname{tg} x = 1', roots: [45, 225] },
  { eq: '\\operatorname{tg} x = -1', roots: [135, 315] },
  { eq: '\\operatorname{tg} x = \\sqrt{3}', roots: [60, 240] },
  { eq: '\\operatorname{tg} x = -\\sqrt{3}', roots: [120, 300] },
  { eq: '\\operatorname{tg} x = \\dfrac{\\sqrt{3}}{3}', roots: [30, 210] },
  { eq: '\\operatorname{tg} x = 0', roots: [0, 180] },
];

/** Усі корені на відрізку [lo; hi] у градусах. */
function rootsIn(base: number[], lo: number, hi: number): number[] {
  const out: number[] = [];
  for (let k = -3; k <= 3; k++) for (const r of base) if (r + 360 * k >= lo && r + 360 * k <= hi) out.push(r + 360 * k);
  return out.sort((x, y) => x - y);
}

/** Кут у градусах (кратний 90°) через π: 270 → 3π/2. */
function piTex(d: number): string {
  const q = d / 90;
  if (q % 2 === 0) {
    const k = q / 2;
    return k === 0 ? '0' : k === 1 ? '\\pi' : k === -1 ? '-\\pi' : `${k}\\pi`;
  }
  return `${q < 0 ? '-' : ''}\\dfrac{${Math.abs(q) === 1 ? '' : Math.abs(q)}\\pi}{2}`;
}

const general: Prototype = {
  id: 'm14-general',
  topic: 'm14',
  title: 'Загальний розв\'язок найпростіших рівнянь',
  difficulty: 2,
  rule: '$\\sin x = 0 \\iff x = \\pi n$; $\\;\\cos x = 0 \\iff x = \\dfrac{\\pi}{2} + \\pi n$; $\\;\\sin x = 1 \\iff x = \\dfrac{\\pi}{2} + 2\\pi n$; $\\;\\cos x = 1 \\iff x = 2\\pi n$; $\\;\\operatorname{tg} x = a \\iff x = \\operatorname{arctg} a + \\pi n$.',
  trap: 'Для $\\sin x = 0$ і $\\cos x = 0$ період розв\'язків $\\pi$, а для $\\sin x = \\pm 1$ і $\\cos x = \\pm 1$ — $2\\pi$.',
  generate(rng) {
    const cases = [
      { eq: '\\sin x = 0', ans: `x = \\pi n,\\ ${n}` },
      { eq: '\\cos x = 0', ans: `x = \\dfrac{\\pi}{2} + \\pi n,\\ ${n}` },
      { eq: '\\sin x = 1', ans: `x = \\dfrac{\\pi}{2} + 2\\pi n,\\ ${n}` },
      { eq: '\\sin x = -1', ans: `x = -\\dfrac{\\pi}{2} + 2\\pi n,\\ ${n}` },
      { eq: '\\cos x = 1', ans: `x = 2\\pi n,\\ ${n}` },
      { eq: '\\cos x = -1', ans: `x = \\pi + 2\\pi n,\\ ${n}` },
      { eq: '\\operatorname{tg} x = 1', ans: `x = \\dfrac{\\pi}{4} + \\pi n,\\ ${n}` },
      { eq: '\\operatorname{tg} x = 0', ans: `x = \\pi n,\\ ${n}` },
      { eq: '\\operatorname{tg} x = \\sqrt{3}', ans: `x = \\dfrac{\\pi}{3} + \\pi n,\\ ${n}` },
      { eq: '\\cos x = \\dfrac{1}{2}', ans: `x = \\pm\\dfrac{\\pi}{3} + 2\\pi n,\\ ${n}` },
      { eq: '\\sin x = \\dfrac{1}{2}', ans: `x = (-1)^n\\dfrac{\\pi}{6} + \\pi n,\\ ${n}` },
      { eq: '\\cos x = \\dfrac{\\sqrt{2}}{2}', ans: `x = \\pm\\dfrac{\\pi}{4} + 2\\pi n,\\ ${n}` },
    ];
    const c = rng.pick(cases);
    const pool = [...new Set(cases.map((x) => x.ans))].filter((a) => a !== c.ans);
    return {
      kind: 'single_choice',
      stem: `Укажіть усі розв'язки рівняння ${M(c.eq)}.`,
      correct: M(c.ans),
      distractors: rng.shuffle(pool).map(M),
      steps: [`Це частинний випадок (або табличне значення). Розв'язки: $${c.ans}$.`],
    };
  },
};

const smallestPositive: Prototype = {
  id: 'm14-smallest',
  topic: 'm14',
  title: 'Найменший додатний корінь',
  difficulty: 2,
  rule: 'Знайдіть на одиничному колі кути з потрібним значенням синуса (косинуса) і виберіть найменший додатний.',
  trap: 'У рівнянні $\\cos x = -\\dfrac{1}{2}$ найменший додатний корінь — $120^\\circ$, а не $60^\\circ$.',
  generate(rng) {
    const c = rng.pick(ROOTS);
    const all = rootsIn(c.roots, -720, 720);
    const positive = rng.next() < 0.6;
    const v = positive ? all.filter((x) => x > 0)[0] : all.filter((x) => x < 0).slice(-1)[0];
    return {
      kind: 'short_answer',
      stem: `Знайдіть ${positive ? 'найменший додатний' : "найбільший від'ємний"} корінь рівняння ${M(c.eq)}. Відповідь запишіть у градусах.`,
      value: v,
      unit: '°',
      steps: [
        `Корені на одному оберті: ${c.roots.map((d) => `$${d}^\\circ$`).join(', ')}; далі вони повторюються через $360^\\circ$.`,
        positive
          ? `Найменший додатний серед них: $${v}^\\circ$.`
          : `Від'ємні корені отримуємо, віднімаючи $360^\\circ$; найбільший із них: $${v}^\\circ$.`,
      ],
    };
  },
};

const linearArg: Prototype = {
  id: 'm14-linear-arg',
  topic: 'm14',
  title: 'Рівняння з аргументом kx',
  difficulty: 3,
  rule: 'Спершу розв\'яжіть відносно $t = kx$, а потім поділіть усі розв\'язки (і період!) на $k$.',
  trap: 'Ділимо на $k$ і період: $2x = \\pi n \\Rightarrow x = \\dfrac{\\pi n}{2}$.',
  generate(rng) {
    const k = rng.pick([2, 3, 4, 5, 6] as const);
    const fn = rng.pick(['sin', 'cos', 'tg'] as const);
    const per = (m: string) => `\\dfrac{${m}}{${k}}`;
    const zeroAtPiN = fn !== 'cos'; // sin kx = 0 і tg kx = 0 ⇒ kx = πn
    const ans = zeroAtPiN ? `x = ${per('\\pi n')},\\ ${n}` : `x = \\dfrac{\\pi}{${2 * k}} + ${per('\\pi n')},\\ ${n}`;
    const name = fn === 'tg' ? '\\operatorname{tg}' : `\\${fn}`;
    return {
      kind: 'single_choice',
      stem: `Розв'яжіть рівняння ${M(`${name} ${k}x = 0`)}.`,
      correct: M(ans),
      distractors: [
        M(zeroAtPiN ? `x = ${k}\\pi n,\\ ${n}` : `x = \\dfrac{${k}\\pi}{2} + ${k}\\pi n,\\ ${n}`),
        M(zeroAtPiN ? `x = \\pi n,\\ ${n}` : `x = \\dfrac{\\pi}{2} + \\pi n,\\ ${n}`),
        M(zeroAtPiN ? `x = \\dfrac{\\pi}{${2 * k}} + ${per('\\pi n')},\\ ${n}` : `x = ${per('\\pi n')},\\ ${n}`),
        M(zeroAtPiN ? `x = ${per('2\\pi n')},\\ ${n}` : `x = \\dfrac{\\pi}{${2 * k}} + \\pi n,\\ ${n}`),
        M(`x = \\dfrac{\\pi}{${k}} + 2\\pi n,\\ ${n}`),
      ],
      steps: [
        zeroAtPiN ? `$${k}x = \\pi n$.` : `$${k}x = \\dfrac{\\pi}{2} + \\pi n$.`,
        `Ділимо на $${k}$: $${ans}$.`,
      ],
    };
  },
};

const countRoots: Prototype = {
  id: 'm14-count',
  topic: 'm14',
  title: 'Кількість коренів на проміжку',
  difficulty: 3,
  rule: 'Випишіть корені загальної формули при $n = 0, 1, 2, \\ldots$ (і від\'ємних $n$) та порахуйте ті, що потрапили в проміжок.',
  generate(rng) {
    for (;;) {
      const c = rng.pick(ROOTS);
      const lo = rng.pick([0, 0, -90, -180]);
      const hi = lo + 90 * rng.int(2, 8);
      if (hi > 720) continue;
      const roots = rootsIn(c.roots, lo, hi);
      if (!roots.length) continue;
      return {
        kind: 'short_answer',
        stem: `Скільки коренів має рівняння ${M(c.eq)} на відрізку ${M(`\\left[${piTex(lo)};\\ ${piTex(hi)}\\right]`)}?`,
        value: roots.length,
        steps: [
          `У градусах відрізок — від $${lo}^\\circ$ до $${hi}^\\circ$.`,
          `На одному оберті корені: ${c.roots.map((d) => `$${d}^\\circ$`).join(', ')}; вони повторюються через $360^\\circ$.`,
          `Корені на відрізку: ${roots.map((d) => `$${d}^\\circ$`).join(', ')}.`,
          `Усього: $${roots.length}$.`,
        ],
      };
    }
  },
};

export const topic14: Topic = {
  id: 'm14',
  subject: 'math',
  number: 14,
  title: 'Тригонометричні рівняння',
  formulas: [
    { name: 'Синус', tex: '\\sin x = a \\iff x = (-1)^n \\arcsin a + \\pi n' },
    { name: 'Косинус', tex: '\\cos x = a \\iff x = \\pm\\arccos a + 2\\pi n' },
    { name: 'Тангенс', tex: '\\operatorname{tg} x = a \\iff x = \\operatorname{arctg} a + \\pi n' },
    { name: 'Частинні випадки', tex: '\\sin x = 0 \\iff x = \\pi n,\\quad \\cos x = 0 \\iff x = \\dfrac{\\pi}{2} + \\pi n' },
  ],
  prototypes: [general, smallestPositive, linearArg, countRoots],
};
