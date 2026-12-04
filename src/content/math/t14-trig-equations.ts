import type { Prototype, Topic } from '../../engine/types';
import { M } from './tex';

const n = 'n \\in \\mathbb{Z}';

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
    const cases = [
      { eq: '\\sin x = \\dfrac{1}{2}', deg: 30 },
      { eq: '\\sin x = \\dfrac{\\sqrt{2}}{2}', deg: 45 },
      { eq: '\\sin x = \\dfrac{\\sqrt{3}}{2}', deg: 60 },
      { eq: '\\sin x = -\\dfrac{1}{2}', deg: 210 },
      { eq: '\\sin x = -1', deg: 270 },
      { eq: '\\cos x = \\dfrac{1}{2}', deg: 60 },
      { eq: '\\cos x = -\\dfrac{1}{2}', deg: 120 },
      { eq: '\\cos x = -\\dfrac{\\sqrt{2}}{2}', deg: 135 },
      { eq: '\\cos x = -\\dfrac{\\sqrt{3}}{2}', deg: 150 },
      { eq: '\\cos x = 0', deg: 90 },
      { eq: '\\cos x = -1', deg: 180 },
      { eq: '\\operatorname{tg} x = -1', deg: 135 },
      { eq: '\\operatorname{tg} x = \\sqrt{3}', deg: 60 },
    ];
    const c = rng.pick(cases);
    return {
      kind: 'short_answer',
      stem: `Знайдіть найменший додатний корінь рівняння ${M(c.eq)}. Відповідь запишіть у градусах.`,
      value: c.deg,
      unit: '°',
      steps: [`Переглядаємо кути від $0^\\circ$ за зростанням: першим потрібне значення дає $x = ${c.deg}^\\circ$.`],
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
    const [fn, base, step] = rng.pick([
      ['\\sin x = 0', 0, 180],
      ['\\cos x = 0', 90, 180],
      ['\\sin x = 1', 90, 360],
      ['\\cos x = 1', 0, 360],
      ['\\operatorname{tg} x = 1', 45, 180],
    ] as const);
    const turns = rng.int(1, 4);
    const end = turns * 180;
    const roots: number[] = [];
    for (let x = base; x <= end; x += step) if (x >= 0) roots.push(x);
    const endTex = turns === 1 ? '\\pi' : `${turns}\\pi`;
    return {
      kind: 'short_answer',
      stem: `Скільки коренів має рівняння ${M(fn)} на відрізку ${M(`[0;\\ ${endTex}]`)}?`,
      value: roots.length,
      steps: [
        `У градусах відрізок — від $0^\\circ$ до $${end}^\\circ$; корені повторюються через $${step}^\\circ$, починаючи з $${base}^\\circ$.`,
        `Корені на відрізку: ${roots.map((d) => `$${d}^\\circ$`).join(', ')}.`,
        `Усього: $${roots.length}$.`,
      ],
    };
  },
};

export const topic14: Topic = {
  id: 'm14',
  subject: 'math',
  number: 14,
  title: 'Тригонометричні рівняння',
  summary: [
    'Тригонометричні рівняння мають безліч розв\'язків, бо функції періодичні. Тому відповідь записують із $+\\pi n$ або $+2\\pi n$, де $n$ — будь-яке ціле число.',
    'Частинні випадки ($\\sin x = 0, \\pm 1$; $\\cos x = 0, \\pm 1$) варто знати напам\'ять — вони найпростіші й трапляються найчастіше.',
    'Якщо аргумент $kx$, розв\'яжіть відносно $kx$, а потім поділіть на $k$ усе, зокрема період.',
  ],
  formulas: [
    { name: 'Синус', tex: '\\sin x = a \\iff x = (-1)^n \\arcsin a + \\pi n' },
    { name: 'Косинус', tex: '\\cos x = a \\iff x = \\pm\\arccos a + 2\\pi n' },
    { name: 'Тангенс', tex: '\\operatorname{tg} x = a \\iff x = \\operatorname{arctg} a + \\pi n' },
    { name: 'Частинні випадки', tex: '\\sin x = 0 \\iff x = \\pi n,\\quad \\cos x = 0 \\iff x = \\dfrac{\\pi}{2} + \\pi n' },
  ],
  prototypes: [general, smallestPositive, linearArg, countRoots],
};
