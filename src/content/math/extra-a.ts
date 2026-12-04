import type { P } from '../../engine/figure';
import { num, tnum } from '../../engine/format';
import type { Prototype } from '../../engine/types';
import { plot } from './graphs';
import { combinations, factorial, frac, M, plural } from './tex';

/**
 * Нові типи задач за зразком демоваріантів НМТ-2024 і НМТ-2026 (УЦОЯО).
 * Числа генеруються заново, умови написані своїми словами.
 */

const sgn = (x: number) => (x < 0 ? `- ${-x}` : `+ ${x}`);
const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);

// Тема 4. Відношення: сума частин ділиться на a + b.
const ratioTotal: Prototype = {
  id: 'm04-ratio-total',
  topic: 'm04',
  title: 'Відношення: якою може бути сума',
  difficulty: 2,
  rule: 'Якщо дві величини відносяться як $a : b$, то разом вони складаються з $a + b$ рівних частин, тож їхня сума ділиться на $a + b$.',
  trap: 'Сума має ділитися саме на $a + b$, а не на $a$ чи $b$ окремо.',
  generate(rng) {
    for (;;) {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      if (a === b || gcd2(a, b) !== 1) continue;
      const s = a + b;
      const k = rng.int(Math.ceil(40 / s), Math.floor(200 / s));
      const correct = s * k;
      const [x, y] = rng.pick([['столів', 'стільців'], ['хлопців', 'дівчат'], ['яблук', 'груш'], ['легкових автомобілів', 'вантажівок']] as const);
      const where = { столів: ', виготовлених підприємством за рік,', хлопців: ' у школі', яблук: ' у ящику', 'легкових автомобілів': ' на стоянці' }[x];
      // Хибні: поруч із правильним, а також кратні a чи b, але не a + b.
      const wrong = new Set<number>();
      for (const d of [-3, -2, -1, 1, 2, 3, 4, 5]) if ((correct + d) % s !== 0) wrong.add(correct + d);
      for (const m of [a, b]) {
        const near = Math.round(correct / m) * m;
        for (const v of [near, near + m, near - m]) if (v > 0 && v % s !== 0) wrong.add(v);
      }
      const opts = rng.shuffle([...wrong]).slice(0, 6);
      return {
        kind: 'single_choice',
        stem: `Кількість ${x}${where} відноситься до кількості ${y} як ${M(`${a} : ${b}`)}. Якою може бути загальна кількість ${x} і ${y}?`,
        correct: num(correct),
        distractors: opts.map((v) => num(v)),
        steps: [
          `Нехай ${x} $${a}x$, ${y} $${b}x$. Разом $${a}x + ${b}x = ${s}x$ — число ділиться на $${s}$.`,
          `Серед варіантів на $${s}$ ділиться лише $${correct}$: $${correct} : ${s} = ${k}$.`,
        ],
      };
    }
  },
};

function gcd2(a: number, b: number): number {
  return b ? gcd2(b, a % b) : a;
}

// Тема 4. Зняли відсоток і ще суму — залишилася частина.
const cardBalance: Prototype = {
  id: 'm04-card',
  topic: 'm04',
  title: 'Відсотки і сума разом',
  difficulty: 3,
  rule: 'Позначте початкову суму $x$ і запишіть рівняння: що зняли (у відсотках і гривнях) плюс що залишилось дорівнює $x$.',
  trap: 'Відсотки рахуються від початкової суми, а не від залишку.',
  generate(rng) {
    for (;;) {
      const p = rng.pick([10, 20, 25, 30, 40]);
      const q = rng.pick([20, 25, 40, 50]);
      if (p + q >= 90) continue;
      const m = rng.int(10, 100);
      const S = 100 * m;
      const R = m * (100 - p - q);
      const left = (S * q) / 100;
      const askLeft = rng.next() < 0.5;
      const qText = q === 50 ? 'залишилася половина від початкової суми' : q === 25 ? 'залишилася чверть від початкової суми' : `залишилося ${q} % початкової суми`;
      return {
        kind: 'short_answer',
        stem: `Першого разу з банківської картки зняли ${p} % усіх грошей, а другого — ${num(R)} грн. Після цього на картці ${qText}. Скільки гривень ${askLeft ? 'залишилося на картці' : 'було на картці спочатку'}?`,
        value: askLeft ? left : S,
        unit: 'грн',
        steps: [
          `Нехай спочатку було $x$ грн. Зняли $${tnum(p / 100)}x$ і $${tnum(R)}$, залишилось $${tnum(q / 100)}x$.`,
          `$${tnum(p / 100)}x + ${tnum(R)} + ${tnum(q / 100)}x = x$, тож $${tnum((100 - p - q) / 100)}x = ${tnum(R)}$ і $x = ${tnum(S)}$.`,
          askLeft ? `Залишилося $${tnum(q / 100)} \\cdot ${tnum(S)} = ${tnum(left)}$ грн.` : `Спочатку було $${tnum(S)}$ грн.`,
        ],
      };
    }
  },
};

// Тема 15. Система: лінійне рівняння і показникове.
const expSystem: Prototype = {
  id: 'm15-exp-system',
  topic: 'm15',
  title: 'Система з показниковим рівнянням',
  difficulty: 2,
  rule: 'Спершу розв\'яжіть рівняння, де одна змінна: $a^{f(x)} = a^k \\Rightarrow f(x) = k$. Потім підставте в інше рівняння.',
  trap: 'Не забудьте про зсув у показнику: з $4^{x - 1} = 16$ маємо $x - 1 = 2$, тобто $x = 3$, а не $x = 2$.',
  generate(rng) {
    const b = rng.pick([2, 3, 4, 5] as const);
    const k = rng.int(1, b === 2 ? 5 : 3);
    const c = rng.int(-3, 3);
    const x = k + c;
    const sum = rng.next() < 0.5;
    const s = rng.int(-6, 9);
    const y = sum ? s - x : x - s;
    const lin = sum ? `x + y = ${s}` : `x - y = ${s}`;
    const pow = c === 0 ? `${b}^{x}` : `${b}^{x ${c > 0 ? '-' : '+'} ${Math.abs(c)}}`;
    const askProd = rng.next() < 0.5;
    const v = askProd ? x * y : x + y;
    return {
      kind: 'short_answer',
      stem: `Розв'яжіть систему рівнянь ${M(`\\begin{cases} ${lin}, \\\\ ${pow} = ${b ** k}. \\end{cases}`)} Якщо ${M('(x_0;\\ y_0)')} — розв'язок системи, то знайдіть ${M(askProd ? 'x_0 \\cdot y_0' : 'x_0 + y_0')}.`,
      value: v,
      steps: [
        `$${b ** k} = ${b}^{${k}}$, тож $${c === 0 ? 'x' : `x ${c > 0 ? '-' : '+'} ${Math.abs(c)}`} = ${k}$, $x = ${x}$.`,
        `З першого рівняння: $y = ${sum ? `${s} - ${par(x)}` : `${par(x)} - ${par(s)}`} = ${y}$.`,
        askProd ? `$x_0 \\cdot y_0 = ${par(x)} \\cdot ${par(y)} = ${v}$.` : `$x_0 + y_0 = ${x} ${sgn(y)} = ${v}$.`,
      ],
    };
  },
};

// Тема 16. Параметр і обмеженість синуса (косинуса).
const paramTrig: Prototype = {
  id: 'm16-param-trig',
  topic: 'm16',
  title: 'Параметр: коли sin x = q(a) має корені',
  difficulty: 3,
  rule: 'Рівняння $\\sin(\\ldots) = t$ або $\\cos(\\ldots) = t$ має корені тоді й лише тоді, коли $-1 \\le t \\le 1$.',
  trap: 'Не забувайте про обидві межі: і $t \\le 1$, і $t \\ge -1$.',
  generate(rng) {
    // q(a) = k(a − m)² − 1 ≥ −1 завжди; q(a) ≤ 1 ⇔ |a − m| ≤ w.
    const [k, w] = rng.pick([[2, 1], [8, 0.5], [32, 0.25]] as const);
    const m = rng.int(-4, 4);
    const q = `${k}a^2 ${m === 0 ? '' : `${-2 * k * m > 0 ? '+' : '-'} ${Math.abs(2 * k * m)}a `}${sgn(k * m * m - 1)}`;
    const fn = rng.pick(['\\sin x', '\\cos x', '\\sin\\left(x - \\dfrac{\\pi}{3}\\right)', '\\cos 2x'] as const);
    const smallest = rng.next() < 0.5;
    const v = smallest ? m - w : m + w;
    return {
      kind: 'short_answer',
      stem: `Визначте ${smallest ? 'найменше' : 'найбільше'} значення ${M('a')}, за якого має корені рівняння ${M(`${fn} = ${q}`)}.`,
      value: v,
      steps: [
        `Корені є, коли $-1 \\le ${q} \\le 1$.`,
        `Виділимо квадрат: $${q} = ${k}(a ${sgn(-m)})^2 - 1$${m === 0 ? '' : ''}. Це завжди $\\ge -1$.`,
        `Друга умова: $${k}(a ${sgn(-m)})^2 - 1 \\le 1$, тобто $(a ${sgn(-m)})^2 \\le ${frac(2, k)}$, $|a ${sgn(-m)}| \\le ${tnum(w)}$.`,
        `Отже, $${tnum(m - w)} \\le a \\le ${tnum(m + w)}$; ${smallest ? 'найменше' : 'найбільше'} значення: $${tnum(v)}$.`,
      ].map((s) => s.replace(/a \+ 0/g, 'a').replace(/\(a\)/g, 'a')),
    };
  },
};

// Тема 18. Стос колод: арифметична прогресія.
const stack: Prototype = {
  id: 'm18-stack',
  topic: 'm18',
  title: 'Сума ряду: колоди, місця в залі',
  difficulty: 2,
  rule: 'Сума арифметичної прогресії: $S_n = \\dfrac{a_1 + a_n}{2} \\cdot n$.',
  trap: 'Кількість рядів — це $a_1 - a_n + 1$ (якщо щоразу на 1 менше), а не $a_1 - a_n$.',
  generate(rng) {
    if (rng.next() < 0.5) {
      const bottom = rng.int(8, 25);
      const top = rng.int(1, 5);
      const n = bottom - top + 1;
      const S = ((bottom + top) * n) / 2;
      return {
        kind: 'short_answer',
        stem: `Колоди складено в стос: у нижньому ряду ${bottom} ${plural(bottom, 'колода', 'колоди', 'колод')}, у кожному наступному — на одну менше, а у верхньому — ${top}. Скільки всього колод у стосі?`,
        value: S,
        steps: [`Кількість рядів: $${bottom} - ${top} + 1 = ${n}$.`, `$S = \\dfrac{${bottom} + ${top}}{2} \\cdot ${n} = ${S}$.`],
      };
    }
    const a1 = rng.int(10, 30);
    const d = rng.int(1, 4);
    const n = rng.int(8, 25);
    const an = a1 + d * (n - 1);
    const S = ((a1 + an) * n) / 2;
    const askLast = rng.next() < 0.4;
    return {
      kind: 'short_answer',
      stem: `У першому ряду залу ${a1} ${plural(a1, 'місце', 'місця', 'місць')}, а в кожному наступному — на ${d} більше, ніж у попередньому. Усього в залі ${n} ${plural(n, 'ряд', 'ряди', 'рядів')}. ${askLast ? 'Скільки місць в останньому ряду?' : 'Скільки всього місць у залі?'}`,
      value: askLast ? an : S,
      steps: askLast
        ? [`$a_{${n}} = a_1 + ${n - 1}d = ${a1} + ${n - 1} \\cdot ${d} = ${an}$.`]
        : [`Останній ряд: $a_{${n}} = ${a1} + ${n - 1} \\cdot ${d} = ${an}$.`, `$S = \\dfrac{${a1} + ${an}}{2} \\cdot ${n} = ${S}$.`],
    };
  },
};

// Тема 19. Кусково задана функція.
const piecewise: Prototype = {
  id: 'm19-piecewise',
  topic: 'm19',
  title: 'Функція, задана кількома формулами',
  difficulty: 2,
  rule: 'Спершу визначте, на якому проміжку лежить $x$, і лише тоді підставляйте в потрібну формулу.',
  trap: 'Межова точка належить тій частині, де стоїть знак $\\ge$ чи $\\le$.',
  generate(rng) {
    const x0 = rng.int(-3, 2);
    const c = rng.int(-9, 40);
    const a = rng.pick([1, 2, 3, -1] as const);
    const b = rng.int(-4, 4);
    const g = (x: number) => a * x * x + b * x;
    const gt = `${a === 1 ? '' : a === -1 ? '-' : a}x^2${b === 0 ? '' : ` ${b > 0 ? '+' : '-'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x`}`;
    const p = x0 - rng.int(1, 3);
    const q = x0 + rng.int(0, 3);
    const minus = rng.next() < 0.6;
    const v = minus ? c - g(q) : c + g(q);
    return {
      kind: 'short_answer',
      stem: `Задано функцію ${M(`f(x) = \\begin{cases} ${c}, & x < ${x0}, \\\\ ${gt}, & x \\ge ${x0}. \\end{cases}`)} Обчисліть ${M(`f(${p}) ${minus ? '-' : '+'} f(${q})`)}.`,
      value: v,
      steps: [
        `$${p} < ${x0}$, тому $f(${p}) = ${c}$.`,
        `$${q} \\ge ${x0}$, тому $f(${q}) = ${a === 1 ? '' : a === -1 ? '-' : `${a} \\cdot `}${par(q)}^2 ${b === 0 ? '' : `${b > 0 ? '+' : '-'} ${Math.abs(b)} \\cdot ${par(q)}`} = ${g(q)}$.`,
        `$${c} ${minus ? '-' : '+'} ${par(g(q))} = ${v}$.`,
      ],
    };
  },
};

// Тема 23. Яка формула дає площу фігури.
const areaFormula: Prototype = {
  id: 'm23-area-formula',
  topic: 'm23',
  title: 'Формула площі через інтеграл',
  difficulty: 2,
  rule: 'Площа між графіками: $S = \\displaystyle\\int_a^b \\big(f_{\\text{верхня}}(x) - f_{\\text{нижня}}(x)\\big)\\,dx$, де $a$ і $b$ — абсциси меж фігури.',
  trap: 'Від верхньої функції віднімаємо нижню, а межі інтегрування — це значення $x$, не $y$.',
  generate(rng) {
    // Графік зростає від x = 0; пряма y = c перетинає його в точці x = X.
    const fams = [
      { ft: 'x^2', label: 'x²', f: (x: number) => x * x, ms: [1, 2, 3], from: -1, X: (m: number) => m, c: (m: number) => m * m },
      { ft: 'x^3', label: 'x³', f: (x: number) => x ** 3, ms: [1, 2], from: -1, X: (m: number) => m, c: (m: number) => m ** 3 },
      { ft: '2^x', label: '2ˣ', f: (x: number) => 2 ** x, ms: [1, 2, 3], from: -1, X: (m: number) => m, c: (m: number) => 2 ** m },
      { ft: '3^x', label: '3ˣ', f: (x: number) => 3 ** x, ms: [1, 2], from: -1, X: (m: number) => m, c: (m: number) => 3 ** m },
      { ft: '\\sqrt{x}', label: '√x', f: (x: number) => Math.sqrt(x), ms: [1, 2, 3], from: 0, X: (m: number) => m * m, c: (m: number) => m },
    ];
    const fam = rng.pick(fams);
    const m = rng.pick(fam.ms);
    const [X, c, ft, f] = [fam.X(m), fam.c(m), fam.ft, fam.f];
    const I = (lo: string | number, hi: string | number, body: string) => M(`S = \\displaystyle\\int_{${lo}}^{${hi}} ${body}\\,dx`);
    const correct = I(0, X, `(${c} - ${ft})`);
    const distractors = [I(0, X, `(${ft} - ${c})`), I(0, c, `(${c} - ${ft})`), I(0, X, ft), I(0, c, ft), I(-1, X, `(${c} - ${ft})`), I(1, X + 1, `(${c} - ${ft})`), I(0, X, `(${c} + ${ft})`)];
    const pts: P[] = [[0, c], ...Array.from({ length: 31 }, (_, i) => [(X * i) / 30, f((X * i) / 30)] as P)];
    return {
      kind: 'single_choice',
      stem: `Укажіть формулу для обчислення площі ${M('S')} фігури, обмеженої графіком функції ${M(`y = ${ft}`)}, прямою ${M(`y = ${c}`)} і прямою ${M('x = 0')} (див. рисунок).`,
      figure: plot({
        x: [-1, X + 1],
        y: [-1, c + 1],
        areas: [pts],
        curves: [{ f, from: fam.from, to: X + 1 }],
        hlines: [c],
        yticks: c === 1 ? [] : [c],
        texts: [{ at: [X * 0.6, f(X * 0.6)], s: `y = ${fam.label}`, push: [1, -1], small: true }],
      }),
      correct,
      distractors,
      steps: [
        `Фігура лежить між $x = 0$ і точкою перетину: $${ft} = ${c}$, $x = ${X}$.`,
        `Зверху пряма $y = ${c}$, знизу графік $y = ${ft}$.`,
        `Отже, $S = \\displaystyle\\int_0^{${X}} (${c} - ${ft})\\,dx$.`,
      ],
    };
  },
};

// Тема 24. Добуток комбінацій (букет).
const bouquet: Prototype = {
  id: 'm24-bouquet',
  topic: 'm24',
  title: 'Вибір із двох груп',
  difficulty: 2,
  rule: 'Вибрати $k_1$ з $n_1$ і $k_2$ з $n_2$: $C_{n_1}^{k_1} \\cdot C_{n_2}^{k_2}$ (правило добутку).',
  trap: 'Вибори з двох груп множаться, а не додаються; усередині групи порядок неважливий.',
  generate(rng) {
    const [, , item] = rng.pick([
      ['білих', 'червоних', 'троянд'],
      ['хлопців', 'дівчат', 'учнів'],
      ['задач з алгебри', 'задач з геометрії', 'задач'],
    ] as const);
    const n1 = rng.int(4, 15);
    const n2 = rng.int(4, 25);
    const k1 = rng.int(1, 3);
    const k2 = rng.int(1, 2);
    if (k1 === 1 && k2 === 1) return this.generate(rng);
    const c1 = combinations(n1, k1);
    const c2 = combinations(n2, k2);
    const stem =
      item === 'троянд'
        ? `У квітковому магазині є троянди: білих — ${n1}, червоних — ${n2}. Покупець хоче букет із ${k1} ${plural(k1, 'білої троянди', 'білих троянд', 'білих троянд')} і ${k2} ${plural(k2, 'червоної', 'червоних', 'червоних')}. Скільки всього є варіантів такого вибору?`
        : item === 'учнів'
          ? `У класі хлопців — ${n1}, дівчат — ${n2}. Для чергування треба вибрати ${k1} ${plural(k1, 'хлопця', 'хлопців', 'хлопців')} і ${k2} ${plural(k2, 'дівчину', 'дівчат', 'дівчат')}. Скількома способами це можна зробити?`
          : `У збірнику задач з алгебри — ${n1}, з геометрії — ${n2}. Для контрольної треба вибрати ${k1} ${plural(k1, 'задачу', 'задачі', 'задач')} з алгебри і ${k2} з геометрії. Скільки є способів це зробити?`;
    const ct = (n: number, k: number, c: number) => (k === 1 ? `C_{${n}}^{1} = ${n}` : `C_{${n}}^{${k}} = \\dfrac{${Array.from({ length: k }, (_, i) => n - i).join(' \\cdot ')}}{${Array.from({ length: k }, (_, i) => i + 1).join(' \\cdot ')}} = ${c}`);
    return {
      kind: 'short_answer',
      stem,
      value: c1 * c2,
      steps: [`Перша група: $${ct(n1, k1, c1)}$.`, `Друга група: $${ct(n2, k2, c2)}$.`, `За правилом добутку: $${c1} \\cdot ${c2} = ${c1 * c2}$.`],
    };
  },
};

// Тема 24. Перестановки з умовою.
const constrained: Prototype = {
  id: 'm24-constrained',
  topic: 'm24',
  title: 'Перестановки з умовою',
  difficulty: 3,
  rule: 'Розбийте розстановку на частини: які предмети де стоять. Переставляйте всередині кожної частини і множте: $p! \\cdot q! \\cdot \\ldots$. Якщо $k$ предметів мають стояти поруч, вважайте їх одним «блоком»: $(n - k + 1)! \\cdot k!$.',
  trap: 'Не забудьте переставити предмети всередині групи чи блоку.',
  generate(rng) {
    if (rng.next() < 0.5) {
      const p = rng.int(2, 3);
      const r = rng.int(2, 4);
      const v = factorial(p) * factorial(r);
      const n = p + r + 1;
      return {
        kind: 'short_answer',
        stem: `Редактор розміщує у стрічці ${n} різних новин: ${p} ${plural(p, 'політичну', 'політичні', 'політичних')}, ${r} ${plural(r, 'суспільну', 'суспільні', 'суспільних')} і 1 спортивну. Політичні новини мають іти першими, а спортивна — останньою. Скільки є різних порядків розміщення новин?`,
        value: v,
        steps: [`Політичні — на перших $${p}$ місцях у будь-якому порядку: $${p}! = ${factorial(p)}$.`, `Суспільні — на наступних $${r}$ місцях: $${r}! = ${factorial(r)}$. Спортивна — на останньому місці: 1 спосіб.`, `$${factorial(p)} \\cdot ${factorial(r)} = ${v}$.`],
      };
    }
    const n = rng.int(4, 7);
    const k = rng.int(2, 3);
    const v = factorial(n - k + 1) * factorial(k);
    return {
      kind: 'short_answer',
      stem: `Скількома способами можна поставити на полицю ${n} різних книжок так, щоб ${k} певні книжки стояли поруч?`,
      value: v,
      steps: [`Склеїмо ${k} книжки в один блок: тоді треба розставити $${n - k + 1}$ ${plural(n - k + 1, 'предмет', 'предмети', 'предметів')}: $${n - k + 1}! = ${factorial(n - k + 1)}$.`, `Усередині блоку книжки можна переставити $${k}! = ${factorial(k)}$ способами.`, `$${factorial(n - k + 1)} \\cdot ${factorial(k)} = ${v}$.`],
    };
  },
};

// Тема 25. Середнє з таблиці частот.
const meanTable: Prototype = {
  id: 'm25-mean-table',
  topic: 'm25',
  title: 'Невідоме значення в таблиці за середнім',
  difficulty: 2,
  rule: 'Середнє за таблицею: $\\bar{x} = \\dfrac{x_1 n_1 + x_2 n_2 + \\ldots}{n_1 + n_2 + \\ldots}$, де $n_i$ — скільки разів трапилося значення $x_i$.',
  trap: 'Кожне значення множимо на його частоту і ділимо на загальну кількість даних, а не на кількість стовпців.',
  generate(rng) {
    for (;;) {
      const vals = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3).sort((p, q) => p - q);
      const cnt = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)];
      const c4 = rng.int(1, 3);
      const x = rng.int(vals[2] + 1, 12);
      const N = cnt[0] + cnt[1] + cnt[2] + c4;
      const known = vals[0] * cnt[0] + vals[1] * cnt[1] + vals[2] * cnt[2];
      const mean = (known + x * c4) / N;
      if (!Number.isInteger(mean * 10)) continue;
      const [what, who] = rng.pick([
        ['Температура, °C', 'Метеостанцій'],
        ['Прочитано книжок', 'Учнів'],
        ['Оцінка', 'Учнів'],
      ] as const);
      const table = `\\begin{array}{|l|c|c|c|c|}\\hline \\text{${what}} & ${vals[0]} & ${vals[1]} & ${vals[2]} & x \\\\ \\hline \\text{${who}} & ${cnt[0]} & ${cnt[1]} & ${cnt[2]} & ${c4} \\\\ \\hline \\end{array}`;
      return {
        kind: 'short_answer',
        stem: `Результати спостереження записано в таблицю:\n${M(table)}\nВизначте ${M('x')}, якщо середнє арифметичне всіх цих даних дорівнює ${num(mean)}.`,
        value: x,
        steps: [
          `Усього даних: $${cnt.join(' + ')} + ${c4} = ${N}$.`,
          `Сума всіх даних: $${tnum(mean)} \\cdot ${N} = ${known + x * c4}$.`,
          `Відомі дані дають $${vals[0]} \\cdot ${cnt[0]} + ${vals[1]} \\cdot ${cnt[1]} + ${vals[2]} \\cdot ${cnt[2]} = ${known}$.`,
          c4 === 1 ? `$x = ${known + x * c4} - ${known} = ${x}$.` : `$${c4}x = ${known + x * c4} - ${known} = ${x * c4}$, $x = ${x}$.`,
        ],
      };
    }
  },
};

// Тема 27. Які твердження правильні.
type Stmt = { s: string; ok: boolean; why: string };
const SITUATIONS: { intro: string; items: Stmt[] }[] = [
  {
    intro: 'У трикутнику $ABC$ кут $B$ — тупий.',
    items: [
      { s: '$\\angle A + \\angle C < 90^\\circ$', ok: true, why: 'сума всіх кутів $180^\\circ$, а $\\angle B > 90^\\circ$' },
      { s: 'Центр описаного кола лежить поза трикутником', ok: true, why: 'так буває саме в тупокутному трикутнику' },
      { s: '$AC$ — найбільша сторона', ok: true, why: 'проти найбільшого кута лежить найбільша сторона' },
      { s: '$AB + BC < AC$', ok: false, why: 'нерівність трикутника: сума двох сторін більша за третю' },
      { s: '$\\angle A > 90^\\circ$', ok: false, why: 'тупим може бути лише один кут' },
      { s: 'Центр описаного кола лежить на стороні $AC$', ok: false, why: 'так буває лише в прямокутному трикутнику' },
    ],
  },
  {
    intro: 'У трикутнику $ABC$ проведено медіану $AM$.',
    items: [
      { s: '$BM = MC$', ok: true, why: 'медіана ділить сторону навпіл' },
      { s: 'Площі трикутників $ABM$ і $ACM$ рівні', ok: true, why: 'у них рівні основи $BM = MC$ і спільна висота з вершини $A$' },
      { s: 'Промінь $AM$ ділить кут $A$ навпіл', ok: false, why: 'це властивість бісектриси, а не медіани (у довільному трикутнику вони різні)' },
      { s: '$AM \\perp BC$', ok: false, why: 'це властивість висоти' },
      { s: '$AM = \\dfrac{1}{2} BC$', ok: false, why: 'так буває лише тоді, коли кут $A$ прямий' },
    ],
  },
  {
    intro: 'У трикутнику $ABC$ кут $C$ — прямий.',
    items: [
      { s: 'Центр описаного кола — середина $AB$', ok: true, why: 'гіпотенуза — діаметр описаного кола' },
      { s: '$AB$ — найбільша сторона', ok: true, why: 'гіпотенуза лежить проти найбільшого кута' },
      { s: '$\\angle A + \\angle B = 90^\\circ$', ok: true, why: '$180^\\circ - 90^\\circ = 90^\\circ$' },
      { s: '$\\sin A = \\cos B$', ok: true, why: 'обидва дорівнюють $\\dfrac{BC}{AB}$' },
      { s: '$\\angle A = \\angle B$', ok: false, why: 'так лише в рівнобедреному прямокутному трикутнику' },
      { s: '$AC + BC = AB$', ok: false, why: 'за нерівністю трикутника $AC + BC > AB$' },
      { s: 'Центр описаного кола лежить поза трикутником', ok: false, why: 'він лежить на гіпотенузі' },
    ],
  },
  {
    intro: 'У трикутнику $ABC$ сторони $AB = BC$, $BM$ — медіана.',
    items: [
      { s: '$\\angle A = \\angle C$', ok: true, why: 'кути при основі рівнобедреного трикутника рівні' },
      { s: '$BM \\perp AC$', ok: true, why: 'медіана до основи рівнобедреного трикутника є і висотою' },
      { s: '$BM$ — бісектриса кута $B$', ok: true, why: 'медіана до основи є і бісектрисою' },
      { s: '$\\angle A = \\angle B$', ok: false, why: 'рівні кути при основі $AC$, тобто $\\angle A$ і $\\angle C$' },
      { s: '$AC = AB$', ok: false, why: 'основа не обов\'язково дорівнює бічній стороні' },
    ],
  },
];
const ROMAN = ['I', 'II', 'III'];
const LABELS: Record<string, string> = {
  '': 'жодне з них',
  '0': 'лише I',
  '1': 'лише II',
  '2': 'лише III',
  '01': 'лише I та II',
  '02': 'лише I та III',
  '12': 'лише II та III',
  '012': 'I, II та III',
};
const statements: Prototype = {
  id: 'm27-statements',
  topic: 'm27',
  title: 'Які твердження правильні',
  difficulty: 2,
  rule: 'Перевіряйте кожне твердження окремо: згадайте означення (медіана, бісектриса, висота) і властивості (сума кутів, нерівність трикутника, найбільша сторона проти найбільшого кута).',
  trap: 'Медіана, бісектриса і висота в довільному трикутнику — різні відрізки; збігаються вони лише в рівнобедреному трикутнику (до основи).',
  generate(rng) {
    const sit = rng.pick(SITUATIONS);
    const chosen = rng.shuffle(sit.items).slice(0, 3);
    const key = chosen.map((c, i) => (c.ok ? String(i) : '')).join('');
    return {
      kind: 'single_choice',
      stem: `${sit.intro} Які з наведених тверджень є правильними?\n${chosen.map((c, i) => `${ROMAN[i]}. ${c.s}.`).join('\n')}`,
      correct: LABELS[key],
      distractors: Object.values(LABELS).filter((l) => l !== LABELS[key]),
      steps: chosen.map((c, i) => `${ROMAN[i]} — ${c.ok ? 'правильне' : 'неправильне'}: ${c.why}.`),
    };
  },
};

// Тема 29. Дотик кіл.
const tangentCircles: Prototype = {
  id: 'm29-tangent-circles',
  topic: 'm29',
  title: 'Відстань між центрами кіл, що дотикаються',
  difficulty: 1,
  rule: 'Зовнішній дотик: $OO_1 = R + r$. Внутрішній дотик: $OO_1 = R - r$.',
  trap: 'При внутрішньому дотику радіуси віднімаються, а не додаються.',
  generate(rng) {
    const R = rng.int(5, 20);
    const r = rng.int(Math.ceil(R / 3), R - 1);
    const inner = rng.next() < 0.5;
    const d = inner ? R - r : R + r;
    const k = 1 / R;
    const c1: P = [0, 0];
    const c2: P = inner ? [(R - r) * k, 0] : [(R + r) * k, 0];
    const figure = {
      items: [
        { t: 'circle' as const, c: c1, r: 1 },
        { t: 'circle' as const, c: c2, r: r * k },
        { t: 'dot' as const, at: c1 },
        { t: 'dot' as const, at: c2 },
        { t: 'text' as const, at: c1, s: 'O', push: [-1, 1] as P, off: 11 },
        { t: 'text' as const, at: c2, s: 'O₁', push: [1, 1] as P, off: 11 },
      ],
    };
    const findR = rng.next() < 0.3;
    if (findR) {
      return {
        kind: 'short_answer',
        stem: `Кола із центрами ${M('O')} і ${M('O_1')} мають ${inner ? 'внутрішній' : 'зовнішній'} дотик. Радіус ${inner ? 'більшого' : 'одного'} кола ${R} см, відстань ${M('OO_1')} = ${d} см. Знайдіть радіус ${inner ? 'меншого' : 'другого'} кола.`,
        figure,
        value: r,
        unit: 'см',
        steps: [inner ? `Внутрішній дотик: $OO_1 = R - r$, тож $r = ${R} - ${d} = ${r}$ см.` : `Зовнішній дотик: $OO_1 = R + r$, тож $r = ${d} - ${R} = ${r}$ см.`],
      };
    }
    return {
      kind: 'short_answer',
      stem: `Кола із центрами ${M('O')} і ${M('O_1')} мають ${inner ? 'внутрішній' : 'зовнішній'} дотик (див. рисунок). Обчисліть відстань ${M('OO_1')}, якщо радіуси кіл дорівнюють ${R} см і ${r} см.`,
      figure,
      value: d,
      unit: 'см',
      steps: [inner ? `Внутрішній дотик: $OO_1 = R - r = ${R} - ${r} = ${d}$ см.` : `Зовнішній дотик: $OO_1 = R + r = ${R} + ${r} = ${d}$ см.`],
    };
  },
};

// Тема 29. Вписаний кут і довжина дуги.
const arcLength: Prototype = {
  id: 'm29-arc-length',
  topic: 'm29',
  title: 'Вписаний кут і довжина кола',
  difficulty: 2,
  rule: 'Вписаний кут дорівнює половині дуги, на яку він спирається. Дуга в $\\varphi^\\circ$ становить $\\dfrac{\\varphi}{360}$ довжини кола.',
  trap: 'Дуга вдвічі більша за вписаний кут: при $\\angle ACB = 30^\\circ$ дуга $AB$ дорівнює $60^\\circ$, а не $30^\\circ$.',
  generate(rng) {
    const al = rng.pick([10, 15, 18, 20, 30, 36, 40, 45, 60] as const);
    const arc = 2 * al;
    const parts = 360 / arc;
    const L = rng.int(2, 40);
    const C = L * parts;
    if (!Number.isInteger(C * 100)) return this.generate(rng);
    const reverse = rng.next() < 0.4;
    return reverse
      ? {
          kind: 'short_answer',
          stem: `Точки ${M('A')}, ${M('B')} і ${M('C')} лежать на колі завдовжки ${num(C)} см, ${M(`\\angle ACB = ${al}^\\circ`)}. Знайдіть довжину меншої дуги ${M('AB')} (у см).`,
          value: L,
          steps: [`Дуга $AB$ удвічі більша за вписаний кут: $2 \\cdot ${al}^\\circ = ${arc}^\\circ$.`, `Це $\\dfrac{${arc}}{360} = ${frac(arc, 360)}$ кола: $${tnum(C)} : ${parts} = ${L}$ см.`],
        }
      : {
          kind: 'short_answer',
          stem: `На колі вибрано точки ${M('A')}, ${M('B')} і ${M('C')} так, що ${M(`\\angle ACB = ${al}^\\circ`)}. Визначте довжину кола (у см), якщо довжина меншої дуги ${M('AB')} дорівнює ${L} см.`,
          value: C,
          steps: [`Дуга $AB$ удвічі більша за вписаний кут: $2 \\cdot ${al}^\\circ = ${arc}^\\circ$.`, `$${arc}^\\circ$ — це $${frac(arc, 360)}$ кола, тож довжина кола $${L} \\cdot ${parts} = ${tnum(C)}$ см.`],
        };
  },
};

// Тема 33. Пряма призма з ромбом в основі.
const rhombusPrism: Prototype = {
  id: 'm33-rhombus-prism',
  topic: 'm33',
  title: 'Призма з ромбом в основі',
  difficulty: 3,
  rule: 'У ромбі з кутом $60^\\circ$ менша діагональ дорівнює стороні $a$, а більша — $a\\sqrt{3}$. Діагональний переріз прямої призми — прямокутник «діагональ основи × висота». $V = S_{\\text{осн}} \\cdot h$, $S_{\\text{ромба}} = \\dfrac{d_1 d_2}{2}$.',
  trap: 'Більший діагональний переріз проходить через більшу діагональ ромба $a\\sqrt{3}$.',
  generate(rng) {
    const d = 3 * rng.int(2, 12);
    const k = rng.int(2, 10);
    const a = d / 3;
    const V = (d * d * k) / 2;
    return {
      kind: 'short_answer',
      stem: `Основою прямої призми є ромб із гострим кутом ${M('60^\\circ')}. Площа більшого діагонального перерізу призми дорівнює ${M(`${d * k}\\sqrt{3}`)}. Обчисліть об'єм призми, якщо її висота дорівнює ${M(`${k}\\sqrt{3}`)}.`,
      value: V,
      steps: [
        `Більша діагональ основи: $d = \\dfrac{${d * k}\\sqrt{3}}{${k}\\sqrt{3}} = ${d}$.`,
        `У ромбі з кутом $60^\\circ$: $d = a\\sqrt{3}$, тож сторона $a = \\dfrac{${d}}{\\sqrt{3}} = ${a}\\sqrt{3}$; менша діагональ дорівнює $a = ${a}\\sqrt{3}$.`,
        `$S_{\\text{осн}} = \\dfrac{${d} \\cdot ${a}\\sqrt{3}}{2} = ${tnum((d * a) / 2)}\\sqrt{3}$.`,
        `$V = ${tnum((d * a) / 2)}\\sqrt{3} \\cdot ${k}\\sqrt{3} = ${tnum((d * a) / 2)} \\cdot ${k} \\cdot 3 = ${tnum(V)}$.`,
      ],
    };
  },
};

// Тема 35. Координати вектора і скалярний добуток.
const pt3 = (p: (number | string)[]) => `(${p.join(';\\ ')})`;
const vectorCoords: Prototype = {
  id: 'm35-vector',
  topic: 'm35',
  title: 'Координати вектора за двома точками',
  difficulty: 1,
  rule: 'Координати вектора $\\overrightarrow{KL}$: від координат кінця відняти координати початку: $(x_L - x_K;\\ y_L - y_K;\\ z_L - z_K)$.',
  trap: 'Віднімаємо від кінця початок, а не навпаки.',
  generate(rng) {
    const K = [rng.int(-5, 5), rng.int(-5, 5), rng.int(-5, 5)];
    const L = [rng.int(-5, 5), rng.int(-5, 5), rng.int(-5, 5)];
    const v = L.map((x, i) => x - K[i]);
    if (v.every((x) => x === 0)) return this.generate(rng);
    return {
      kind: 'single_choice',
      stem: `Визначте координати вектора ${M('\\overrightarrow{KL}')}, якщо ${M(`K${pt3(K)}`)}, ${M(`L${pt3(L)}`)}.`,
      correct: M(pt3(v)),
      distractors: [v.map((x) => -x), K.map((x, i) => x + L[i]), [v[0], v[1], -v[2]], [v[1], v[0], v[2]], [-v[0], v[1], v[2]]].map((p) => M(pt3(p))),
      steps: [`$\\overrightarrow{KL} = ${pt3(L.map((x, i) => `${par(x)} - ${par(K[i])}`))} = ${pt3(v)}$.`],
    };
  },
};

const dotOA: Prototype = {
  id: 'm35-dot-oa',
  topic: 'm35',
  title: 'Скалярний добуток: спершу знайти точку',
  difficulty: 3,
  rule: 'Якщо відомі $\\overrightarrow{AB}$ і точка $B$, то $A = B - \\overrightarrow{AB}$. Скалярний добуток: $\\vec a \\cdot \\vec b = x_1 x_2 + y_1 y_2 + z_1 z_2$. Вектор $\\overrightarrow{OA}$ має координати точки $A$.',
  trap: 'Точка $A$ — це $B$ мінус вектор, а не $B$ плюс вектор.',
  generate(rng) {
    const AB = [rng.int(-6, 9), rng.int(-9, 9), rng.int(-4, 4)];
    const B = [rng.int(-8, 8), rng.int(-5, 5), rng.int(-3, 3)];
    const A = B.map((x, i) => x - AB[i]);
    const v = A[0] * AB[0] + A[1] * AB[1] + A[2] * AB[2];
    return {
      kind: 'short_answer',
      stem: `У прямокутній системі координат у просторі задано вектор ${M(`\\overrightarrow{AB}${pt3(AB)}`)} і точку ${M(`B${pt3(B)}`)}; точка ${M('O')} — початок координат. Обчисліть скалярний добуток ${M('\\overrightarrow{OA} \\cdot \\overrightarrow{AB}')}.`,
      value: v,
      steps: [
        `$A = B - \\overrightarrow{AB} = ${pt3(A)}$, тож $\\overrightarrow{OA} = ${pt3(A)}$.`,
        `$\\overrightarrow{OA} \\cdot \\overrightarrow{AB} = ${A.map((x, i) => `${par(x)} \\cdot ${par(AB[i])}`).join(' + ')} = ${v}$.`,
      ],
    };
  },
};

/** Нові прототипи за темами. */
export const EXTRA_A: Record<string, Prototype[]> = {
  m04: [ratioTotal, cardBalance],
  m15: [expSystem],
  m16: [paramTrig],
  m18: [stack],
  m19: [piecewise],
  m23: [areaFormula],
  m24: [bouquet, constrained],
  m25: [meanTable],
  m27: [statements],
  m29: [tangentCircles, arcLength],
  m33: [rhombusPrism],
  m35: [vectorCoords, dotOA],
};
