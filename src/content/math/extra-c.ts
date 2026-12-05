import type { P } from '../../engine/figure';
import type { Prototype } from '../../engine/types';
import { plot } from './graphs';
import { frac, M, plural } from './tex';

/**
 * Нові типи задач за зразком справжніх НМТ 2022–2025 (УЦОЯО).
 * Беремо лише ідею задачі; числа генеруються заново, умови написані своїми словами.
 */

const signed = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);

// Тема 5. Квартира на поверсі (НМТ-2022).
const flatFloor: Prototype = {
  id: 'm05-flat-floor',
  topic: 'm05',
  title: 'На якому поверсі квартира',
  difficulty: 1,
  rule: 'Від номера квартири відніміть квартири першого поверху. Решту поділіть на кількість квартир на поверсі й округліть угору — це номер поверху, рахуючи від другого.',
  trap: 'Не забудьте, що на першому поверсі квартир інша кількість, і додайте сам перший поверх.',
  generate(rng) {
    const first = rng.int(2, 6);
    const k = rng.int(first + 1, 10);
    const floors = rng.int(9, 16);
    const N = rng.int(first + k + 1, first + k * 6);
    const floor = 1 + Math.ceil((N - first) / k);
    const from = first + (floor - 2) * k + 1;
    return {
      kind: 'short_answer',
      stem: `У під'їзді ${floors}-поверхового будинку на першому поверсі ${first} ${plural(first, 'квартира', 'квартири', 'квартир')}, а на кожному з решти поверхів — по ${k}. Квартири пронумеровано підряд від першого поверху, починаючи з № 1. На якому поверсі квартира № ${N}?`,
      value: floor,
      steps: [
        `1-й поверх: № $1$–$${first}$. Далі на кожному поверсі по $${k}$.`,
        `Після першого поверху квартира № $${N}$ — це $${N} - ${first} = ${N - first}$-та.`,
        `$${N - first} : ${k}$ ⇒ потрібно $${Math.ceil((N - first) / k)}$ ${plural(Math.ceil((N - first) / k), 'поверх', 'поверхи', 'поверхів')} понад перший.`,
        `Поверх $${floor}$: квартири № $${from}$–$${from + k - 1}$ ✓.`,
      ],
    };
  },
};

// Тема 5. Купити найбільше: поштучно чи набором (НМТ-2023).
const bundle: Prototype = {
  id: 'm05-bundle',
  topic: 'm05',
  title: 'Поштучно чи набором',
  difficulty: 2,
  rule: 'Порівняйте ціну однієї речі в наборі й поштучно. Беріть якнайбільше вигідніших наборів, а на решту грошей — поштучно.',
  trap: 'Не діліть усю суму лише на ціну набору: на залишок часто можна купити ще одну річ поштучно.',
  generate(rng) {
    for (;;) {
      const p = rng.int(5, 15);
      const b = rng.int(p + 1, 2 * p - 1);
      const B = rng.int(4 * b, 9 * b);
      const n = Math.floor(B / b);
      const r = B - n * b;
      if (r < p) continue; // на залишок купується ще щось поштучно — у цьому й суть задачі
      let best = 0;
      for (let i = 0; i * b <= B; i++) best = Math.max(best, 2 * i + Math.floor((B - i * b) / p));
      const singles = Math.floor(r / p);
      if (best !== 2 * n + singles) continue;
      const item = rng.pick([['ручка', 'ручки', 'ручок'], ['зошит', 'зошити', 'зошитів'], ['олівець', 'олівці', 'олівців']] as const);
      return {
        kind: 'short_answer',
        stem: `У магазині ${item[0]} коштує ${p} грн, а набір із двох — ${b} грн. Яку найбільшу кількість таких ${item[2]} можна купити не більше ніж за ${B} грн?`,
        value: best,
        steps: [
          `У наборі ціна за штуку $${b} : 2 = ${(b / 2).toString().replace('.', '{,}')}$ грн — дешевше, ніж $${p}$ грн ⇒ беремо якнайбільше наборів.`,
          `$${B} : ${b} = ${n}$ (остача $${r}$) ⇒ $${n}$ наборів, тобто $${2 * n}$ шт.`,
          `На $${r}$ грн ще $${singles}$ шт. поштучно ⇒ разом $${2 * n} + ${singles} = ${best}$.`,
        ],
      };
    }
  },
};

// Тема 16. Корені по різні боки від числа (НМТ-2023).
const rootsAround: Prototype = {
  id: 'm16-roots-around',
  topic: 'm16',
  title: 'Число між коренями',
  difficulty: 3,
  rule: 'Якщо ліва частина — повний квадрат з параметром, корені знаходяться явно: $(x - m)^2 = r^2$ ⇒ $x = m \\pm r$. Тоді умова $x_1 < p < x_2$ — це звичайна подвійна нерівність.',
  trap: 'Нерівності строгі: кінці проміжку для параметра не входять.',
  generate(rng) {
    for (;;) {
      const c = rng.int(1, 3);
      const r = rng.int(2, 7);
      const p = rng.int(-3, 5);
      // c·a − r < p < c·a + r ⇔ (p − r)/c < a < (p + r)/c
      const lo = (p - r) / c;
      const hi = (p + r) / c;
      const ints: number[] = [];
      for (let a = Math.floor(lo) + 1; a < hi; a++) if (a > lo) ints.push(a);
      if (ints.length < 2) continue;
      const lin = c === 1 ? '2a' : `${2 * c}a`;
      const sq = c === 1 ? 'a^2' : `${c * c}a^2`;
      const m = c === 1 ? 'a' : `${c}a`;
      return {
        kind: 'short_answer',
        stem: `Визначте кількість цілих значень $a$, за яких корені $x_1$ і $x_2$ рівняння $x^2 - ${lin}x + ${sq} - ${r * r} = 0$ задовольняють умову $x_1 < ${p} < x_2$.`,
        value: ints.length,
        steps: [
          `$x^2 - ${lin}x + ${sq} = (x - ${m})^2$ ⇒ $(x - ${m})^2 = ${r * r}$ ⇒ $x = ${m} \\pm ${r}$.`,
          `$${m} - ${r} < ${p} < ${m} + ${r}$ ⇒ $${frac(p - r, c)} < a < ${frac(p + r, c)}$.`,
          `Цілі: $${ints.join(',\\ ')}$ — їх $${ints.length}$.`,
        ],
      };
    }
  },
};

// Тема 16. Один корінь більший за інший на d (НМТ-2023).
const rootsDiffer: Prototype = {
  id: 'm16-roots-differ',
  topic: 'm16',
  title: 'Корені відрізняються на d',
  difficulty: 3,
  rule: 'Позначте корені $t$ і $t + d$. За теоремою Вієта їх добуток дорівнює вільному члену — звідси $t$. Потім сума коренів дає параметр.',
  trap: 'Квадратне рівняння для $t$ має два розв\'язки — перевірте обидва і візьміть той параметр, що відповідає умові (наприклад, додатний).',
  generate(rng) {
    for (;;) {
      const t = rng.int(1, 6);
      const d = rng.int(2, 8);
      const P = t * (t + d);
      const S = 2 * t + d;
      const s = rng.pick([1, 2, 3, 4, 5, 6].filter((v) => v % 2 === d % 2 && v < S));
      if (s === undefined) continue;
      const m = (S + s) / 2;
      const mNeg = (s - S) / 2;
      return {
        kind: 'short_answer',
        stem: `Визначте додатне значення $m$, за якого один із коренів рівняння $x^2 - (2m - ${s})x + ${P} = 0$ на $${d}$ більший за інший.`,
        value: m,
        steps: [
          `Корені $t$ і $t + ${d}$. За Вієтою добуток $t(t + ${d}) = ${P}$ ⇒ $t^2 + ${d}t - ${P} = 0$ ⇒ $t = ${t}$ або $t = ${-(t + d)}$.`,
          `Корені $${t}$ і $${t + d}$: сума $${S} = 2m - ${s}$ ⇒ $m = ${m}$.`,
          `Корені $${-(t + d)}$ і $${-t}$: сума $${-S} = 2m - ${s}$ ⇒ $m = ${mNeg}$ — не додатне.`,
        ],
      };
    }
  },
};

// Тема 16. Логарифмічне рівняння з параметром не має коренів (НМТ-2024).
const logNoRoots: Prototype = {
  id: 'm16-log-no-roots',
  topic: 'm16',
  title: 'Логарифмічне рівняння без коренів',
  difficulty: 3,
  rule: '$\\lg f(x) = \\lg g(x)$ ⇔ $f(x) = g(x)$ і $g(x) > 0$. Розв\'яжіть лінійне рівняння й з\'ясуйте, коли його корінь не задовольняє умову $g(x) > 0$ або коренів немає зовсім.',
  trap: 'Окремо розгляньте значення параметра, за якого коефіцієнт при $x$ дорівнює нулю.',
  generate(rng) {
    const p = rng.int(1, 3);
    const v = rng.int(1, 4);
    const w = rng.int(2, 5);
    const q = p * v;
    const u = v + w;
    const ax = p === 1 ? 'ax' : `${p}ax`;
    const ints: number[] = [];
    for (let a = v; a <= u; a++) ints.push(a);
    const sum = ints.reduce((x, y) => x + y, 0);
    return {
      kind: 'short_answer',
      stem: `Визначте суму всіх цілих значень $a$, за кожного з яких рівняння $\\lg(${ax} + ${u} - a) = \\lg(${q}x)$ не має коренів.`,
      value: sum,
      steps: [
        `Рівняння рівносильне системі: $${ax} + ${u} - a = ${q}x$ і $${q}x > 0$ (тоді й ліва частина додатна).`,
        `$(${p === 1 ? 'a' : `${p}a`} - ${q})x = a - ${u}$. При $a = ${v}$: $0 = ${v - u}$ — коренів немає.`,
        `При $a \\ne ${v}$: $x = \\dfrac{a - ${u}}{${p === 1 ? '' : p}(a - ${v})}$. Коренів немає, коли $x \\le 0$: $${v} < a \\le ${u}$.`,
        `Разом $a \\in [${v};\\ ${u}]$, цілі $${ints.join(',\\ ')}$, сума $${sum}$.`,
      ],
    };
  },
};

// Тема 18. Члени прогресії на проміжку (НМТ-2023).
const apInInterval: Prototype = {
  id: 'm18-in-interval',
  topic: 'm18',
  title: 'Члени прогресії на проміжку',
  difficulty: 2,
  rule: 'Усі члени арифметичної прогресії, що містить число $a$, мають вигляд $a + dk$ (ціле $k$): вони відрізняються від $a$ на кратне $d$.',
  trap: 'Кінці проміжку в круглих дужках не входять — перевірте, чи не потрапив туди член прогресії.',
  generate(rng) {
    for (;;) {
      const d = rng.int(3, 9);
      const a = rng.int(10, 40);
      const L = a + d * rng.int(3, 8) + rng.int(-2, 2);
      const R = L + d * rng.int(2, 3) + rng.int(0, d - 1);
      const terms: number[] = [];
      for (let x = a; x < R; x += d) if (x > L) terms.push(x);
      if (terms.length < 2) continue;
      const sum = terms.reduce((s, x) => s + x, 0);
      return {
        kind: 'short_answer',
        stem: `Число $${a}$ є членом арифметичної прогресії з різницею $d = ${d}$. Визначте всі члени цієї прогресії, що належать проміжку $(${L};\\ ${R})$. У відповіді запишіть їх **суму**.`,
        value: sum,
        steps: [
          `Члени прогресії: $${a}$, $${a + d}$, $${a + 2 * d}$, … — тобто $${a} + ${d}k$.`,
          `У проміжку $(${L};\\ ${R})$: $${terms.join(',\\ ')}$.`,
          `Сума: $${terms.join(' + ')} = ${sum}$.`,
        ],
      };
    }
  },
};

// Тема 19. Різниця температур за точковою діаграмою (НМТ-2022).
const DAYS = ['понеділок', 'вівторок', 'середа', 'четвер', 'п\'ятниця'];
const tempSpread: Prototype = {
  id: 'm19-temp-spread',
  topic: 'm19',
  title: 'Найбільша різниця за діаграмою',
  difficulty: 1,
  rule: 'Різниця двох значень — це відстань між точками по вертикалі. Для від\'ємних чисел: $a - (-b) = a + b$.',
  trap: 'Мінус на мінус: різниця між $2$ і $-3$ дорівнює $5$, а не $-1$.',
  generate(rng) {
    for (;;) {
      const pairs = DAYS.map(() => {
        const lo = rng.int(-7, 2);
        return [lo + rng.int(1, 8), lo] as [number, number];
      });
      if (pairs.some(([hi]) => hi > 7)) continue;
      const diffs = pairs.map(([hi, lo]) => hi - lo);
      const most = rng.next() < 0.7;
      const target = most ? Math.max(...diffs) : Math.min(...diffs);
      if (diffs.filter((x) => x === target).length !== 1) continue;
      const i = diffs.indexOf(target);
      const name = (s: string) => s[0].toUpperCase() + s.slice(1);
      return {
        kind: 'single_choice',
        stem: `На рисунку точками позначено найвищу і найнижчу температури повітря (°C) з понеділка до п'ятниці. У який день різниця між найвищою та найнижчою температурами була **${most ? 'найбільшою' : 'найменшою'}**?`,
        figure: plot({
          x: [0, 6], y: [-7, 7],
          marks: pairs.flatMap(([hi, lo], k) => [{ at: [k + 1, hi] as P }, { at: [k + 1, lo] as P }]),
          yticks: [-6, -4, -2, 2, 4, 6],
          texts: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'].map((s, k) => ({ at: [k + 1, -7] as P, s, push: [0, -1] as P, small: true })),
        }),
        correct: name(DAYS[i]),
        distractors: DAYS.filter((_, k) => k !== i).map(name),
        steps: [
          pairs.map(([hi, lo], k) => `${['Пн', 'Вт', 'Ср', 'Чт', 'Пт'][k]}: $${hi} - ${lo < 0 ? `(${lo})` : lo} = ${diffs[k]}$`).join('; ') + '.',
          `${most ? 'Найбільша' : 'Найменша'} різниця $${target}$ — ${DAYS[i]}.`,
        ],
      };
    }
  },
};

// Тема 20. Через яку точку проходить графік (НМТ-2024).
const FUNCS: { tex: string; f: (x: number) => number }[] = [
  { tex: 'y = \\log_2 x', f: (x) => (x > 0 ? Math.log2(x) : NaN) },
  { tex: 'y = \\sqrt{x}', f: (x) => (x >= 0 ? Math.sqrt(x) : NaN) },
  { tex: 'y = x^2', f: (x) => x * x },
  { tex: 'y = -x^2', f: (x) => -x * x },
  { tex: 'y = \\dfrac{1}{x}', f: (x) => (x !== 0 ? 1 / x : NaN) },
  { tex: 'y = 2^x', f: (x) => 2 ** x },
  { tex: 'y = x^3', f: (x) => x ** 3 },
  { tex: 'y = |x|', f: (x) => Math.abs(x) },
];
const throughPoint: Prototype = {
  id: 'm20-through-point',
  topic: 'm20',
  title: 'Графік проходить через точку',
  difficulty: 1,
  rule: 'Графік проходить через точку $(x_0;\\ y_0)$, якщо $f(x_0) = y_0$. Підставте $x_0$ у кожну формулу. Пам\'ятайте про область визначення: $\\sqrt{x}$ і $\\log x$ не існують для від\'ємних $x$.',
  trap: 'Не плутайте координати: спершу $x$ (по горизонталі), потім $y$.',
  generate(rng) {
    for (;;) {
      const x0 = rng.pick([-3, -2, -1, 1, 2, 3]);
      const y0 = rng.int(-3, 3);
      const k = rng.pick([1, -1]);
      const b = y0 - k * x0;
      if (b === 0) continue;
      const correct = `$y = ${k === 1 ? '' : '-'}x ${signed(b)}$`;
      const wrong = FUNCS.filter((g) => !(Math.abs(g.f(x0) - y0) < 1e-9));
      if (wrong.length < 4) continue;
      const picks = rng.shuffle(wrong).slice(0, 4);
      return {
        kind: 'single_choice',
        stem: 'Графік однієї з наведених функцій проходить через точку, зображену на рисунку. Укажіть цю функцію.',
        figure: plot({ x: [Math.min(x0, 0) - 1, Math.max(x0, 0) + 1], y: [Math.min(y0, 0) - 1, Math.max(y0, 0) + 1], marks: [{ at: [x0, y0] }] }),
        correct,
        distractors: picks.map((g) => M(g.tex)),
        steps: [
          `З рисунка точка $(${x0};\\ ${y0})$.`,
          `$${k === 1 ? '' : '-'}${x0 < 0 ? `(${x0})` : x0} ${signed(b)} = ${y0}$ ✓.`,
          ...picks.map((g) => {
            const v = g.f(x0);
            return Number.isNaN(v) ? `${M(g.tex)}: при $x = ${x0}$ не визначена.` : `${M(g.tex)}: $y(${x0}) ${Number.isInteger(v * 8) ? `= ${frac(v * 8, 8)}` : `\\approx ${v.toFixed(2).replace('.', '{,}')}`} \\ne ${y0}$.`;
          }),
        ],
      };
    }
  },
};

// Тема 25. Місце в салоні (НМТ-2024).
const seats: Prototype = {
  id: 'm25-seats',
  topic: 'm25',
  title: 'Яке місце дістанеться',
  difficulty: 1,
  rule: '$P = \\dfrac{m}{n}$: $n$ — усі місця, $m$ — потрібні. Часто зручно рахувати в одному ряду: кількість рядів скорочується.',
  trap: 'Біля проходу (і біля вікна) в ряду два місця — по одному з кожного боку.',
  generate(rng) {
    const r = rng.int(12, 32);
    const s = rng.pick([2, 3]);
    const ask = rng.pick(s === 3 ? (['aisle', 'window', 'middle', 'notAisle'] as const) : (['aisle', 'window', 'notAisle'] as const));
    const m = ask === 'notAisle' ? 2 * s - 2 : 2;
    const what = { aisle: 'місце біля проходу', window: 'місце біля вікна', middle: 'середнє місце (не біля вікна і не біля проходу)', notAisle: 'місце не біля проходу' }[ask];
    const correct = M(frac(m, 2 * s));
    const distractors = [frac(1, 2 * s), frac(1, r * 2 * s), frac(1, 2), frac(2 * s - m, 2 * s), frac(1, s + 1), frac(m, r)].map(M).filter((d) => d !== correct);
    return {
      kind: 'single_choice',
      stem: `У салоні літака ${r} рядів, у кожному по ${s} крісла обабіч проходу (біля вікна — крайні). Система навмання вибирає пасажиру місце. Яка ймовірність того, що йому дістанеться ${what}?`,
      correct,
      distractors,
      steps: [
        `У ряду $${2 * s}$ місць, з них потрібних $${m}$.`,
        `$P = \\dfrac{${m} \\cdot ${r}}{${2 * s} \\cdot ${r}} = ${frac(m, 2 * s)}$ — кількість рядів скорочується.`,
      ],
    };
  },
};

/** Нові типи за темами (додаються до тем в index.ts). */
export const EXTRA_C: Record<string, Prototype[]> = {
  m05: [flatFloor, bundle],
  m16: [rootsAround, rootsDiffer, logNoRoots],
  m18: [apInInterval],
  m19: [tempSpread],
  m20: [throughPoint],
  m25: [seats],
};
