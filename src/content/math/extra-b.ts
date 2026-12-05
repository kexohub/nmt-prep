import type { Figure, FigItem, P } from '../../engine/figure';
import { num } from '../../engine/format';
import type { Prototype } from '../../engine/types';
import { fig, label, names, seg } from './fig';
import { boxFig } from './figs-space';
import { frac, gcd, M, plural, pythTriples } from './tex';

/**
 * Нові типи задач за зразком тестів ЗНО з математики 2016–2021 (УЦОЯО).
 * Беремо лише тип задачі; числа генеруються заново, умови написані своїми словами.
 */

const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);
/** m·x як вираз: x, −x, 3x; br — у дужках, якщо від'ємний. */
const mx = (m: number, br = false) => {
  const t = m === 1 ? 'x' : m === -1 ? '-x' : `${m}x`;
  return br && m < 0 ? `(${t})` : t;
};

// Тема 5. Скільки вміститься / скільки потрібно: ділення з остачею і округлення.
const roundUpDown: Prototype = {
  id: 'm05-round',
  topic: 'm05',
  title: 'Скільки вміститься, скільки потрібно',
  difficulty: 1,
  rule: '«Скільки можна купити» — округлюємо частку вниз: на неповну річ грошей не вистачить. «Скільки потрібно столів, автобусів» — округлюємо вгору: остачі теж потрібне місце.',
  trap: 'Не округлюйте за звичайним правилом: тут напрямок округлення задає сама умова.',
  generate(rng) {
    for (;;) {
      const kind = rng.pick(['buy', 'tables', 'bus'] as const);
      if (kind === 'buy') {
        const p = rng.int(7, 45);
        const m = rng.int(10, 100) * 10;
        if (m % p === 0) continue;
        const q = Math.floor(m / p);
        const item = rng.pick([['зошит', 'зошитів'], ['конверт', 'конвертів'], ['олівець', 'олівців'], ['блокнот', 'блокнотів']] as const);
        return {
          kind: 'short_answer',
          stem: `Один ${item[0]} коштує ${p} грн. Яку найбільшу кількість таких ${item[1]} можна купити за ${m} грн?`,
          value: q,
          steps: [`$${m} : ${p} = ${q}$ (остача $${m - q * p}$).`, `На ще один ${item[0]} потрібно $${p}$ грн, а залишається лише $${m - q * p}$\n⇒ можна купити $${q}$.`],
        };
      }
      const k = kind === 'tables' ? rng.int(4, 10) : rng.pick([30, 35, 40, 45, 50] as const);
      const n = kind === 'tables' ? rng.int(40, 300) : rng.int(100, 600);
      if (n % k === 0) continue;
      const q = Math.ceil(n / k);
      const stem =
        kind === 'tables'
          ? `За один стіл у їдальні можна посадити щонайбільше ${k} учнів. Яка найменша кількість столів потрібна, щоб одночасно посадити ${n} ${plural(n, 'учня', 'учнів', 'учнів')}?`
          : `В одному автобусі ${k} місць для пасажирів. Яка найменша кількість таких автобусів потрібна, щоб перевезти ${n} ${plural(n, 'туриста', 'туристів', 'туристів')}?`;
      return {
        kind: 'short_answer',
        stem,
        value: q,
        steps: [`$${n} : ${k} = ${q - 1}$ (остача $${n - (q - 1) * k}$).`, `$${q - 1}$ ${kind === 'tables' ? 'столів' : 'автобусів'} не вистачить: ще $${n - (q - 1) * k}$ ${kind === 'tables' ? 'учням' : 'туристам'} потрібне місце\n⇒ $${q - 1} + 1 = ${q}$.`],
      };
    }
  },
};

// Тема 5. Тариф: основна плата і доплата за перевищення.
const tariff: Prototype = {
  id: 'm05-tariff',
  topic: 'm05',
  title: 'Тариф: основна плата і доплата',
  difficulty: 2,
  rule: 'Спершу знайдіть, скільки входить в основну плату, потім — наскільки її перевищено. Доплата = перевищення × ціна одиниці.',
  trap: 'Ліміт діє за кожну добу: на кілька діб він множиться на кількість діб.',
  generate(rng) {
    const d = rng.int(1, 5);
    const P = rng.int(8, 18) * 50;
    const L = rng.pick([100, 150, 200, 250, 300] as const);
    const e = rng.int(2, 8);
    const extra = rng.int(2, 30) * 10;
    const km = d * L + extra;
    const total = d * P + extra * e;
    const inverse = rng.next() < 0.4;
    const table = `\\begin{array}{|l|c|}\\hline \\text{Оренда за добу} & ${P} \\text{ грн} \\\\ \\hline \\text{Входить у добу} & ${L} \\text{ км} \\\\ \\hline \\text{Кожен км понад ліміт} & ${e} \\text{ грн} \\\\ \\hline \\end{array}`;
    const days = `${d} ${plural(d, 'добу', 'доби', 'діб')}`;
    if (inverse) {
      return {
        kind: 'short_answer',
        stem: `Умови оренди автомобіля наведено в таблиці:\n${M(table)}\nОрендар узяв автомобіль на ${days} і заплатив ${num(total)} грн. Скільки кілометрів він проїхав?`,
        value: km,
        unit: 'км',
        steps: [`Основна плата: $${d} \\cdot ${P} = ${d * P}$ грн.`, `Доплата: $${total} - ${d * P} = ${extra * e}$ грн\n⇒ понад ліміт $${extra * e} : ${e} = ${extra}$ км.`, `Ліміт за ${days}: $${d} \\cdot ${L} = ${d * L}$ км\n⇒ усього $${d * L} + ${extra} = ${km}$ км.`],
      };
    }
    return {
      kind: 'short_answer',
      stem: `Умови оренди автомобіля наведено в таблиці:\n${M(table)}\nОрендар узяв автомобіль на ${days} і проїхав ${num(km)} км. Скільки гривень він заплатить?`,
      value: total,
      unit: 'грн',
      steps: [`Ліміт за ${days}: $${d} \\cdot ${L} = ${d * L}$ км\n⇒ понад ліміт $${km} - ${d * L} = ${extra}$ км.`, `Доплата: $${extra} \\cdot ${e} = ${extra * e}$ грн.`, `Разом: $${d} \\cdot ${P} + ${extra * e} = ${total}$ грн.`],
    };
  },
};

// Тема 11. Біквадратне рівняння.
const biquadratic: Prototype = {
  id: 'm11-biquadratic',
  topic: 'm11',
  title: 'Біквадратне рівняння',
  difficulty: 2,
  rule: 'Рівняння $x^4 + bx^2 + c = 0$ розв\'язують заміною $t = x^2$, де $t \\ge 0$. Кожен додатний корінь $t$ дає два корені $x = \\pm\\sqrt{t}$.',
  trap: 'Від\'ємний корінь $t$ не дає жодного $x$: $x^2$ не може бути від\'ємним.',
  generate(rng) {
    for (;;) {
      const r = rng.int(1, 5);
      const both = rng.next() < 0.5;
      const s = both ? rng.int(1, 5) : 0;
      const m = both ? 0 : rng.int(1, 9);
      if (both && s === r) continue;
      const t1 = r * r;
      const t2 = both ? s * s : -m;
      const B = -(t1 + t2);
      const C = t1 * t2;
      const eq = `x^4 ${B < 0 ? '-' : '+'} ${Math.abs(B) === 1 ? '' : Math.abs(B)}x^2 ${C < 0 ? '-' : '+'} ${Math.abs(C)} = 0`;
      if (B === 0) continue;
      const prod = both ? t1 * t2 : -t1;
      const roots = both ? [r, -r, s, -s] : [r, -r];
      return {
        kind: 'short_answer',
        stem: `Розв'яжіть рівняння ${M(eq)}. У відповіді запишіть добуток усіх його коренів.`,
        value: prod,
        steps: [
          `Заміна $t = x^2$, $t \\ge 0$\n⇒ $t^2 ${B < 0 ? '-' : '+'} ${Math.abs(B) === 1 ? '' : Math.abs(B)}t ${C < 0 ? '-' : '+'} ${Math.abs(C)} = 0$.`,
          `За теоремою Вієта $t_1 = ${t1}$, $t_2 = ${t2}$.`,
          both ? `$x^2 = ${t1}$ ⇒ $x = \\pm ${r}$; $x^2 = ${t2}$ ⇒ $x = \\pm ${s}$.` : `$x^2 = ${t1}$ ⇒ $x = \\pm ${r}$; $x^2 = ${t2}$ — коренів немає.`,
          `Добуток: $${roots.map(par).join(' \\cdot ')} = ${prod}$.`,
        ],
      };
    }
  },
};

// Тема 17. Туди й назад: однакова відстань, різний час.
const thereBack: Prototype = {
  id: 'm17-there-back',
  topic: 'm17',
  title: 'Туди й назад: різниця в часі',
  difficulty: 3,
  rule: 'Час = відстань : швидкість. Різниця часу туди й назад дає рівняння $\\dfrac{S}{v} - \\dfrac{S}{v + a} = t$. Не забудьте перевести хвилини в години.',
  trap: 'Хвилини в рівнянні з км/год треба поділити на 60: $20$ хв $= \\dfrac{1}{3}$ год.',
  generate(rng) {
    for (;;) {
      const v = rng.int(8, 18) * 5;
      const a = rng.pick([5, 10, 15, 20] as const);
      const S = rng.int(6, 36) * 10;
      const w = v + a;
      if ((60 * S) % v || (60 * S) % w) continue;
      const dt = (60 * S) / v - (60 * S) / w;
      if (dt < 10 || dt > 90) continue;
      const N = v * w;
      return {
        kind: 'short_answer',
        stem: `Автобус проїхав ${S} км з міста A до міста B, а на зворотний шлях витратив на ${dt} хв менше, бо їхав на ${a} км/год швидше. Визначте швидкість автобуса (у км/год) на шляху з A до B.`,
        value: v,
        unit: 'км/год',
        steps: [
          `Нехай швидкість з A до B — $v$ км/год, назад — $v + ${a}$. $${dt}$ хв $= ${frac(dt, 60)}$ год.`,
          `$\\dfrac{${S}}{v} - \\dfrac{${S}}{v + ${a}} = ${frac(dt, 60)}$\n⇒ $\\dfrac{${S} \\cdot ${a}}{v(v + ${a})} = ${frac(dt, 60)}$\n⇒ $v(v + ${a}) = ${N}$.`,
          `$v^2 + ${a}v - ${N} = 0$, додатний корінь $v = ${v}$ (перевірка: $${v} \\cdot ${w} = ${N}$).`,
        ],
      };
    }
  },
};

// Тема 18. Три вирази — послідовні члени прогресії.
const threeTerms: Prototype = {
  id: 'm18-three-terms',
  topic: 'm18',
  title: 'Три вирази — члени прогресії',
  difficulty: 3,
  rule: 'Три числа $a, b, c$ — послідовні члени арифметичної прогресії, якщо $2b = a + c$; геометричної — якщо $b^2 = ac$.',
  trap: 'Перевірте, яке саме значення просять: від\'ємне, ненульове чи будь-яке.',
  generate(rng) {
    for (;;) {
      if (rng.next() < 0.5) {
        // x², m·x, n — арифметична: x² − 2mx + n = 0 з коренями r1 < 0 < r2.
        const r1 = -rng.int(1, 9);
        const r2 = rng.int(1, 12);
        if ((r1 + r2) % 2 !== 0 || r1 + r2 === 0) continue;
        const m = (r1 + r2) / 2;
        const n = r1 * r2;
        return {
          kind: 'short_answer',
          stem: `За якого від'ємного значення ${M('x')} значення виразів ${M('x^2')}, ${M(mx(m))} і ${M(`${n}`)} є послідовними членами арифметичної прогресії?`,
          value: r1,
          steps: [
            `Умова арифметичної прогресії: $2 \\cdot ${mx(m, true)} = x^2 ${n < 0 ? '-' : '+'} ${Math.abs(n)}$.`,
            `$x^2 ${-2 * m < 0 ? '-' : '+'} ${Math.abs(2 * m)}x ${n < 0 ? '-' : '+'} ${Math.abs(n)} = 0$\n⇒ за Вієтою $x_1 = ${r1}$, $x_2 = ${r2}$.`,
            `Від'ємне значення: $x = ${r1}$.`,
          ],
        };
      }
      // x − a, x, x + b — геометрична: x² = (x − a)(x + b) ⇒ x = ab / (b − a).
      const a = rng.int(1, 9);
      const b = rng.int(a + 1, 20);
      if ((a * b) % (b - a) !== 0) continue;
      const x = (a * b) / (b - a);
      return {
        kind: 'short_answer',
        stem: `За якого значення ${M('x')} числа ${M(`x - ${a}`)}, ${M('x')} і ${M(`x + ${b}`)} є послідовними членами геометричної прогресії?`,
        value: x,
        steps: [
          `Умова геометричної прогресії: $x^2 = (x - ${a})(x + ${b})$.`,
          `$x^2 = x^2 + ${b - a}x - ${a * b}$\n⇒ $${b - a === 1 ? '' : b - a}x = ${a * b}$\n⇒ $x = ${x}$.`,
          `Перевірка: $${x - a}, ${x}, ${x + b}$ — знаменник $${frac(x, x - a)}$.`,
        ],
      };
    }
  },
};

// Тема 19. Паралельне перенесення графіка.
const shift: Prototype = {
  id: 'm19-shift',
  topic: 'm19',
  title: 'Перенесення графіка',
  difficulty: 2,
  rule: '$y = f(x - a)$ — графік зсунуто на $a$ праворуч, $y = f(x + a)$ — ліворуч; $y = f(x) + b$ — на $b$ угору, $y = f(x) - b$ — униз.',
  trap: 'Праворуч — це мінус у дужках: $f(x - 2)$, а не $f(x + 2)$.',
  generate(rng) {
    const a = rng.int(1, 5);
    const dir = rng.pick(['right', 'left', 'up', 'down'] as const);
    const forms = { right: `y = f(x - ${a})`, left: `y = f(x + ${a})`, up: `y = f(x) + ${a}`, down: `y = f(x) - ${a}` };
    const word = { right: `уздовж осі ${M('x')} на ${a} ${plural(a, 'одиницю', 'одиниці', 'одиниць')} праворуч`, left: `уздовж осі ${M('x')} на ${a} ${plural(a, 'одиницю', 'одиниці', 'одиниць')} ліворуч`, up: `уздовж осі ${M('y')} на ${a} ${plural(a, 'одиницю', 'одиниці', 'одиниць')} угору`, down: `уздовж осі ${M('y')} на ${a} ${plural(a, 'одиницю', 'одиниці', 'одиниць')} униз` };
    const others = (Object.keys(forms) as (keyof typeof forms)[]).filter((k) => k !== dir).map((k) => M(forms[k]));
    return {
      kind: 'single_choice',
      stem: `Графік довільної функції ${M('y = f(x)')} паралельно перенесли ${word[dir]}. Графік якої функції отримали?`,
      correct: M(forms[dir]),
      distractors: [...others, M(`y = ${a === 1 ? '-' : `${a}`}f(x)`)],
      steps: [
        dir === 'right' || dir === 'left'
          ? `Зсув уздовж осі $x$ змінює аргумент: щоб нова функція в точці $x$ дорівнювала старій у точці $x ${dir === 'right' ? '-' : '+'} ${a}$, пишемо $f(x ${dir === 'right' ? '-' : '+'} ${a})$.`
          : `Зсув уздовж осі $y$ змінює значення: до кожного $f(x)$ ${dir === 'up' ? 'додаємо' : 'віднімаємо'} $${a}$.`,
        `Відповідь: $${forms[dir]}$.`,
      ],
    };
  },
};

// Тема 19. Лінійна модель з умови.
const linearModel: Prototype = {
  id: 'm19-linear-model',
  topic: 'm19',
  title: 'Формула залежності з умови',
  difficulty: 2,
  rule: 'Якщо величина змінюється на $k$ на кожні $d$ одиниць, то на кожну одиницю — на $\\dfrac{k}{d}$. Формула: $y = y_0 \\pm \\dfrac{k}{d}x$.',
  trap: 'Не переплутайте: на $k$ за кожні $d$ — це $\\dfrac{k}{d}$, а не $\\dfrac{d}{k}$ чи $k \\cdot d$.',
  generate(rng) {
    const ctx = rng.pick([
      { y0: 760, k: 1, d: 10, down: true, what: 'атмосферний тиск', sym: 'p', unitY: 'мм рт. ст.', x: 'h', xs: 'висоти', xu: 'м', step: 'підйом на кожні' },
      { y0: rng.int(15, 25), k: rng.pick([3, 4, 5] as const), d: rng.pick([10, 20, 30] as const), down: false, what: 'температура води в чайнику', sym: 'T', unitY: '°C', x: 't', xs: 'часу', xu: 'с', step: 'кожні' },
      { y0: rng.int(4, 9) * 10, k: rng.pick([6, 7, 8] as const), d: 100, down: true, what: 'кількість пального в баку', sym: 'V', unitY: 'л', x: 's', xs: 'відстані', xu: 'км', step: 'кожні' },
    ]);
    const { y0, k, d, down, sym, x } = ctx;
    const g = gcd(k, d);
    const [kk, dd] = [k / g, d / g];
    const term = (p: number, q: number) => (q === 1 ? `${p === 1 ? '' : p}${x}` : `\\dfrac{${p === 1 ? '' : p}${x}}{${q}}`);
    const s = down ? '-' : '+';
    const o = down ? '+' : '-';
    const correct = M(`${sym} = ${y0} ${s} ${term(kk, dd)}`);
    return {
      kind: 'single_choice',
      stem: `Початкове значення величини «${ctx.what}» — ${y0} ${ctx.unitY}. За ${ctx.step} ${d} ${ctx.xu} вона ${down ? 'зменшується' : 'збільшується'} на ${k} ${ctx.unitY}. Укажіть формулу, за якою можна обчислити ${M(sym)} (у ${ctx.unitY}) залежно від ${ctx.xs} ${M(x)} (у ${ctx.xu}).`,
      correct,
      distractors: [M(`${sym} = ${y0} ${o} ${term(kk, dd)}`), M(`${sym} = ${y0} ${s} ${term(dd, kk)}`), M(`${sym} = ${y0} ${s} ${k * d}${x}`), M(`${sym} = ${y0} ${o} ${term(dd, kk)}`)],
      steps: [`За $1$ ${ctx.xu} величина ${down ? 'зменшується' : 'збільшується'} на $${frac(k, d)}$ ${ctx.unitY}.`, `За $${x}$ ${ctx.xu} — на $${term(kk, dd)}$\n⇒ $${sym} = ${y0} ${s} ${term(kk, dd)}$.`],
    };
  },
};

// Тема 20. Порівняння чисел різного вигляду.
const compare: Prototype = {
  id: 'm20-compare',
  topic: 'm20',
  title: 'Порівняння степенів, коренів і логарифмів',
  difficulty: 2,
  rule: 'Оцініть кожне число між двома цілими: $\\sqrt{n}$ — між сусідніми точними квадратами, $\\log_2 m$ — між сусідніми степенями двійки.',
  trap: '$\\left(\\dfrac{1}{k}\\right)^{-1} = k$, а не $-k$ і не $\\dfrac{1}{k}$.',
  generate(rng) {
    const L = rng.shuffle([1, 2, 3, 4, 5]).slice(0, 3);
    const [lp, lr, ll] = L;
    const n = rng.int(lr * lr + 1, (lr + 1) * (lr + 1) - 1);
    const m = rng.int(2 ** ll + 1, 2 ** (ll + 1) - 1);
    const powTex = lp === 1 ? `0{,}5^{0}` : `\\left(\\frac{1}{${lp}}\\right)^{-1}`;
    const items = [
      { tex: powTex, v: lp, why: lp === 1 ? `$0{,}5^0 = 1$` : `$\\left(\\frac{1}{${lp}}\\right)^{-1} = ${lp}$` },
      { tex: `\\sqrt{${n}}`, v: lr + 0.5, why: `$${lr * lr} < ${n} < ${(lr + 1) ** 2}$ ⇒ $${lr} < \\sqrt{${n}} < ${lr + 1}$` },
      { tex: `\\log_2 ${m}`, v: ll + 0.5, why: `$${2 ** ll} < ${m} < ${2 ** (ll + 1)}$ ⇒ $${ll} < \\log_2 ${m} < ${ll + 1}$` },
    ];
    const order = rng.shuffle([0, 1, 2]);
    const letters = ['a', 'b', 'c'];
    const named = order.map((i, j) => ({ ...items[i], name: letters[j] }));
    const sorted = [...named].sort((p, q) => p.v - q.v);
    const perm = (ps: typeof named) => M(ps.map((p) => p.name).join(' < '));
    const all = [
      [0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0],
    ].map((ix) => perm(ix.map((i) => named[i])));
    const correct = perm(sorted);
    return {
      kind: 'single_choice',
      stem: `Укажіть правильну подвійну нерівність, якщо ${named.map((p) => M(`${p.name} = ${p.tex}`)).join(', ')}.`,
      correct,
      distractors: all.filter((s) => s !== correct),
      steps: [...named.map((p) => `$${p.name}$: ${p.why}.`), `Отже, ${correct}.`],
    };
  },
};

// Тема 23. Інша первісна тієї самої функції.
const otherAntiderivative: Prototype = {
  id: 'm23-other-antiderivative',
  topic: 'm23',
  title: 'Інша первісна',
  difficulty: 1,
  rule: 'Дві первісні однієї функції відрізняються лише сталою: якщо $F(x)$ — первісна, то $F(x) + C$ — теж.',
  trap: 'Множник при $x^n$ і степінь змінювати не можна — лише вільний доданок.',
  generate(rng) {
    for (;;) {
      const a = rng.int(2, 7);
      const n = rng.int(2, 5);
      const c = rng.int(-9, 9);
      const c2 = rng.int(-9, 9);
      if (c2 === c || c === 0) continue;
      const cs = (v: number) => (v === 0 ? '' : ` ${v < 0 ? '-' : '+'} ${Math.abs(v)}`);
      const pw = (k: number) => (k === 1 ? 'x' : `x^{${k}}`);
      return {
        kind: 'single_choice',
        stem: `Функція ${M(`F(x) = ${a}x^{${n}}${cs(c)}`)} є первісною функції ${M('f(x)')}. Укажіть функцію ${M('G(x)')}, яка також є первісною функції ${M('f(x)')}.`,
        correct: M(`G(x) = ${a}x^{${n}}${cs(c2)}`),
        distractors: [M(`G(x) = ${2 * a}x^{${n}}${cs(c)}`), M(`G(x) = ${a}x^{${n + 1}}${cs(c)}`), M(`G(x) = ${a * n}${pw(n - 1)}${cs(c2)}`), M(`G(x) = ${a}x^{${n}} + ${Math.abs(c) === 1 ? '' : Math.abs(c)}x`)],
        steps: [`$f(x) = F'(x) = ${a * n}${pw(n - 1)}$.`, `$G(x) = ${a}x^{${n}}${cs(c2)}$ відрізняється від $F(x)$ лише сталою, тому $G'(x) = ${a * n}${pw(n - 1)} = f(x)$.`],
      };
    }
  },
};

// Тема 24. Правило суми і добутку разом.
const sumProduct: Prototype = {
  id: 'm24-sum-product',
  topic: 'm24',
  title: 'Або одне, або інше: сума і добуток',
  difficulty: 2,
  rule: '«І те, і інше» — множимо кількості; «або так, або інакше» — додаємо кількості способів.',
  trap: 'Не множте все підряд: варіанти, що виключають один одного, додаються.',
  generate(rng) {
    const ctx = rng.pick<{ intro: string; a: [string, string, string]; b: [string, string, string]; c: [string, string, string]; ask: string }>([
      { intro: 'У магазині є', a: ['вид чашок', 'види чашок', 'видів чашок'], b: ['вид блюдець', 'види блюдець', 'видів блюдець'], c: ['вид тарілок', 'види тарілок', 'видів тарілок'], ask: 'Покупець хоче купити або чашку з блюдцем, або лише тарілку. Скільки всього є способів зробити таку покупку?' },
      { intro: 'У меню їдальні', a: ['перша страва', 'перші страви', 'перших страв'], b: ['друга страва', 'другі страви', 'других страв'], c: ['салат', 'салати', 'салатів'], ask: 'Учень бере на обід або першу й другу страви, або лише салат. Скільки всього є варіантів обіду?' },
      { intro: 'У крамниці є', a: ['вид сорочок', 'види сорочок', 'видів сорочок'], b: ['вид краваток', 'види краваток', 'видів краваток'], c: ['вид светрів', 'види светрів', 'видів светрів'], ask: 'Покупець хоче придбати або сорочку з краваткою, або лише светр. Скільки всього є способів?' },
    ]);
    const a = rng.int(2, 9);
    const b = rng.int(2, 9);
    const c = rng.int(2, 12);
    return {
      kind: 'short_answer',
      stem: `${ctx.intro} ${a} ${plural(a, ...ctx.a)}, ${b} ${plural(b, ...ctx.b)} і ${c} ${plural(c, ...ctx.c)}. ${ctx.ask}`,
      value: a * b + c,
      steps: [`Пара «і те, і інше»: $${a} \\cdot ${b} = ${a * b}$ ${plural(a * b, 'спосіб', 'способи', 'способів')}.`, `Друга можливість: $${c}$ ${plural(c, 'спосіб', 'способи', 'способів')}.`, `Або одне, або інше ⇒ додаємо: $${a * b} + ${c} = ${a * b + c}$.`],
    };
  },
};

// Тема 25. Стовпчаста діаграма.
const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
export function barChart(vals: number[], step: number, names: string[] = DAYS): Figure {
  const top = Math.max(...vals) / step + 1;
  const items: (FigItem | FigItem[])[] = [];
  for (let j = 1; j <= top; j++) items.push({ t: 'line', pts: [[0, j], [vals.length * 1.2 + 0.2, j]], faint: true }, label([0, j], String(j * step), [-1, 0], true));
  vals.forEach((v, i) => {
    const x0 = 0.4 + i * 1.2;
    items.push({ t: 'line', pts: [[x0, 0], [x0 + 0.7, 0], [x0 + 0.7, v / step], [x0, v / step]], closed: true, fill: true }, label([x0 + 0.35, 0], names[i], [0, -1], true));
  });
  items.push(seg([0, 0], [vals.length * 1.2 + 0.2, 0]), seg([0, 0], [0, top + 0.3]));
  return fig(...items);
}
const barCount: Prototype = {
  id: 'm25-bar-chart',
  topic: 'm25',
  title: 'Стовпчаста діаграма',
  difficulty: 1,
  rule: 'Висоту кожного стовпчика читаємо по горизонтальних лініях сітки зліва. «Не менше ніж» включає й саме число.',
  trap: '«Не менше ніж 200» — це 200 і більше; «більше ніж 200» — лише більше.',
  generate(rng) {
    for (;;) {
      const k = rng.int(5, 6);
      const step = 50;
      const vals = Array.from({ length: k }, () => rng.int(2, 6) * step);
      const T = rng.int(3, 5) * step;
      const strict = rng.next() < 0.5;
      const days = vals.map((v, i) => [v, DAYS[i]] as const).filter(([v]) => (strict ? v > T : v >= T));
      const total = vals.reduce((s, v) => s + v, 0);
      const askTotal = rng.next() < 0.35;
      if (!askTotal && (days.length === 0 || days.length === k)) continue;
      const read = vals.map((v, i) => `${DAYS[i]} — $${v}$`).join(', ');
      if (askTotal) {
        return {
          kind: 'short_answer',
          stem: `На діаграмі показано кількість відвідувачів музею в кожен із днів тижня. Скільки всього відвідувачів було за ці дні?`,
          value: total,
          figure: barChart(vals, step),
          steps: [`За діаграмою: ${read}.`, `Сума: $${vals.join(' + ')} = ${total}$.`],
        };
      }
      return {
        kind: 'short_answer',
        stem: `На діаграмі показано кількість відвідувачів музею в кожен із днів тижня. У скільки з цих днів відвідувачів було ${strict ? 'більше ніж' : 'не менше ніж'} ${T}?`,
        value: days.length,
        figure: barChart(vals, step),
        steps: [`За діаграмою: ${read}.`, `${strict ? 'Більше ніж' : 'Не менше ніж'} $${T}$: ${days.map(([, d]) => d).join(', ')}\n⇒ $${days.length}$.`],
      };
    }
  },
};

// Тема 28. Сума трьох кутів паралелограма.
const threeAngles: Prototype = {
  id: 'm28-three-angles',
  topic: 'm28',
  title: 'Сума трьох кутів паралелограма',
  difficulty: 2,
  rule: 'Сума всіх кутів паралелограма $360^\\circ$, тому четвертий кут $= 360^\\circ - S$. Сусідні кути в сумі дають $180^\\circ$.',
  trap: 'Четвертий кут може бути і гострим, і тупим — перевірте, чи він більший за $90^\\circ$.',
  generate(rng) {
    const acute = rng.int(4, 17) * 5;
    const missingAcute = rng.next() < 0.5;
    const S = missingAcute ? 360 - acute : 180 + acute;
    const askBig = rng.next() < 0.6;
    const fourth = 360 - S;
    const other = 180 - fourth;
    const ans = askBig ? 180 - acute : acute;
    return {
      kind: 'short_answer',
      stem: `Сума трьох кутів паралелограма дорівнює ${S}°. Визначте градусну міру ${askBig ? 'більшого' : 'меншого'} кута цього паралелограма.`,
      value: ans,
      unit: '°',
      steps: [`Четвертий кут: $360^\\circ - ${S}^\\circ = ${fourth}^\\circ$.`, `Сусідній із ним: $180^\\circ - ${fourth}^\\circ = ${other}^\\circ$.`, `Кути паралелограма — $${Math.min(fourth, other)}^\\circ$ і $${Math.max(fourth, other)}^\\circ$\n⇒ ${askBig ? 'більший' : 'менший'} $${ans}^\\circ$.`],
    };
  },
};

// Тема 33. Відстані в прямокутному паралелепіпеді.
const boxDistances: Prototype = {
  id: 'm33-box-distances',
  topic: 'm33',
  title: 'Відстані в прямокутному паралелепіпеді',
  difficulty: 2,
  rule: 'Відстань від точки до площини чи прямої — довжина перпендикуляра. У прямокутному паралелепіпеді ребра перпендикулярні до граней, тож шукана відстань — ребро або діагональ грані.',
  trap: 'Відстань від вершини до протилежного бічного ребра — це діагональ основи, а не ребро.',
  generate(rng) {
    const triples = pythTriples(30).filter(([p, q]) => p <= 12 && q <= 16);
    const [p, q, h] = rng.pick(triples);
    const [a, b] = rng.next() < 0.5 ? [p, q] : [q, p];
    const c = rng.int(2, 12);
    const kind = rng.pick(['C-ABB1', 'A-CC1', 'planes', 'B1-ADD1', 'D-BB1'] as const);
    const ask = {
      'C-ABB1': [`від точки ${M('C')} до площини ${M('AA_1B_1')}`, b, `$CB \\perp AB$ і $CB \\perp BB_1$ ⇒ $CB$ — перпендикуляр до площини $AA_1B_1$, відстань $= BC = AD = ${b}$.`],
      'A-CC1': [`від точки ${M('A')} до прямої ${M('CC_1')}`, h, `$CC_1 \\perp$ площини основи ⇒ $AC \\perp CC_1$, відстань $= AC = \\sqrt{${a}^2 + ${b}^2} = ${h}$.`],
      planes: [`між площинами ${M('ABC')} і ${M('A_1B_1C_1')}`, c, `Площини основ паралельні, відстань між ними — бічне ребро $AA_1 = ${c}$.`],
      'B1-ADD1': [`від точки ${M('B_1')} до площини ${M('ADD_1')}`, a, `$B_1A_1 \\perp$ грані $ADD_1A_1$ ⇒ відстань $= A_1B_1 = AB = ${a}$.`],
      'D-BB1': [`від точки ${M('D')} до прямої ${M('BB_1')}`, h, `$BB_1 \\perp$ площини основи ⇒ $BD \\perp BB_1$, відстань $= BD = \\sqrt{${a}^2 + ${b}^2} = ${h}$.`],
    }[kind] as [string, number, string];
    const f = boxFig(a, b, c, { a: String(a), b: String(b), c: String(c) });
    // Назви вершин: та сама проєкція, що й у boxFig.
    const k = 3 / Math.max(a, b, c);
    const [X, Y, Z] = [a * k, b * k * 1.4, c * k];
    const V = (i: number, j: number, l: number): P => [i * X + 0.45 * j * Y, l * Z + 0.35 * j * Y];
    const pts = [V(0, 0, 0), V(1, 0, 0), V(1, 1, 0), V(0, 1, 0), V(0, 0, 1), V(1, 0, 1), V(1, 1, 1), V(0, 1, 1)];
    const figure: Figure = { ...f, items: [...f.items, ...names(pts, ['A', 'B', 'C', 'D', 'A₁', 'B₁', 'C₁', 'D₁'])] };
    return {
      kind: 'short_answer',
      stem: `У прямокутному паралелепіпеді ${M('ABCDA_1B_1C_1D_1')} відомо: ${M(`AB = ${a}`)}, ${M(`AD = ${b}`)}, ${M(`AA_1 = ${c}`)} (див. рисунок). Знайдіть відстань ${ask[0]}.`,
      value: ask[1],
      figure,
      steps: [ask[2]],
    };
  },
};

/** Нові типи за темами (додаються до тем в index.ts). */
export const EXTRA_B: Record<string, Prototype[]> = {
  m05: [roundUpDown, tariff],
  m11: [biquadratic],
  m17: [thereBack],
  m18: [threeTerms],
  m19: [shift, linearModel],
  m20: [compare],
  m23: [otherAntiderivative],
  m24: [sumProduct],
  m25: [barCount],
  m28: [threeAngles],
  m33: [boxDistances],
};
