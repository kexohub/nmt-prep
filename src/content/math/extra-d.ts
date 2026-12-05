import type { Figure, P } from '../../engine/figure';
import type { Prototype } from '../../engine/types';
import { ang, fig, label, names, polar, seg } from './fig';
import { boxFig } from './figs-space';
import { frac, gcd, M, pt } from './tex';

/**
 * Підсилення тем, де було найменше типів задач (7, 12, 13, 14, 22, 26, 31, 32, 34).
 * Ідеї — за зразком НМТ 2022–2025, ЗНО і демоваріантів; числа генеруються заново, умови свої.
 */

const sgn = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`);
/** Коефіцієнт перед змінною: 1 → «», −1 → «-». */
const cf = (n: number) => (n === 1 ? '' : n === -1 ? '-' : `${n}`);

/** p/q · π у LaTeX. */
function piFrac(p: number, q: number): string {
  if (p === 0) return '0';
  const g = gcd(Math.abs(p), q);
  const [a, b] = [p / g, q / g];
  const s = a < 0 ? '-' : '';
  const num = Math.abs(a) === 1 ? '\\pi' : `${Math.abs(a)}\\pi`;
  return b === 1 ? `${s}${num}` : `${s}\\dfrac{${num}}{${b}}`;
}

// ───────────── Тема 7. Дробово-раціональні вирази ─────────────

const SUP = (n: number) => (n === 1 ? '' : `^{${n}}`);
const monomial: Prototype = {
  id: 'm07-monomial',
  topic: 'm07',
  title: 'Скорочення дробу з одночленами',
  difficulty: 1,
  rule: 'Коефіцієнти ділимо, а степені однієї змінної віднімаємо: $\\dfrac{a^5}{a^2} = a^3$. Що лишилося зі степенем у знаменнику — пишемо в знаменник.',
  trap: 'При діленні показники віднімають, а не ділять; коефіцієнти ділять, а не віднімають.',
  generate(rng) {
    for (;;) {
      const k = rng.int(2, 6);
      const c2 = rng.int(2, 7);
      const c1 = k * c2;
      const [p, r] = [rng.int(1, 4), rng.int(1, 4)];
      const [q, s] = [rng.int(1, 5), rng.int(1, 4)];
      if (p === r || q === s || p > r) continue; // a — у знаменнику, b — за обставинами
      const da = r - p;
      const db = q - s;
      const top = `${k}${db > 0 ? `b${SUP(db)}` : ''}`;
      const bottom = `a${SUP(da)}${db < 0 ? `b${SUP(-db)}` : ''}`;
      const correct = M(`\\dfrac{${top}}{${bottom}}`);
      const wrong = [
        M(`\\dfrac{${c1 - c2}${db > 0 ? `b${SUP(db)}` : ''}}{${bottom}}`),
        M(`\\dfrac{${k}${db > 0 ? `b${SUP(q + s)}` : ''}}{a${SUP(r + p)}${db < 0 ? `b${SUP(q + s)}` : ''}}`),
        M(`${k}a${SUP(da)}${db > 0 ? `b${SUP(db)}` : ''}`),
        M(`${c1 * c2}a${SUP(p + r)}b${SUP(q + s)}`),
      ];
      return {
        kind: 'single_choice',
        stem: `Скоротіть дріб $\\dfrac{${c1}a${SUP(p)}b${SUP(q)}}{${c2}a${SUP(r)}b${SUP(s)}}$.`,
        correct,
        distractors: wrong.filter((w) => w !== correct),
        steps: [
          `Числа: $${c1} : ${c2} = ${k}$.`,
          `$\\dfrac{a${SUP(p)}}{a${SUP(r)}} = \\dfrac{1}{a${SUP(da)}}$, $\\dfrac{b${SUP(q)}}{b${SUP(s)}} = ${db > 0 ? `b${SUP(db)}` : `\\dfrac{1}{b${SUP(-db)}}`}$.`,
          `Разом ${correct}.`,
        ],
      };
    }
  },
};

const toNumber: Prototype = {
  id: 'm07-to-number',
  topic: 'm07',
  title: 'Вираз, що дорівнює числу',
  difficulty: 2,
  rule: 'Спершу скоротіть кожен дріб (винесіть спільний множник), потім зведіть до спільного знаменника. Часто вся буква скорочується і лишається число.',
  trap: 'Мінус перед дробом стосується всього чисельника: $-\\dfrac{2a + b}{c} = \\dfrac{-2a - b}{c}$.',
  generate(rng) {
    const p = rng.int(1, 4);
    const q = rng.int(1, 4);
    const P = p === 1 ? '' : p;
    const top1 = `${P}a^2 + ${P}ab`;
    const top2 = `${p + q}a + ${q === 1 ? '' : q}b`;
    return {
      kind: 'single_choice',
      stem: `Спростіть вираз $\\dfrac{${top1}}{(a + b)^2} - \\dfrac{${top2}}{a + b}$.`,
      correct: M(`${-q}`),
      distractors: [M(`${q}`), M(`${p}`), M(`${-p}`), M(`\\dfrac{${p}a - ${q === 1 ? '' : q}b}{a + b}`), M(`${p + q}`)],
      steps: [
        `Перший дріб: $\\dfrac{${P}a(a + b)}{(a + b)^2} = \\dfrac{${P}a}{a + b}$.`,
        `$\\dfrac{${P}a - ${p + q}a - ${q === 1 ? '' : q}b}{a + b} = \\dfrac{${cf(-q)}a - ${q === 1 ? '' : q}b}{a + b} = \\dfrac{${-q}(a + b)}{a + b} = ${-q}$.`,
      ],
    };
  },
};

const diffSquares: Prototype = {
  id: 'm07-diff-squares-value',
  topic: 'm07',
  title: 'Скоротити, а потім підставити',
  difficulty: 2,
  rule: 'Перед підстановкою розкладіть чисельник на множники ($a^2 - b^2 = (a - b)(a + b)$) і скоротіть: рахувати стане значно легше.',
  trap: 'Скорочувати можна лише множники, а не доданки.',
  generate(rng) {
    const k = rng.int(2, 9);
    const m = rng.int(2, 5);
    const x = rng.pick([k + 0.5, k + 1.5, 2 * k + 0.25, k * 10 + 1]);
    const v = (x - k) * m;
    const xs = String(x).replace('.', '{,}');
    return {
      kind: 'short_answer',
      stem: `Обчисліть значення виразу $\\dfrac{${m}x^2 - ${m * k * k}}{x + ${k}}$, якщо $x = ${xs}$.`,
      value: v,
      steps: [
        `$${m}x^2 - ${m * k * k} = ${m}(x^2 - ${k * k}) = ${m}(x - ${k})(x + ${k})$.`,
        `Після скорочення: $${m}(x - ${k})$.`,
        `$${m}(${xs} - ${k}) = ${String(v).replace('.', '{,}')}$.`,
      ],
    };
  },
};

// ───────────── Тема 12. Показникові рівняння ─────────────

const squareExp: Prototype = {
  id: 'm12-square-exp',
  topic: 'm12',
  title: 'Степінь з показником x²',
  difficulty: 2,
  rule: 'Зведіть обидві частини до однієї основи і прирівняйте показники. Рівняння $x^2 = c$ при $c > 0$ має два корені $\\pm\\sqrt{c}$.',
  trap: 'Не загубіть від\'ємний корінь: $x^2 = 4$ ⇒ $x = 2$ або $x = -2$.',
  generate(rng) {
    const a = rng.pick([2, 3, 5]);
    const m = rng.int(1, a === 2 ? 3 : 2);
    const c = m * m;
    const shift = rng.int(0, 3);
    const ask = rng.pick(['min', 'prod'] as const);
    const lhs = shift ? `${a}^{x^2 + ${shift}}` : `${a}^{x^2}`;
    return {
      kind: 'short_answer',
      stem: `Розв'яжіть рівняння $${lhs} = ${a ** (c + shift)}$. ${ask === 'min' ? 'У відповіді запишіть найменший корінь.' : 'У відповіді запишіть добуток коренів.'}`,
      value: ask === 'min' ? -m : -c,
      steps: [
        `$${a ** (c + shift)} = ${a}^{${c + shift}}$ ⇒ $x^2${shift ? ` + ${shift}` : ''} = ${c + shift}$ ⇒ $x^2 = ${c}$.`,
        `$x = ${m}$ або $x = ${-m}$.`,
        ask === 'min' ? `Найменший $${-m}$.` : `Добуток $${m} \\cdot (${-m}) = ${-c}$.`,
      ],
    };
  },
};

const factorOut: Prototype = {
  id: 'm12-factor-out',
  topic: 'm12',
  title: 'Винесення степеня за дужки',
  difficulty: 2,
  rule: '$a^{x + k} = a^x \\cdot a^k$. Якщо в рівнянні степені з однаковою основою відрізняються на число в показнику, винесіть найменший степінь за дужки.',
  trap: '$2^{x + 2}$ — це $4 \\cdot 2^x$, а не $2^x + 2$.',
  generate(rng) {
    const a = rng.pick([2, 3]);
    const k = rng.int(1, 3);
    const sign = rng.pick([1, -1]);
    const x = rng.int(1, 4);
    const coef = a ** k + sign;
    const rhs = coef * a ** x;
    return {
      kind: 'short_answer',
      stem: `Розв'яжіть рівняння $${a}^{x + ${k}} ${sign > 0 ? '+' : '-'} ${a}^x = ${rhs}$.`,
      value: x,
      steps: [
        `$${a}^{x + ${k}} = ${a ** k} \\cdot ${a}^x$ ⇒ $${a}^x(${a ** k} ${sign > 0 ? '+' : '-'} 1) = ${rhs}$.`,
        `$${a}^x = ${rhs} : ${coef} = ${a ** x} = ${a}^{${x}}$ ⇒ $x = ${x}$.`,
      ],
    };
  },
};

const fracBaseIneq: Prototype = {
  id: 'm12-frac-base-ineq',
  topic: 'm12',
  title: 'Нерівність з основою, меншою за 1',
  difficulty: 2,
  rule: 'Якщо основа між $0$ і $1$, показникова функція спадає: при переході до показників знак нерівності змінюється на протилежний.',
  trap: 'Перед порівнянням показників зведіть обидві частини до однієї основи: $4 = \\left(\\dfrac{1}{2}\\right)^{-2}$.',
  generate(rng) {
    const a = rng.pick([2, 3]);
    const m = rng.int(1, 3);
    const c = rng.int(-4, 4);
    const strict = rng.pick([true, false]);
    // (1/a)^(x − c) ≥ a^m ⇔ x − c ≤ −m ⇔ x ≤ c − m
    const bound = c - m;
    const ans = strict ? bound - 1 : bound;
    const lhs = `\\left(\\dfrac{1}{${a}}\\right)^{x ${sgn(-c)}}`.replace('x + 0', 'x').replace('x - 0', 'x');
    return {
      kind: 'short_answer',
      stem: `Укажіть найбільший цілий розв'язок нерівності $${lhs} ${strict ? '>' : '\\ge'} ${a ** m}$.`,
      value: ans,
      steps: [
        `$${a ** m} = \\left(\\dfrac{1}{${a}}\\right)^{${-m}}$.`,
        `Основа $\\dfrac{1}{${a}} < 1$ ⇒ знак змінюється: $x ${sgn(-c)} ${strict ? '<' : '\\le'} ${-m}$ ⇒ $x ${strict ? '<' : '\\le'} ${bound}$.`.replace('x + 0', 'x').replace('x - 0', 'x'),
        `Найбільше ціле: $${ans}$.`,
      ],
    };
  },
};

// ───────────── Тема 13. Логарифмічні рівняння і нерівності ─────────────

const logIneqCount: Prototype = {
  id: 'm13-ineq-count',
  topic: 'm13',
  title: 'Цілі розв\'язки логарифмічної нерівності',
  difficulty: 2,
  rule: 'Порівнюючи аргументи, при основі $a > 1$ знак зберігаємо, при $0 < a < 1$ — змінюємо. І обов\'язково додаємо умову: аргумент логарифма додатний.',
  trap: 'Без області визначення відповідь виходить нескінченною або з зайвими числами.',
  generate(rng) {
    for (;;) {
      const small = rng.pick([true, false]);
      const base = small ? rng.pick(['0{,}5', '0{,}3', '\\frac{1}{3}']) : rng.pick(['2', '3', '5']);
      const b = rng.int(-3, 4);
      const c = rng.int(2, 9);
      // log(x + b) ? log c; ОДЗ x > −b
      // small: x + b > c ... хочемо скінченний проміжок: (small і «>») або (big і «<»)
      const sign = small ? '>' : '<';
      const lo = -b;
      const hi = c - b;
      const count = hi - lo - 1;
      if (count < 2 || b === 0) continue;
      const xb = b === 0 ? 'x' : `x ${sgn(b)}`;
      return {
        kind: 'short_answer',
        stem: `Скільки цілих розв'язків має нерівність $\\log_{${base}}(${xb}) ${sign} \\log_{${base}} ${c}$?`,
        value: count,
        steps: [
          small ? `Основа менша за $1$ ⇒ знак змінюється: $${xb} < ${c}$ ⇒ $x < ${hi}$.` : `Основа більша за $1$ ⇒ знак зберігається: $${xb} < ${c}$ ⇒ $x < ${hi}$.`,
          `Область визначення: $${xb} > 0$ ⇒ $x > ${lo}$.`,
          `$x \\in (${lo};\\ ${hi})$: цілі від $${lo + 1}$ до $${hi - 1}$ — їх $${count}$.`,
        ],
      };
    }
  },
};

const logQuadratic: Prototype = {
  id: 'm13-quadratic',
  topic: 'm13',
  title: 'Логарифм від квадратного тричлена',
  difficulty: 2,
  rule: '$\\log_a f(x) = \\log_a c$ ⇔ $f(x) = c$, якщо $c > 0$: тоді $f(x) > 0$ виконується автоматично. Далі — звичайне квадратне рівняння.',
  trap: 'Перевірку області визначення тут робити не треба, але потрібно знайти обидва корені.',
  generate(rng) {
    for (;;) {
      const r1 = rng.int(1, 8);
      const r2 = -rng.int(1, 6);
      const k = r1 + r2;
      const m = -r1 * r2;
      if (k === 0) continue;
      const base = rng.pick([2, 3, 5, 7]);
      const ask = rng.pick(['sum', 'max'] as const);
      const lin = k === 1 ? 'x' : k === -1 ? '-x' : `${k}x`;
      return {
        kind: 'short_answer',
        stem: `Розв'яжіть рівняння $\\log_{${base}}(x^2 ${lin.startsWith('-') ? '+ ' + lin.slice(1) : '- ' + lin}) = \\log_{${base}} ${m}$. ${ask === 'sum' ? 'У відповіді запишіть суму коренів.' : 'У відповіді запишіть більший корінь.'}`,
        value: ask === 'sum' ? k : r1,
        steps: [
          `$x^2 ${lin.startsWith('-') ? '+ ' + lin.slice(1) : '- ' + lin} = ${m}$ ($${m} > 0$, тож аргумент додатний) ⇒ $x^2 ${lin.startsWith('-') ? '+ ' + lin.slice(1) : '- ' + lin} - ${m} = 0$.`,
          `Корені $${r1}$ і $${r2}$ (за Вієтою: сума $${k}$, добуток $${-m}$).`,
          ask === 'sum' ? `Сума $${k}$.` : `Більший $${r1}$.`,
        ],
      };
    }
  },
};

const logSubst: Prototype = {
  id: 'm13-substitution',
  topic: 'm13',
  title: 'Логарифмічне рівняння із заміною',
  difficulty: 3,
  rule: 'Якщо логарифм входить у квадраті, зробіть заміну $t = \\log_a x$, розв\'яжіть квадратне рівняння, потім поверніться: $x = a^t$.',
  trap: 'Відповідь — значення $x$, а не $t$.',
  generate(rng) {
    for (;;) {
      const t1 = rng.int(-2, 3);
      const t2 = rng.int(1, 4);
      if (t1 === t2 || t1 === 0) continue;
      const a = rng.pick([2, 3]);
      const s = t1 + t2;
      if (s < 0) continue; // відповідь — ціле число (на НМТ — десятковий дріб без нескінченних хвостів)
      const p = t1 * t2;
      const x1 = a ** t1;
      const x2 = a ** t2;
      const prod = a ** s;
      const mid = s === 0 ? '' : ` ${s > 0 ? '-' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}\\log_{${a}} x`;
      return {
        kind: 'short_answer',
        stem: `Розв'яжіть рівняння $\\log_{${a}}^2 x${mid} ${sgn(p)} = 0$. У відповіді запишіть добуток коренів.`,
        value: prod,
        steps: [
          `$t = \\log_{${a}} x$: $t^2${s === 0 ? '' : ` ${s > 0 ? '-' : '+'} ${Math.abs(s) === 1 ? '' : Math.abs(s)}t`} ${sgn(p)} = 0$ ⇒ $t = ${t1}$ або $t = ${t2}$ (Вієта).`,
          `$x = ${a}^{${t1}} = ${frac(t1 < 0 ? 1 : x1, t1 < 0 ? a ** -t1 : 1)}$, $x = ${a}^{${t2}} = ${x2}$.`,
          `Добуток $${a}^{${t1} + ${par(t2)}} = ${a}^{${s}} = ${frac(s < 0 ? 1 : prod, s < 0 ? a ** -s : 1)}$.`,
        ],
      };
    }
  },
};

// ───────────── Тема 14. Тригонометричні рівняння ─────────────

const pickRoot: Prototype = {
  id: 'm14-pick-root',
  topic: 'm14',
  title: 'Який із чисел — корінь',
  difficulty: 2,
  rule: '$\\sin t = -1$ ⇔ $t = -\\dfrac{\\pi}{2} + 2\\pi n$; $\\sin t = 1$ ⇔ $t = \\dfrac{\\pi}{2} + 2\\pi n$; $\\cos t = -1$ ⇔ $t = \\pi + 2\\pi n$. Для $\\sin kx$ спершу знайдіть $kx$, потім поділіть на $k$.',
  trap: 'Ділимо на $k$ увесь розв\'язок, разом з періодом: $x = -\\dfrac{\\pi}{2k} + \\dfrac{2\\pi n}{k}$.',
  generate(rng) {
    for (;;) {
      const k = rng.int(2, 4);
      const kind = rng.pick([['\\sin', -1, -1, 2], ['\\sin', 1, 1, 2], ['\\cos', -1, 1, 1]] as const);
      const [fn, val, p0, q0] = kind; // корінь t = p0·π/q0 + 2πn
      const f = (x: number) => (fn === '\\sin' ? Math.sin(k * x) : Math.cos(k * x));
      // кандидати p/q·π з малими знаменниками
      const cands: [number, number][] = [];
      for (const q of [2 * k, k, 4 * k, 2]) for (let p = -4; p <= 6; p++) if (p !== 0) cands.push([p, q]);
      const isRoot = ([p, q]: [number, number]) => Math.abs(f((p / q) * Math.PI) - val) < 1e-9;
      const roots = cands.filter(isRoot).filter(([p, q]) => (p / q) * Math.PI !== 0);
      const nonRoots = cands.filter((c) => !isRoot(c));
      if (!roots.length || nonRoots.length < 4) continue;
      const r = rng.pick(roots);
      const correct = M(piFrac(r[0], r[1]));
      const ds = [...new Set(rng.shuffle(nonRoots).map(([p, q]) => M(piFrac(p, q))))].filter((d) => d !== correct).slice(0, 6);
      const base = piFrac(p0, q0);
      return {
        kind: 'single_choice',
        stem: `Укажіть корінь рівняння $${fn} ${k}x = ${val}$.`,
        correct,
        distractors: ds,
        steps: [
          `$${k}x = ${base} + 2\\pi n$ ⇒ $x = ${piFrac(p0, q0 * k)} + ${piFrac(2, k)} n$.`,
          `Перевірка: $${fn}\\left(${k} \\cdot ${piFrac(r[0], r[1])}\\right) = ${fn}\\left(${piFrac(k * r[0], r[1])}\\right) = ${val}$ ✓.`,
        ],
      };
    }
  },
};

// Корені простих рівнянь на [0; 2π] у частках π/6.
const BASIC: { tex: string; roots: number[] }[] = [
  { tex: '\\sin x', roots: [0, 6, 12] },
  { tex: '\\cos x', roots: [3, 9] },
  { tex: '2\\cos x - 1', roots: [2, 10] },
  { tex: '2\\cos x + 1', roots: [4, 8] },
  { tex: '2\\sin x - 1', roots: [1, 5] },
  { tex: '2\\sin x + 1', roots: [7, 11] },
  { tex: '\\cos x - 1', roots: [0, 12] },
  { tex: '\\sin x + 1', roots: [9] },
  { tex: '\\sin x - 1', roots: [3] },
];
const productCount: Prototype = {
  id: 'm14-product-count',
  topic: 'm14',
  title: 'Добуток дорівнює нулю: скільки коренів',
  difficulty: 3,
  rule: 'Добуток дорівнює нулю, коли хоча б один множник дорівнює нулю. Знайдіть корені кожного множника на проміжку (зручно на одиничному колі) і об\'єднайте, не рахуючи спільні двічі.',
  trap: 'Кінці відрізка входять. Спільні корені двох множників рахуємо один раз.',
  generate(rng) {
    for (;;) {
      const [f1, f2] = rng.shuffle(BASIC).slice(0, 2);
      const end = rng.pick([6, 12]);
      const set = new Set([...f1.roots, ...f2.roots].filter((r) => r <= end));
      if (set.size < 2) continue;
      const list = [...set].sort((a, b) => a - b);
      const endTex = end === 6 ? '\\pi' : '2\\pi';
      return {
        kind: 'short_answer',
        stem: `Скільки коренів має рівняння $(${f1.tex})(${f2.tex}) = 0$ на відрізку $[0;\\ ${endTex}]$?`,
        value: set.size,
        steps: [
          `$${f1.tex} = 0$: ${f1.roots.filter((r) => r <= end).map((r) => M(piFrac(r, 6))).join(', ') || 'на відрізку коренів немає'}.`,
          `$${f2.tex} = 0$: ${f2.roots.filter((r) => r <= end).map((r) => M(piFrac(r, 6))).join(', ') || 'на відрізку коренів немає'}.`,
          `Разом без повторів: ${list.map((r) => M(piFrac(r, 6))).join(', ')} — $${set.size}$.`,
        ],
      };
    }
  },
};

// ───────────── Тема 22. Дослідження функції ─────────────

const minXPlus: Prototype = {
  id: 'm22-x-plus-c-over-x',
  topic: 'm22',
  title: 'Найменше значення $x + \\dfrac{c}{x}$',
  difficulty: 2,
  rule: 'Шукаємо критичні точки: $f\'(x) = 0$. Для $f(x) = x + \\dfrac{c}{x}$: $f\'(x) = 1 - \\dfrac{c}{x^2} = 0$ ⇒ $x = \\sqrt{c}$ (при $x > 0$), і там мінімум.',
  trap: 'Відповідь — значення функції $f(x_0)$, а не точка $x_0$.',
  generate(rng) {
    const k = rng.int(2, 9);
    const m = rng.int(1, 3);
    const c = k * k;
    const ask = rng.pick(['value', 'point'] as const);
    const M_ = m === 1 ? 'x' : `${m}x`;
    // f = m·x + m·c / x ⇒ мінімум у x = k, значення 2mk
    return {
      kind: 'short_answer',
      stem: `Знайдіть ${ask === 'value' ? 'найменше значення' : 'точку мінімуму'} функції $f(x) = ${M_} + \\dfrac{${m * c}}{x}$ на проміжку $(0;\\ +\\infty)$.`,
      value: ask === 'value' ? 2 * m * k : k,
      steps: [
        `$f'(x) = ${m} - \\dfrac{${m * c}}{x^2} = 0$ ⇒ $x^2 = ${c}$ ⇒ $x = ${k}$ (бо $x > 0$).`,
        `Ліворуч від $${k}$ похідна від'ємна, праворуч — додатна ⇒ мінімум.`,
        ask === 'value' ? `$f(${k}) = ${m * k} + ${m * k} = ${2 * m * k}$.` : `Точка мінімуму $x = ${k}$.`,
      ],
    };
  },
};

const extremaByFactors: Prototype = {
  id: 'm22-extrema-by-factors',
  topic: 'm22',
  title: 'Скільки точок екстремуму за формулою похідної',
  difficulty: 3,
  rule: 'Точка екстремуму — там, де похідна змінює знак. Множник $(x - a)$ у непарному степені змінює знак, у парному ($(x - a)^2$) — ні.',
  trap: 'Не кожен нуль похідної — точка екстремуму: $(x - a)^2$ дає нуль без зміни знака.',
  generate(rng) {
    for (;;) {
      const pts = rng.shuffle([-4, -3, -2, -1, 0, 1, 2, 3, 5]).slice(0, 3).sort((a, b) => a - b);
      const pw = pts.map(() => rng.pick([1, 2, 3]));
      const odd = pts.filter((_, i) => pw[i] % 2 === 1);
      if (odd.length === 3 || odd.length === 0) continue;
      const factor = (a: number, p: number) => `${a === 0 ? 'x' : `(x ${sgn(-a)})`}${p === 1 ? '' : `^{${p}}`}`;
      const ask = rng.pick(['count', 'sum'] as const);
      const sum = odd.reduce((s, x) => s + x, 0);
      return {
        kind: 'short_answer',
        stem: `Похідна функції $f(x)$ дорівнює $f'(x) = ${pts.map((a, i) => factor(a, pw[i])).join('')}$. ${ask === 'count' ? 'Скільки точок екстремуму має функція $f(x)$?' : 'Знайдіть суму точок екстремуму функції $f(x)$.'}`,
        value: ask === 'count' ? odd.length : sum,
        steps: [
          `Нулі похідної: $${pts.join(',\\ ')}$.`,
          `Знак змінюється лише там, де степінь множника непарний: ${odd.map((x) => M(String(x))).join(', ')}.`,
          ...pts.filter((_, i) => pw[i] % 2 === 0).map((x) => `У $x = ${x}$ множник у парному степені — знак не змінюється, екстремуму немає.`),
          ask === 'count' ? `Точок екстремуму: $${odd.length}$.` : `Сума: $${odd.join(' + ').replace(/\+ -/g, '- ')} = ${sum}$.`,
        ],
      };
    }
  },
};

// ───────────── Тема 26. Кути ─────────────

const raysOnLine: Prototype = {
  id: 'm26-rays-on-line',
  topic: 'm26',
  title: 'Промені з точки на прямій',
  difficulty: 1,
  rule: 'Кути з вершиною на прямій по один бік від неї разом дають розгорнутий кут $180^\\circ$.',
  trap: 'Шуканий кут — це те, що лишається від $180^\\circ$ після обох відомих кутів.',
  generate(rng) {
    const b = rng.int(2, 8) * 5;
    const m = rng.int(4, 18) * 5;
    if (b + m >= 170) return raysOnLine.generate(rng);
    const x = 180 - b - m;
    const O: P = [0, 0];
    const Mp = polar(3, b);
    const Kp = polar(2.6, b + m);
    const figure: Figure = fig(
      seg([-3, 0], [3, 0]),
      seg(O, Mp),
      seg(O, Kp),
      ang(O, [3, 0], Mp, `${b}°`),
      ang(O, Mp, Kp, `${m}°`),
      ang(O, Kp, [-3, 0], '?'),
      label([-3, 0], 'A', [0, -1]),
      label(O, 'O', [0, -1]),
      label([3, 0], 'B', [0, -1]),
      label(Mp, 'M', [1, 1]),
      label(Kp, 'K', [-0.5, 1]),
    );
    return {
      kind: 'short_answer',
      stem: `Із точки $O$, що лежить на прямій $AB$, проведено промені $OM$ і $OK$ по один бік від прямої (див. рисунок). $\\angle BOM = ${b}^\\circ$, $\\angle MOK = ${m}^\\circ$. Знайдіть градусну міру кута $AOK$.`,
      value: x,
      figure,
      steps: [`$\\angle AOB = 180^\\circ$.`, `$\\angle AOK = 180^\\circ - ${b}^\\circ - ${m}^\\circ = ${x}^\\circ$.`],
    };
  },
};

const verticalSum: Prototype = {
  id: 'm26-vertical-sum',
  topic: 'm26',
  title: 'Дві прямі перетинаються',
  difficulty: 2,
  rule: 'Дві прямі утворюють чотири кути: вертикальні рівні, суміжні в сумі дають $180^\\circ$.',
  trap: 'Сума двох кутів, відмінна від $180^\\circ$, означає, що це вертикальні (рівні) кути, а не суміжні.',
  generate(rng) {
    const a = rng.int(5, 17) * 5;
    const kind = rng.pick(['sum', 'diff', 'ratio'] as const);
    const big = 180 - a;
    if (kind === 'sum') {
      const ask = rng.pick(['big', 'small'] as const);
      return {
        kind: 'short_answer',
        stem: `Дві прямі перетинаються. Сума двох з утворених кутів дорівнює $${2 * a}^\\circ$. Знайдіть ${ask === 'big' ? 'більший' : 'менший'} з утворених кутів (у градусах).`,
        value: ask === 'big' ? big : a,
        steps: [`$${2 * a}^\\circ \\ne 180^\\circ$ ⇒ це вертикальні кути, вони рівні: кожен $${a}^\\circ$.`, `Суміжний з ним $180^\\circ - ${a}^\\circ = ${big}^\\circ$.`, `${ask === 'big' ? 'Більший' : 'Менший'}: $${ask === 'big' ? big : a}^\\circ$.`],
      };
    }
    if (kind === 'diff') {
      return {
        kind: 'short_answer',
        stem: `Дві прямі перетинаються. Один з утворених кутів на $${big - a}^\\circ$ більший за інший. Знайдіть більший кут (у градусах).`,
        value: big,
        steps: [`Різні кути — суміжні: $x + (x + ${big - a}) = 180$.`, `$2x = ${2 * a}$ ⇒ $x = ${a}$, більший $${big}^\\circ$.`],
      };
    }
    const g = gcd(a, big);
    if ((a + big) / g > 12) return verticalSum.generate(rng);
    return {
      kind: 'short_answer',
      stem: `Дві прямі перетинаються. Два з утворених кутів відносяться як $${a / g} : ${big / g}$. Знайдіть менший з них (у градусах).`,
      value: a,
      steps: [`Кути різні ⇒ суміжні, сума $180^\\circ$.`, `Частин $${a / g} + ${big / g} = ${(a + big) / g}$, одна частина $180 : ${(a + big) / g} = ${g}$.`, `Менший $${a / g} \\cdot ${g} = ${a}^\\circ$.`],
    };
  },
};

const parallelBisector: Prototype = {
  id: 'm26-parallel-bisector',
  topic: 'm26',
  title: 'Бісектриса між паралельними прямими',
  difficulty: 2,
  rule: 'При паралельних прямих: внутрішні односторонні кути в сумі $180^\\circ$, різносторонні рівні. Бісектриса ділить кут навпіл.',
  trap: 'Спершу знайдіть увесь кут при другій прямій, потім ділить навпіл.',
  generate(rng) {
    const a = rng.int(6, 16) * 2 * 2;
    const half = (180 - a) / 2;
    const h = 2.5;
    const A: P = [0, h];
    const C: P = [h / Math.tan((a * Math.PI) / 180), 0];
    const B: P = [C[0] + h / Math.tan((half * Math.PI) / 180), h];
    const K: P = [B[0] + 1.4, 0];
    const figure = fig(
      seg([-0.8, h], [B[0] + 1.2, h]),
      seg([-0.8, 0], [K[0] + 0.4, 0]),
      seg(A, C),
      seg(C, B),
      ang(A, B, C, `${a}°`),
      ang(B, A, C, '?'),
      ang(C, A, B, undefined, 2),
      ang(C, B, K, undefined, 2),
      label(A, 'A', [-0.4, 1]),
      label(B, 'B', [0.4, 1]),
      label(C, 'C', [0, -1]),
      label(K, 'K', [0, -1]),
    );
    return {
      kind: 'short_answer',
      stem: `Прямі $AB$ і $CK$ паралельні, $CB$ — бісектриса кута $ACK$ (див. рисунок). Знайдіть градусну міру кута $ABC$, якщо $\\angle BAC = ${a}^\\circ$.`,
      value: half,
      figure,
      steps: [
        `$\\angle ACK = 180^\\circ - ${a}^\\circ = ${180 - a}^\\circ$ (внутрішні односторонні).`,
        `$\\angle BCK = ${180 - a}^\\circ : 2 = ${half}^\\circ$.`,
        `$\\angle ABC = \\angle BCK = ${half}^\\circ$ (різносторонні).`,
      ],
    };
  },
};

// ───────────── Тема 31. Координати і вектори на площині ─────────────

const collinear: Prototype = {
  id: 'm31-collinear',
  topic: 'm31',
  title: 'Колінеарні вектори',
  difficulty: 2,
  rule: 'Вектори $\\vec a(x_1;\\ y_1)$ і $\\vec b(x_2;\\ y_2)$ колінеарні, якщо їхні координати пропорційні: $\\dfrac{x_1}{x_2} = \\dfrac{y_1}{y_2}$, тобто $x_1 y_2 = x_2 y_1$.',
  trap: 'Пропорційні відповідні координати: $x$ з $x$, $y$ з $y$.',
  generate(rng) {
    for (;;) {
      const [x2, y2] = [rng.int(-6, 6), rng.int(-6, 6)];
      const t = rng.pick([2, 3, -2, 0.5, -0.5, 1.5]);
      const [x1, y1] = [x2 * t, y2 * t];
      if (!x2 || !y2 || !Number.isInteger(x1) || !Number.isInteger(y1)) continue;
      return {
        kind: 'short_answer',
        stem: `При якому значенні $k$ вектори $\\vec a${pt(x1, 'k')}$ і $\\vec b${pt(x2, y2)}$ колінеарні?`,
        value: y1,
        steps: [`$x_1 y_2 = x_2 y_1$: $${par(x1)} \\cdot ${par(y2)} = ${par(x2)} \\cdot k$.`, `$k = \\dfrac{${x1 * y2}}{${x2}} = ${y1}$.`],
      };
    }
  },
};

const perpendicular: Prototype = {
  id: 'm31-perpendicular',
  topic: 'm31',
  title: 'Перпендикулярні вектори',
  difficulty: 2,
  rule: 'Вектори перпендикулярні, якщо їхній скалярний добуток дорівнює нулю: $x_1 x_2 + y_1 y_2 = 0$.',
  trap: 'Скалярний добуток — сума добутків, а не добуток сум.',
  generate(rng) {
    for (;;) {
      const [x2, y2] = [rng.int(-6, 6), rng.int(-6, 6)];
      const y1 = rng.int(-6, 6);
      if (!x2 || !y2 || !y1 || (y1 * y2) % x2 !== 0) continue;
      const k = -(y1 * y2) / x2;
      if (k === 0) continue;
      return {
        kind: 'short_answer',
        stem: `При якому значенні $k$ вектори $\\vec a${pt('k', y1)}$ і $\\vec b${pt(x2, y2)}$ перпендикулярні?`,
        value: k,
        steps: [`$\\vec a \\cdot \\vec b = ${x2 === 1 ? '' : x2 === -1 ? '-' : x2}k + ${par(y1)} \\cdot ${par(y2)} = 0$.`, `$${cf(x2)}k = ${-y1 * y2}$ ⇒ $k = ${k}$.`],
      };
    }
  },
};

const circleEq: Prototype = {
  id: 'm31-circle',
  topic: 'm31',
  title: 'Рівняння кола',
  difficulty: 1,
  rule: '$(x - a)^2 + (y - b)^2 = R^2$ — коло з центром $(a;\\ b)$ і радіусом $R$. Знаки координат центру протилежні до знаків у дужках.',
  trap: 'У рівнянні стоїть $R^2$, а не $R$; центр $(x + 3)^2$ — це $a = -3$.',
  generate(rng) {
    for (;;) {
      const a = rng.int(-6, 6);
      const b = rng.int(-6, 6);
      const R = rng.int(2, 7);
      if (!a || !b) continue;
      const ask = rng.pick(['center', 'sum'] as const);
      const br = (v: string, c: number) => `(${v} ${sgn(-c)})^2`;
      const eq = `${br('x', a)} + ${br('y', b)} = ${R * R}`;
      if (ask === 'center') {
        const correct = M(pt(a, b));
        return {
          kind: 'single_choice',
          stem: `Укажіть координати центру кола $${eq}$.`,
          correct,
          distractors: [M(pt(-a, -b)), M(pt(b, a)), M(pt(-a, b)), M(pt(a, -b))].filter((d) => d !== correct),
          steps: [`Порівнюємо з $(x - a)^2 + (y - b)^2 = R^2$: $a = ${a}$, $b = ${b}$.`, `Центр $${pt(a, b)}$.`],
        };
      }
      return {
        kind: 'short_answer',
        stem: `Коло задано рівнянням $${eq}$. Знайдіть суму координат його центру і радіуса.`,
        value: a + b + R,
        steps: [`Центр $${pt(a, b)}$, $R^2 = ${R * R}$ ⇒ $R = ${R}$.`, `$${a} ${sgn(b)} + ${R} = ${a + b + R}$.`],
      };
    }
  },
};

// ───────────── Тема 32. Прямі і площини у просторі ─────────────

type V3 = [number, number, number];
const CUBE: Record<string, V3> = {
  A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0],
  A_1: [0, 0, 1], B_1: [1, 0, 1], C_1: [1, 1, 1], D_1: [0, 1, 1],
};
const FACES: { name: string; axis: 0 | 1 | 2; v: number }[] = [
  { name: 'ABCD', axis: 2, v: 0 }, { name: 'A_1B_1C_1D_1', axis: 2, v: 1 },
  { name: 'AA_1B_1B', axis: 1, v: 0 }, { name: 'DD_1C_1C', axis: 1, v: 1 },
  { name: 'AA_1D_1D', axis: 0, v: 0 }, { name: 'BB_1C_1C', axis: 0, v: 1 },
];
const cubeParallel: Prototype = {
  id: 'm32-cube-parallel',
  topic: 'm32',
  title: 'Пряма, паралельна грані куба',
  difficulty: 2,
  rule: 'Пряма паралельна площині, якщо вона паралельна якійсь прямій у цій площині і не лежить у ній. У кубі: будь-яка пряма в протилежній грані паралельна даній грані.',
  trap: 'Пряма, що лежить у самій грані, не вважається паралельною їй; пряма через вершину грані — перетинає її.',
  generate(rng) {
    for (;;) {
      const face = rng.pick(FACES);
      const keys = Object.keys(CUBE);
      const lines: [string, string][] = [];
      for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) lines.push([keys[i], keys[j]]);
      const at = (k: string) => CUBE[k][face.axis];
      const parallel = lines.filter(([p, q]) => at(p) === at(q) && at(p) !== face.v);
      const inFace = lines.filter(([p, q]) => at(p) === face.v && at(q) === face.v);
      const crossing = lines.filter(([p, q]) => at(p) !== at(q));
      const name = ([p, q]: [string, string]) => M(rng.next() < 0.5 ? `${p}${q}` : `${q}${p}`);
      const right_ = rng.pick(parallel);
      const wrong = [rng.pick(inFace), ...rng.shuffle(crossing).slice(0, 5)];
      const figure = boxFig(1, 1, 1, {});
      const k = 3;
      const [X, Y, Z] = [k, k * 1.4, k];
      const V = (i: number, j: number, l: number): P => [i * X + 0.45 * j * Y, l * Z + 0.35 * j * Y];
      const pts = [V(0, 0, 0), V(1, 0, 0), V(1, 1, 0), V(0, 1, 0), V(0, 0, 1), V(1, 0, 1), V(1, 1, 1), V(0, 1, 1)];
      const fg: Figure = { ...figure, items: [...figure.items, ...names(pts, ['A', 'B', 'C', 'D', 'A₁', 'B₁', 'C₁', 'D₁'])] };
      const r = right_;
      return {
        kind: 'single_choice',
        stem: `На рисунку зображено куб $ABCDA_1B_1C_1D_1$. Укажіть пряму, паралельну площині грані $${face.name}$.`,
        figure: fg,
        correct: name(r),
        distractors: wrong.map(name),
        steps: [
          `Грань $${face.name}$ паралельна протилежній грані куба.`,
          `Пряма ${M(r[0] + r[1])} лежить у протилежній грані (або паралельна їй) і не має спільних точок з гранню $${face.name}$ ⇒ паралельна.`,
          `Інші варіанти або лежать у самій грані, або проходять через її точку (перетинають площину).`,
        ],
      };
    }
  },
};

const midpointDistance: Prototype = {
  id: 'm32-midpoint-distance',
  topic: 'm32',
  title: 'Відстань від середини відрізка до площини',
  difficulty: 2,
  rule: 'Перпендикуляри з кінців відрізка і з його середини до площини паралельні й утворюють трапецію: відстань від середини — її середня лінія $\\dfrac{d_1 + d_2}{2}$. Якщо відрізок перетинає площину — $\\dfrac{|d_1 - d_2|}{2}$.',
  trap: 'Якщо кінці відрізка по різні боки площини, відстані віднімаються.',
  generate(rng) {
    const d1 = rng.int(2, 15);
    const d2 = rng.int(2, 15);
    const cross = rng.next() < 0.35 && d1 !== d2;
    const v = cross ? Math.abs(d1 - d2) / 2 : (d1 + d2) / 2;
    return {
      kind: 'short_answer',
      stem: `Кінці відрізка $AB$ віддалені від площини $\\alpha$ на $${d1}$ см і $${d2}$ см. ${cross ? 'Відрізок перетинає площину.' : 'Відрізок не перетинає площину.'} Знайдіть відстань (см) від середини відрізка $AB$ до площини $\\alpha$.`,
      value: v,
      steps: cross
        ? [`Кінці по різні боки площини: у трапеції замість суми береться різниця.`, `$\\dfrac{|${d1} - ${d2}|}{2} = ${String(v).replace('.', '{,}')}$.`]
        : [`Перпендикуляри до площини паралельні ⇒ трапеція, відстань від середини — середня лінія.`, `$\\dfrac{${d1} + ${d2}}{2} = ${String(v).replace('.', '{,}')}$.`],
    };
  },
};

// ───────────── Тема 34. Тіла обертання ─────────────

const squareSection: Prototype = {
  id: 'm34-square-section',
  topic: 'm34',
  title: 'Осьовий переріз циліндра — квадрат',
  difficulty: 2,
  rule: 'Якщо осьовий переріз циліндра — квадрат зі стороною $a$, то висота $h = a$, а діаметр $2r = a$. Бічна поверхня $2\\pi r h$, повна $2\\pi r h + 2\\pi r^2$, об\'єм $\\pi r^2 h$.',
  trap: 'Сторона квадрата — це діаметр, а не радіус.',
  generate(rng) {
    const r = rng.int(1, 6);
    const a = 2 * r;
    const ask = rng.pick(['side', 'full', 'vol'] as const);
    const v = ask === 'side' ? 2 * r * a : ask === 'full' ? 2 * r * a + 2 * r * r : r * r * a;
    const what = { side: 'площу бічної поверхні', full: 'площу повної поверхні', vol: 'об\'єм' }[ask];
    return {
      kind: 'short_answer',
      stem: `Осьовим перерізом циліндра є квадрат зі стороною $${a}$ см. Визначте ${what} циліндра. У відповіді запишіть значення, поділене на $\\pi$.`,
      value: v,
      steps: [
        `Квадрат ⇒ $h = ${a}$, діаметр $${a}$ ⇒ $r = ${r}$.`,
        ask === 'side' ? `$S = 2\\pi r h = 2\\pi \\cdot ${r} \\cdot ${a} = ${v}\\pi$.` : ask === 'full' ? `$S = 2\\pi r h + 2\\pi r^2 = ${2 * r * a}\\pi + ${2 * r * r}\\pi = ${v}\\pi$.` : `$V = \\pi r^2 h = \\pi \\cdot ${r * r} \\cdot ${a} = ${v}\\pi$.`,
        `Відповідь: $${v}$.`,
      ],
    };
  },
};

const equilateralCone: Prototype = {
  id: 'm34-equilateral-cone',
  topic: 'm34',
  title: 'Конус з рівностороннім осьовим перерізом',
  difficulty: 2,
  rule: 'Рівносторонній осьовий переріз: твірна $l$ дорівнює діаметру, тож $r = \\dfrac{l}{2}$. Бічна поверхня $\\pi r l$, повна $\\pi r l + \\pi r^2$.',
  trap: 'Сторона трикутника — це твірна й діаметр, а не радіус.',
  generate(rng) {
    const r = rng.int(1, 7);
    const l = 2 * r;
    const ask = rng.pick(['side', 'full'] as const);
    const v = ask === 'side' ? r * l : r * l + r * r;
    return {
      kind: 'short_answer',
      stem: `Осьовим перерізом конуса є рівносторонній трикутник зі стороною $${l}$ см. Визначте площу ${ask === 'side' ? 'бічної' : 'повної'} поверхні конуса. У відповіді запишіть значення, поділене на $\\pi$.`,
      value: v,
      steps: [
        `Твірна $l = ${l}$, діаметр $${l}$ ⇒ $r = ${r}$.`,
        ask === 'side' ? `$S = \\pi r l = \\pi \\cdot ${r} \\cdot ${l} = ${v}\\pi$.` : `$S = \\pi r l + \\pi r^2 = ${r * l}\\pi + ${r * r}\\pi = ${v}\\pi$.`,
      ],
    };
  },
};

const sphereSection: Prototype = {
  id: 'm34-sphere-section',
  topic: 'm34',
  title: 'Переріз кулі площиною',
  difficulty: 2,
  rule: 'Переріз кулі площиною — круг. Його радіус $r$, радіус кулі $R$ і відстань $d$ від центру до площини пов\'язані теоремою Піфагора: $r^2 = R^2 - d^2$.',
  trap: 'Площа перерізу $\\pi r^2 = \\pi(R^2 - d^2)$ — корінь добувати не потрібно.',
  generate(rng) {
    const trip = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]] as const);
    const [d, r, R] = rng.next() < 0.5 ? [trip[0], trip[1], trip[2]] : [trip[1], trip[0], trip[2]];
    const ask = rng.pick(['r', 'area', 'd'] as const);
    if (ask === 'd') {
      return {
        kind: 'short_answer',
        stem: `Радіус кулі дорівнює $${R}$ см, а радіус її перерізу площиною — $${r}$ см. Знайдіть відстань (см) від центру кулі до площини перерізу.`,
        value: d,
        steps: [`$d^2 = R^2 - r^2 = ${R * R} - ${r * r} = ${d * d}$.`, `$d = ${d}$.`],
      };
    }
    return {
      kind: 'short_answer',
      stem: `Кулю радіуса $${R}$ см перетнули площиною на відстані $${d}$ см від центру. Знайдіть ${ask === 'r' ? 'радіус (см) перерізу' : 'площу перерізу. У відповіді запишіть значення, поділене на $\\pi$'}.`,
      value: ask === 'r' ? r : r * r,
      steps: [`$r^2 = R^2 - d^2 = ${R * R} - ${d * d} = ${r * r}$.`, ask === 'r' ? `$r = ${r}$.` : `$S = \\pi r^2 = ${r * r}\\pi$ ⇒ відповідь $${r * r}$.`],
    };
  },
};

/** Нові типи за темами (додаються до тем в index.ts). */
export const EXTRA_D: Record<string, Prototype[]> = {
  m07: [monomial, toNumber, diffSquares],
  m12: [squareExp, factorOut, fracBaseIneq],
  m13: [logIneqCount, logQuadratic, logSubst],
  m14: [pickRoot, productCount],
  m22: [minXPlus, extremaByFactors],
  m26: [raysOnLine, verticalSum, parallelBisector],
  m31: [collinear, perpendicular, circleEq],
  m32: [cubeParallel, midpointDistance],
  m34: [squareSection, equilateralCone, sphereSection],
};
