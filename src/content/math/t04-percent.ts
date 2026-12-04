import { num, tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { gcd } from './tex';

const P = (x: number) => `${num(x, 1)} %`;
const UAH = (x: number) => `${num(x)} грн`;

const T = (x: number) => tnum(x);

/**
 * Як порахувати p % від a усно: через 10 %, 5 %, чверть, п'яту частину тощо.
 * Повертає рядки пояснення; останнє число в них — результат.
 */
export function percentShortcut(p: number, a: number): string[] {
  const ten = a / 10;
  const res = (a * p) / 100;
  const tenLine = `$10\\,\\%$ від $${T(a)}$ — це десята частина (кома зсувається на один знак): $${T(ten)}$.`;
  switch (p) {
    case 10:
      return [tenLine];
    case 50:
      return [`$50\\,\\%$ — це половина: $${T(a)} : 2 = ${T(res)}$.`];
    case 25:
      return [`$25\\,\\%$ — це чверть: $${T(a)} : 4 = ${T(res)}$.`];
    case 20:
      return [`$20\\,\\%$ — це п'ята частина: $${T(a)} : 5 = ${T(res)}$.`];
    case 75:
      return [`$75\\,\\% = 100\\,\\% - 25\\,\\%$. Чверть: $${T(a)} : 4 = ${T(a / 4)}$.`, `$${T(a)} - ${T(a / 4)} = ${T(res)}$.`];
    case 5:
      return [tenLine, `$5\\,\\%$ — половина від цього: $${T(ten)} : 2 = ${T(res)}$.`];
    case 15:
      return [tenLine, `$5\\,\\%$ — половина: $${T(ten / 2)}$.`, `$15\\,\\% = 10\\,\\% + 5\\,\\%$: $${T(ten)} + ${T(ten / 2)} = ${T(res)}$.`];
    case 45:
      return [`$50\\,\\%$ — половина: $${T(a / 2)}$; $\\;5\\,\\%$ — половина від $10\\,\\%$: $${T(ten / 2)}$.`, `$45\\,\\% = 50\\,\\% - 5\\,\\%$: $${T(a / 2)} - ${T(ten / 2)} = ${T(res)}$.`];
    case 80:
      return [tenLine, `$80\\,\\% = 8 \\cdot 10\\,\\%$: $${T(ten)} \\cdot 8 = ${T(res)}$.`, `Або $80\\,\\% = 100\\,\\% - 20\\,\\%$: $${T(a)} - ${T(2 * ten)} = ${T(res)}$.`];
    case 90:
      return [tenLine, `$90\\,\\% = 100\\,\\% - 10\\,\\%$: $${T(a)} - ${T(ten)} = ${T(res)}$.`];
    default:
      if (p % 10 === 0) return [tenLine, `$${p}\\,\\% = ${p / 10} \\cdot 10\\,\\%$: $${T(ten)} \\cdot ${p / 10} = ${T(res)}$.`];
      return [];
  }
}

/** Скоротити дріб part/whole і довести знаменник до 100. */
function fractionPercent(part: number, whole: number, p: number): string[] {
  const g = gcd(part, whole);
  const m = part / g;
  const n = whole / g;
  // Прийом корисний лише для «впізнаваних» дробів: половини, чверті, п'ятої, десятої частини.
  if (![2, 4, 5, 10].includes(n)) return [];
  return [`Скороти дріб: $\\dfrac{${T(part)}}{${T(whole)}} = \\dfrac{${m}}{${n}}$, а далі доведи знаменник до 100: $\\dfrac{${m}}{${n}} = \\dfrac{${m * (100 / n)}}{100} = ${p}\\,\\%$.`];
}

/** Ціле за відомими q % (q кратне 5): спершу 5 % або 10 % чи 25 %, потім множимо. */
function wholeShortcut(q: number, part: number): string[] {
  const whole = (part * 100) / q;
  const unit = q % 50 === 0 ? 50 : q % 25 === 0 ? 25 : q % 10 === 0 ? 10 : 5;
  const k = q / unit;
  const u = part / k;
  const first = k === 1 ? `$${T(part)}$ — це $${unit}\\,\\%$.` : `$${q}\\,\\% = ${k} \\cdot ${unit}\\,\\%$, тож $${unit}\\,\\% = ${T(part)} : ${k} = ${T(u)}$.`;
  return [first, `$100\\,\\% = ${100 / unit} \\cdot ${unit}\\,\\%$: $${T(u)} \\cdot ${100 / unit} = ${T(whole)}$.`];
}

const percentOf: Prototype = {
  id: 'm04-percent-of',
  topic: 'm04',
  title: 'Відсоток від числа',
  difficulty: 1,
  rule: '$p\\,\\%$ від числа $a$ дорівнює $a \\cdot \\dfrac{p}{100}$',
  trap: 'Не діли на відсоток і не забувай поділити на 100.',
  generate(rng) {
    const p = rng.pick([5, 10, 15, 20, 25, 30, 40, 45, 60, 75, 80]);
    // Іноді «незручне» число на зразок 1125: 10 % від нього дробове, і саме тут прийом найкорисніший.
    const a = rng.next() < 0.5 ? 20 * rng.int(3, 100) : 20 * rng.int(10, 100) + 5 * rng.pick([1, 3]);
    const ans = (a * p) / 100;
    return {
      kind: 'single_choice',
      stem: `Обчисліть ${p} % від числа ${num(a)}.`,
      correct: num(ans),
      distractors: [num(a / p), num((a * p) / 10), num(a - ans), num(ans * 2), num(ans / 2), num(a + ans)],
      steps: [
        `${p} % — це $\\dfrac{${p}}{100} = ${tnum(p / 100)}$.`,
        `$${tnum(a)} \\cdot ${tnum(p / 100)} = ${tnum(ans)}$.`,
      ],
      shortcut: percentShortcut(p, a),
    };
  },
};

const swapPercent: Prototype = {
  id: 'm04-swap',
  topic: 'm04',
  title: 'Відсоток від числа: поміняй місцями',
  difficulty: 1,
  rule: '$a\\,\\%$ від $b$ дорівнює $b\\,\\%$ від $a$, бо обидва дорівнюють $\\dfrac{a \\cdot b}{100}$',
  trap: 'Не діли на відсоток: $36\\,\\%$ від $25$ — це не $25 : 36$.',
  generate(rng) {
    // b — «зручне» число (25, 50, 20, 75, 10), p — «незручний» відсоток. Відповідь ціла або з однією цифрою після коми.
    const b = rng.pick([25, 50, 20, 75, 10, 25, 50]);
    const step = b === 25 || b === 75 ? 4 : b === 50 ? 2 : b === 20 ? 5 : 1;
    const p = step * rng.int(Math.ceil(11 / step), Math.floor(98 / step));
    const ans = (p * b) / 100;
    const how: Record<number, string> = {
      25: `$25\\,\\%$ — це чверть: $${p} : 4 = ${ans}$`,
      50: `$50\\,\\%$ — це половина: $${p} : 2 = ${ans}$`,
      20: `$20\\,\\%$ — це п'ята частина: $${p} : 5 = ${ans}$`,
      75: `$75\\,\\%$ — це три чверті: $${p} : 4 \\cdot 3 = ${p / 4} \\cdot 3 = ${ans}$`,
      10: `$10\\,\\%$ — це десята частина: $${p} : 10 = ${tnum(ans)}$`,
    };
    return {
      kind: 'single_choice',
      stem: `Обчисліть ${p} % від числа ${b}.`,
      correct: num(ans),
      distractors: [num(ans * 10), num(ans / 10), num(b - ans), num(p - b), num(b / p, 2), num(ans + b / 10), num(ans * 2)],
      steps: [`$${p}\\,\\% = ${tnum(p / 100)}$.`, `$${b} \\cdot ${tnum(p / 100)} = ${tnum(ans)}$.`],
      shortcut: [`Поміняй числа місцями: ${p} % від ${b} = ${b} % від ${p}.`, `${how[b]}.`],
    };
  },
};

const wholeByPart: Prototype = {
  id: 'm04-whole-by-part',
  topic: 'm04',
  title: 'Число за його відсотком',
  difficulty: 1,
  rule: 'Якщо $p\\,\\%$ числа дорівнюють $b$, то число $= b : \\dfrac{p}{100}$',
  trap: 'Тут шукаємо ціле, тому ділимо, а не множимо.',
  generate(rng) {
    const p = rng.pick([10, 15, 20, 25, 30, 40, 50, 60, 75]);
    const whole = 20 * rng.int(3, 60);
    const part = (whole * p) / 100;
    return {
      kind: 'single_choice',
      stem: `${p} % деякого числа дорівнюють ${num(part)}. Знайдіть це число.`,
      correct: num(whole),
      distractors: [num((part * p) / 100), num(part + p), num(part * (1 + p / 100)), num(whole / 2), num(whole + part), num(part * 10)],
      steps: [
        `${p} % — це $${tnum(p / 100)}$ частини числа.`,
        `Шукаємо ціле: $${tnum(part)} : ${tnum(p / 100)} = ${tnum(whole)}$.`,
        `Перевірка: $${tnum(whole)} \\cdot ${tnum(p / 100)} = ${tnum(part)}$ ✓`,
      ],
      shortcut: wholeShortcut(p, part),
    };
  },
};

const whatPercent: Prototype = {
  id: 'm04-what-percent',
  topic: 'm04',
  title: 'Скільки відсотків становить число',
  difficulty: 1,
  rule: '$a$ від $b$ у відсотках: $\\dfrac{a}{b} \\cdot 100\\,\\%$',
  trap: 'Ділимо частину на ціле, а не навпаки.',
  generate(rng) {
    const p = rng.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 65, 75, 80]);
    const b = 20 * rng.int(2, 40);
    const a = (b * p) / 100;
    return {
      kind: 'single_choice',
      stem: `Скільки відсотків становить число ${num(a)} від числа ${num(b)}?`,
      correct: P(p),
      distractors: [P((b / a) * 100), P(100 - p), P(a), P(p / 10), P(p * 2), P(p + 5)],
      steps: [`Ділимо частину на ціле: $\\dfrac{${tnum(a)}}{${tnum(b)}} = ${tnum(p / 100)}$.`, `$${tnum(p / 100)} \\cdot 100\\,\\% = ${p}\\,\\%$.`],
      shortcut: fractionPercent(a, b, p),
    };
  },
};

const priceChange: Prototype = {
  id: 'm04-price-change',
  topic: 'm04',
  title: 'Нова ціна після зміни на p %',
  difficulty: 1,
  rule: 'Після підвищення на $p\\,\\%$: $a \\cdot \\left(1 + \\dfrac{p}{100}\\right)$; після зниження: $a \\cdot \\left(1 - \\dfrac{p}{100}\\right)$',
  trap: 'Відсотки — це не гривні: 10 % від 800 грн — це 80 грн, а не 10 грн.',
  generate(rng) {
    const item = rng.pick(['навушників', 'рюкзака', 'кросівок', 'книжки', 'велосипеда', 'чайника']);
    const a = 100 * rng.int(2, 60);
    const p = rng.pick([5, 10, 15, 20, 25, 30, 40]);
    const up = rng.next() < 0.5;
    const k = up ? 1 + p / 100 : 1 - p / 100;
    const ans = a * k;
    const change = (a * p) / 100;
    return {
      kind: 'single_choice',
      stem: `Ціна ${item} була ${UAH(a)}. Її ${up ? 'підвищили' : 'знизили'} на ${p} %. Якою стала ціна?`,
      correct: UAH(ans),
      distractors: [UAH(up ? a + p : a - p), UAH(up ? a - change : a + change), UAH(change), UAH(up ? a + 10 * change : a - change / 2), UAH(up ? a + 2 * change : a - 2 * change)],
      steps: [
        `${up ? 'Після підвищення' : 'Після зниження'} ціна становить $100\\,\\% ${up ? '+' : '-'} ${p}\\,\\% = ${100 + (up ? p : -p)}\\,\\%$ від початкової, тобто множимо на $${tnum(k)}$.`,
        `$${tnum(a)} \\cdot ${tnum(k)} = ${tnum(ans)}$ грн.`,
      ],
      shortcut: [...percentShortcut(p, a), `Отже, ціна ${up ? 'зросла' : 'знизилася'} на $${tnum(change)}$ грн: $${tnum(a)} ${up ? '+' : '-'} ${tnum(change)} = ${tnum(ans)}$ грн.`],
    };
  },
};

const changePercent: Prototype = {
  id: 'm04-change-percent',
  topic: 'm04',
  title: 'На скільки відсотків змінилася величина',
  difficulty: 2,
  rule: 'Зміна у відсотках $= \\dfrac{\\text{нове} - \\text{старе}}{\\text{старе}} \\cdot 100\\,\\%$',
  trap: 'Ділимо на СТАРЕ значення, а не на нове.',
  generate(rng) {
    const p = rng.pick([10, 20, 25, 40, 50, 60]);
    const up = rng.next() < 0.5;
    const a = 100 * rng.int(2, 30);
    const b = a * (up ? 1 + p / 100 : 1 - p / 100);
    const diff = Math.abs(b - a);
    return {
      kind: 'single_choice',
      stem: `Ціна квитка ${up ? 'зросла' : 'знизилася'} з ${UAH(a)} до ${UAH(b)}. На скільки відсотків ${up ? 'зросла' : 'знизилася'} ціна?`,
      correct: P(p),
      distractors: [P((diff / b) * 100), P(100 - p), P(p / 2), P(p * 2), P(p + 5), P(p - 5)],
      steps: [
        `Ціна змінилася на $${tnum(diff)}$ грн.`,
        `Порівнюємо зі СТАРОЮ ціною: $\\dfrac{${tnum(diff)}}{${tnum(a)}} = ${tnum(p / 100)} = ${p}\\,\\%$.`,
      ],
      shortcut: fractionPercent(diff, a, p),
    };
  },
};

const successive: Prototype = {
  id: 'm04-successive',
  topic: 'm04',
  title: 'Дві зміни поспіль',
  difficulty: 2,
  rule: 'Кожна зміна множить ціну на свій коефіцієнт: $a \\cdot \\left(1 + \\dfrac{p}{100}\\right)\\left(1 - \\dfrac{p}{100}\\right)$',
  trap: 'Друга зміна рахується від уже зміненої ціни, тому +p % і −p % не дають нуль.',
  generate(rng) {
    const p = rng.pick([10, 20, 30, 40, 50]);
    const upFirst = rng.next() < 0.5;
    const net = (p * p) / 100;
    const k1 = upFirst ? 1 + p / 100 : 1 - p / 100;
    const k2 = upFirst ? 1 - p / 100 : 1 + p / 100;
    const result = Number((k1 * k2).toFixed(4));
    return {
      kind: 'single_choice',
      stem: `Ціну товару спочатку ${upFirst ? 'підвищили' : 'знизили'} на ${p} %, а потім ${upFirst ? 'знизили' : 'підвищили'} на ${p} %. Як змінилася ціна порівняно з початковою?`,
      correct: `знизилася на ${P(net)}`,
      distractors: ['не змінилася', `підвищилася на ${P(net)}`, `знизилася на ${P(p)}`, `знизилася на ${P(2 * p)}`, `знизилася на ${P(net / 2)}`],
      steps: [
        `Множимо коефіцієнти: $${tnum(k1)} \\cdot ${tnum(k2)} = ${tnum(result, 4)}$.`,
        `Отже, нова ціна — ${num(result * 100, 2)} % від початкової, тобто на ${P(net)} менша.`,
      ],
      shortcut: [`Після «$+p\\,\\%$, потім $-p\\,\\%$» (у будь-якому порядку) ціна завжди падає на $\\dfrac{p^2}{100}\\,\\%$: $\\dfrac{${p}^2}{100} = ${tnum(net)}\\,\\%$.`],
    };
  },
};

const ratio: Prototype = {
  id: 'm04-ratio',
  topic: 'm04',
  title: 'Поділ у заданому відношенні',
  difficulty: 1,
  rule: 'Якщо величини відносяться як $a : b$, то одна частина $= \\dfrac{\\text{усього}}{a + b}$',
  trap: 'Ділимо на суму частин $a + b$, а не на одне з чисел.',
  generate(rng) {
    const pairs = [[2, 3], [3, 4], [1, 4], [3, 5], [2, 5], [4, 5], [5, 7], [1, 3], [7, 3]] as const;
    const [a, b] = rng.pick(pairs);
    const k = rng.int(2, 12);
    const total = (a + b) * k;
    const askFirst = rng.next() < 0.5;
    const ans = (askFirst ? a : b) * k;
    const other = (askFirst ? b : a) * k;
    const [x, y] = rng.pick([['хлопців', 'дівчат'], ['яблук', 'груш'], ['столів', 'стільців']] as const);
    return {
      kind: 'single_choice',
      stem: `Кількість ${x} відноситься до кількості ${y} як ${a} : ${b}. Разом їх ${total}. Скільки ${askFirst ? x : y}?`,
      correct: num(ans),
      distractors: [num(other), num(total / (askFirst ? a : b)), num(k), num(total - k), num(ans + k), num(ans - k)],
      steps: [
        `Усього частин: $${a} + ${b} = ${a + b}$.`,
        `Одна частина: $${total} : ${a + b} = ${k}$.`,
        `${askFirst ? x[0].toUpperCase() + x.slice(1) : y[0].toUpperCase() + y.slice(1)}: $${askFirst ? a : b} \\cdot ${k} = ${ans}$.`,
      ],
    };
  },
};

const proportion: Prototype = {
  id: 'm04-proportion',
  topic: 'm04',
  title: 'Невідомий член пропорції',
  difficulty: 1,
  rule: 'У пропорції $x : b = c : d$ добуток крайніх дорівнює добутку середніх: $x \\cdot d = b \\cdot c$',
  generate(rng) {
    const x = rng.int(2, 15);
    const b = rng.int(2, 12);
    const m = rng.int(2, 6);
    const c = x * m;
    const d = b * m;
    return {
      kind: 'single_choice',
      stem: `Знайдіть $x$ із пропорції $x : ${b} = ${c} : ${d}$.`,
      correct: num(x),
      distractors: [num((b * d) / c, 2), num((c * d) / b, 2), num(c + b - d), num(x + 1), num(x * m), num(d - c)],
      steps: [`Добуток крайніх = добутку середніх: $${d}x = ${b} \\cdot ${c} = ${b * c}$.`, `$x = ${b * c} : ${d} = ${x}$.`],
    };
  },
};

const compound: Prototype = {
  id: 'm04-compound',
  topic: 'm04',
  title: 'Складні відсотки (депозит)',
  difficulty: 2,
  rule: 'Через $n$ років сума на депозиті: $S = S_0 \\cdot \\left(1 + \\dfrac{r}{100}\\right)^n$',
  trap: 'Відсотки другого року нараховуються вже на більшу суму.',
  generate(rng) {
    const s0 = rng.pick([2000, 4000, 5000, 8000, 10000, 20000]);
    const r = rng.pick([5, 10, 20]);
    const s = Number((s0 * (1 + r / 100) ** 2).toFixed(2));
    return {
      kind: 'short_answer',
      stem: `На депозит поклали ${UAH(s0)} під ${r} % річних. Відсотки щороку додаються до вкладу. Скільки гривень буде на рахунку через 2 роки?`,
      value: s,
      unit: 'грн',
      steps: [
        `Щороку сума множиться на $${tnum(1 + r / 100)}$.`,
        `$${tnum(s0)} \\cdot ${tnum(1 + r / 100)}^2 = ${tnum(s0)} \\cdot ${tnum((1 + r / 100) ** 2, 4)} = ${tnum(s)}$.`,
      ],
      shortcut: (() => {
        const s1 = (s0 * (100 + r)) / 100;
        const i1 = (s0 * r) / 100;
        const i2 = (s1 * r) / 100;
        return [
          `Рахуй рік за роком через $10\\,\\%$ (кома на один знак)${r === 5 ? ' і половину від них' : r === 20 ? ' і подвоєння' : ''}.`,
          `1-й рік: $${r}\\,\\%$ від $${tnum(s0)}$ — це $${tnum(i1)}$, на рахунку $${tnum(s1)}$.`,
          `2-й рік: $${r}\\,\\%$ від $${tnum(s1)}$ — це $${tnum(i2)}$, на рахунку $${tnum(s1 + i2)}$ грн.`,
        ];
      })(),
    };
  },
};

const mixture: Prototype = {
  id: 'm04-mixture',
  topic: 'm04',
  title: 'Змішування розчинів',
  difficulty: 3,
  rule: 'Концентрація суміші $= \\dfrac{\\text{уся сіль}}{\\text{уся маса}} \\cdot 100\\,\\%$',
  trap: 'Не можна просто взяти середнє концентрацій, якщо маси різні.',
  generate(rng) {
    for (;;) {
      const m1 = 100 * rng.int(1, 5);
      const m2 = 100 * rng.int(1, 5);
      const c1 = rng.pick([5, 10, 15, 20, 25, 30]);
      const c2 = rng.pick([10, 20, 25, 30, 40, 50]);
      if (c1 === c2) continue;
      const salt = (m1 * c1 + m2 * c2) / 100;
      const c = (salt / (m1 + m2)) * 100;
      if (Math.abs(c * 10 - Math.round(c * 10)) > 1e-9) continue;
      return {
        kind: 'short_answer',
        stem: `Змішали ${m1} г розчину з концентрацією солі ${c1} % і ${m2} г розчину з концентрацією ${c2} %. Визначте концентрацію солі (у відсотках) в отриманій суміші.`,
        value: Number(c.toFixed(1)),
        unit: '%',
        steps: [
          `Сіль у першому розчині: $${m1} \\cdot ${tnum(c1 / 100)} = ${tnum((m1 * c1) / 100)}$ г, у другому: $${m2} \\cdot ${tnum(c2 / 100)} = ${tnum((m2 * c2) / 100)}$ г.`,
          `Усього солі $${tnum(salt)}$ г, маса суміші $${m1 + m2}$ г.`,
          `$\\dfrac{${tnum(salt)}}{${m1 + m2}} = ${tnum(c / 100, 3)} = ${tnum(c, 1)}\\,\\%$.`,
        ],
      };
    }
  },
};

const originalPrice: Prototype = {
  id: 'm04-original-price',
  topic: 'm04',
  title: 'Ціна до знижки',
  difficulty: 2,
  rule: 'Якщо після знижки на $p\\,\\%$ ціна $b$, то початкова ціна $= b : \\left(1 - \\dfrac{p}{100}\\right)$',
  trap: 'Не додавай p % до нової ціни: знижку рахували від старої.',
  generate(rng) {
    const p = rng.pick([10, 20, 25, 30, 40, 50]);
    const a = 100 * rng.int(3, 40);
    const b = (a * (100 - p)) / 100;
    return {
      kind: 'short_answer',
      stem: `Після знижки на ${p} % куртка коштує ${UAH(b)}. Скільки гривень коштувала куртка до знижки?`,
      value: a,
      unit: 'грн',
      steps: [
        `Після знижки залишилося $100\\,\\% - ${p}\\,\\% = ${100 - p}\\,\\%$ ціни, тобто $${tnum((100 - p) / 100)}$.`,
        `$${tnum(b)} : ${tnum((100 - p) / 100)} = ${tnum(a)}$ грн.`,
      ],
      shortcut: [`Нова ціна — це $${100 - p}\\,\\%$ старої.`, ...wholeShortcut(100 - p, b)],
    };
  },
};

const growthPercent: Prototype = {
  id: 'm04-growth-percent',
  topic: 'm04',
  title: 'Відсоток зростання (коротка відповідь)',
  difficulty: 2,
  rule: 'Зміна у відсотках $= \\dfrac{\\text{нове} - \\text{старе}}{\\text{старе}} \\cdot 100\\,\\%$',
  trap: 'Ділимо на старе значення.',
  generate(rng) {
    const p = rng.pick([5, 10, 12, 15, 20, 25, 30, 35, 40]);
    const a = 100 * rng.int(2, 9);
    const b = (a * (100 + p)) / 100;
    return {
      kind: 'short_answer',
      stem: `Кількість учнів школи зросла з ${a} до ${b}. На скільки відсотків збільшилася кількість учнів?`,
      value: p,
      unit: '%',
      steps: [`Приріст: $${b} - ${a} = ${b - a}$.`, `$\\dfrac{${b - a}}{${a}} = ${tnum(p / 100)} = ${p}\\,\\%$.`],
      shortcut: [`Знайди $1\\,\\%$ від старого значення: $${a} : 100 = ${tnum(a / 100)}$. Приріст $${b - a}$ — це $${b - a} : ${tnum(a / 100)} = ${p}$ таких відсотків.`],
    };
  },
};

const remainder: Prototype = {
  id: 'm04-remainder',
  topic: 'm04',
  title: 'Решта у відсотках',
  difficulty: 1,
  rule: 'Якщо одна частина — $p\\,\\%$, то решта — $(100 - p)\\,\\%$',
  generate(rng) {
    const p = rng.pick([20, 25, 40, 60, 75, 80]);
    const n = rng.pick([20, 24, 25, 28, 30, 32, 36, 40].filter((x) => (x * p) % 100 === 0));
    const girls = (n * (100 - p)) / 100;
    return {
      kind: 'short_answer',
      stem: `У класі ${n} учнів, ${p} % із них — хлопці. Скільки в класі дівчат?`,
      value: girls,
      steps: [`Дівчата становлять $100\\,\\% - ${p}\\,\\% = ${100 - p}\\,\\%$.`, `$${n} \\cdot ${tnum((100 - p) / 100)} = ${girls}$.`],
    };
  },
};

export const topic04: Topic = {
  id: 'm04',
  subject: 'math',
  number: 4,
  title: 'Відношення, пропорції, відсотки',
  summary: [
    'Відсоток — це сота частина числа: $1\\,\\% = 0{,}01$. Щоб перевести відсотки в число, ділимо на 100: $15\\,\\% = 0{,}15$.',
    'Три головні задачі: знайти відсоток від числа (множимо), знайти число за його відсотком (ділимо) і знайти, скільки відсотків одне число становить від іншого (ділимо частину на ціле).',
    'Зміну ціни зручно рахувати множенням: +20 % — множимо на $1{,}2$, −20 % — множимо на $0{,}8$. Кілька змін поспіль — множимо коефіцієнти.',
    'Відношення $a : b$ означає, що ціле складається з $a + b$ однакових частин.',
    'Відсотки зручно рахувати усно: $10\\,\\%$ — це десята частина числа, $25\\,\\%$ — чверть, $50\\,\\%$ — половина. Прийоми з прикладами — у розділі «Лайфхаки» нижче.',
  ],
  formulas: [
    { name: 'Відсоток від числа', tex: 'a \\cdot \\dfrac{p}{100}' },
    { name: 'Число за відсотком', tex: 'b : \\dfrac{p}{100}' },
    { name: 'Скільки відсотків', tex: '\\dfrac{a}{b} \\cdot 100\\,\\%' },
    { name: 'Зміна на p %', tex: 'a \\cdot \\left(1 \\pm \\dfrac{p}{100}\\right)' },
    { name: 'Складні відсотки', tex: 'S_0 \\cdot \\left(1 + \\dfrac{r}{100}\\right)^n' },
    { name: 'Пропорція', tex: 'a : b = c : d \\;\\Rightarrow\\; ad = bc' },
  ],
  prototypes: [percentOf, swapPercent, wholeByPart, whatPercent, remainder, proportion, ratio, priceChange, changePercent, originalPrice, growthPercent, successive, compound, mixture],
};
