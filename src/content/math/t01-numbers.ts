import { num } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { frac, gcd, M } from './tex';

const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

/** НСК перебором кратних більшого числа — якщо до відповіді не більше 6 кроків. */
function multiplesHint(a: number, b: number, L: number): string[] | undefined {
  const big = Math.max(a, b);
  const small = Math.min(a, b);
  const k = L / big;
  if (k > 6) return undefined;
  const list = Array.from({ length: k }, (_, i) => big * (i + 1));
  return [`Перебирай кратні більшого числа: $${list.join(',\\ ')}$. Перше, що ділиться на $${small}$, — це $${L}$.`];
}

/** Пара чисел a = g·x, b = g·y з НСД рівно g. */
function pair(rng: { int(a: number, b: number): number }) {
  for (;;) {
    const g = rng.int(2, 12);
    const x = rng.int(2, 9);
    const y = rng.int(2, 9);
    if (x === y || gcd(x, y) !== 1) continue;
    return { g, a: g * x, b: g * y, x, y };
  }
}

const gcdP: Prototype = {
  id: 'm01-gcd',
  topic: 'm01',
  title: 'Найбільший спільний дільник',
  difficulty: 1,
  rule: 'НСД — найбільше число, на яке діляться обидва числа. Розкладіть числа на прості множники і візьміть спільні множники з найменшими степенями.',
  trap: 'Не плутайте НСД (дільник, не більший за менше число) з НСК (кратне, не менше за більше число).',
  generate(rng) {
    const { g, a, b, x, y } = pair(rng);
    return {
      kind: 'single_choice',
      stem: `Знайдіть найбільший спільний дільник чисел ${a} і ${b}.`,
      correct: num(g),
      distractors: [num(lcm(a, b)), num(a * b), num(2 * g), num(x * y), num(g === 2 ? 4 : g / 2), num(Math.min(a, b)), num(1)],
      steps: [`$${a} = ${g} \\cdot ${x}$, $${b} = ${g} \\cdot ${y}$, а числа $${x}$ і $${y}$ не мають спільних дільників, крім 1.`, `НСД$(${a};\\ ${b}) = ${g}$.`],
      shortcut: [
        `НСД ділить і різницю чисел: $${Math.max(a, b)} - ${Math.min(a, b)} = ${Math.abs(a - b)}$. Тож НСД — один із дільників числа $${Math.abs(a - b)}$.`,
        `Перевіряй дільники $${Math.abs(a - b)}$ від найбільшого: перший, на який діляться і $${a}$, і $${b}$, — це $${g}$.`,
      ],
    };
  },
};

const lcmP: Prototype = {
  id: 'm01-lcm',
  topic: 'm01',
  title: 'Найменше спільне кратне',
  difficulty: 2,
  rule: 'НСК$(a;\\ b) = \\dfrac{a \\cdot b}{\\text{НСД}(a;\\ b)}$ — найменше число, яке ділиться і на $a$, і на $b$.',
  trap: 'Добуток $a \\cdot b$ — спільне кратне, але не обов\'язково найменше.',
  generate(rng) {
    const { g, a, b } = pair(rng);
    const L = lcm(a, b);
    if (L <= 120 && rng.next() < 0.6) {
      return {
        kind: 'short_answer',
        stem: `Від зупинки одночасно відправилися два автобуси. Перший повертається на неї кожні ${a} хв, другий — кожні ${b} хв. Через скільки хвилин вони знову вперше зустрінуться на цій зупинці?`,
        value: L,
        unit: 'хв',
        steps: [`Шукаємо найменше число, що ділиться і на ${a}, і на ${b}: це НСК.`, `НСД$(${a};\\ ${b}) = ${g}$, тому НСК $= \\dfrac{${a} \\cdot ${b}}{${g}} = ${L}$ хв.`],
        shortcut: multiplesHint(a, b, L),
      };
    }
    return {
      kind: 'short_answer',
      stem: `Знайдіть найменше спільне кратне чисел ${a} і ${b}.`,
      value: L,
      steps: [`НСД$(${a};\\ ${b}) = ${g}$.`, `НСК $= \\dfrac{${a} \\cdot ${b}}{${g}} = \\dfrac{${a * b}}{${g}} = ${L}$.`],
      shortcut: multiplesHint(a, b, L),
    };
  },
};

const DIV_RULES: Record<number, string> = {
  3: 'на 3 — якщо сума цифр ділиться на 3',
  9: 'на 9 — якщо сума цифр ділиться на 9',
  4: 'на 4 — якщо число з двох останніх цифр ділиться на 4',
  6: 'на 6 — якщо число парне і ділиться на 3',
  5: 'на 5 — якщо остання цифра 0 або 5',
  12: 'на 12 — якщо число ділиться і на 3, і на 4',
  15: 'на 15 — якщо число ділиться і на 3, і на 5',
  18: 'на 18 — якщо число парне і ділиться на 9',
};

const digitSum = (x: number) => String(x).split('').reduce((s, c) => s + Number(c), 0);

function explain(x: number, d: number): string {
  const ds = `сума цифр $${String(x).split('').join(' + ')} = ${digitSum(x)}$`;
  const last2 = `дві останні цифри утворюють $${x % 100}$`;
  switch (d) {
    case 4:
      return `У числа ${x} ${last2}.`;
    case 5:
      return `Остання цифра числа ${x} — ${x % 10}.`;
    case 12:
      return `У числа ${x} ${ds}, ${last2}.`;
    case 15:
      return `У числа ${x} ${ds}, остання цифра ${x % 10}.`;
    default:
      return `У числа ${x} ${ds}${d === 6 || d === 18 ? `, остання цифра ${x % 10}` : ''}.`;
  }
}

const divisibility: Prototype = {
  id: 'm01-divisibility',
  topic: 'm01',
  title: 'Ознаки подільності',
  difficulty: 1,
  rule: 'Ділиться на 2 — остання цифра парна; на 5 — остання цифра 0 або 5; на 3 (на 9) — сума цифр ділиться на 3 (на 9); на 4 — дві останні цифри утворюють число, кратне 4.',
  generate(rng) {
    const d = rng.pick([3, 4, 5, 6, 9, 12, 15, 18] as const);
    const negate = rng.next() < 0.35;
    const multiple = () => d * rng.int(Math.ceil(1000 / d), Math.floor(9999 / d));
    const nonMultiple = () => {
      // Часто «майже кратне», щоб не вгадувалося з першого погляду.
      for (;;) {
        const x = multiple() + rng.pick([1, 2, 3, 10, 20, 30] as const);
        if (x % d !== 0 && x <= 9999) return x;
      }
    };
    const answer = negate ? nonMultiple() : multiple();
    const others: string[] = [];
    while (others.length < 6) {
      const x = negate ? multiple() : nonMultiple();
      if (x !== answer && !others.includes(num(x))) others.push(num(x));
    }
    return {
      kind: 'single_choice',
      stem: negate ? `Яке з наведених чисел НЕ ділиться на ${d} без остачі?` : `Яке з наведених чисел ділиться на ${d} без остачі?`,
      correct: num(answer),
      distractors: others,
      steps: [`Ознака подільності ${DIV_RULES[d]}.`, explain(answer, d), negate ? `Отже, ${answer} не ділиться на ${d}, а решта чисел — діляться.` : `Отже, ${answer} ділиться на ${d}, а решта чисел — ні.`],
    };
  },
};

const fractions: Prototype = {
  id: 'm01-fractions',
  topic: 'm01',
  title: 'Дії зі звичайними дробами',
  difficulty: 2,
  rule: 'Щоб додати дроби, зведіть їх до спільного знаменника: $\\dfrac{a}{b} + \\dfrac{c}{d} = \\dfrac{ad + bc}{bd}$.',
  trap: 'Чисельники з чисельниками і знаменники зі знаменниками не додають: $\\dfrac{1}{2} + \\dfrac{1}{3} \\ne \\dfrac{2}{5}$.',
  generate(rng) {
    for (;;) {
      const b = rng.int(2, 9);
      const d = rng.int(2, 9);
      const a = rng.int(1, b - 1);
      const c = rng.int(1, d - 1);
      if (b === d || gcd(a, b) !== 1 || gcd(c, d) !== 1) continue;
      const minus = rng.next() < 0.4;
      const p = minus ? a * d - c * b : a * d + c * b;
      const q = b * d;
      if (p === 0) continue;
      const op = minus ? '-' : '+';
      return {
        kind: 'single_choice',
        stem: `Обчисліть ${M(`\\dfrac{${a}}{${b}} ${op} \\dfrac{${c}}{${d}}`)}.`,
        correct: M(frac(p, q)),
        distractors: [
          M(frac(minus ? a - c : a + c, minus ? Math.abs(b - d) || 1 : b + d)),
          M(frac(minus ? a - c : a + c, q)),
          M(frac(minus ? a * d + c * b : a * d - c * b, q)),
          M(frac(a * c, q)),
          M(frac(p + 1, q)),
          M(frac(p, q + 1)),
        ],
        steps: [`Спільний знаменник $${q}$: $\\dfrac{${a * d}}{${q}} ${op} \\dfrac{${c * b}}{${q}} = \\dfrac{${p}}{${q}}$.`, `$\\dfrac{${p}}{${q}} = ${frac(p, q)}$.`],
      };
    }
  },
};

const order: Prototype = {
  id: 'm01-order',
  topic: 'm01',
  title: 'Порядок дій',
  difficulty: 1,
  rule: 'Спершу дії в дужках, потім множення і ділення (зліва направо), потім додавання і віднімання.',
  trap: 'Множення виконується раніше за додавання, навіть якщо стоїть правіше.',
  generate(rng) {
    const b = rng.int(2, 9);
    const c = rng.int(2, 9);
    const q = rng.int(2, 9);
    const d = rng.int(2, 6);
    const e = c * d;
    const a = rng.int(b * q + 1, b * q + 40);
    const v = a - b * q + e / d;
    const p = b * q;
    return {
      kind: 'short_answer',
      stem: `Обчисліть значення виразу ${M(`${a} - ${b} \\cdot ${q} + ${e} : ${d}`)}.`,
      value: v,
      steps: [`Множення і ділення: $${b} \\cdot ${q} = ${p}$, $${e} : ${d} = ${c}$.`, `$${a} - ${p} + ${c} = ${v}$.`],
    };
  },
};

export const topic01: Topic = {
  id: 'm01',
  subject: 'math',
  number: 1,
  title: 'Дійсні числа, подільність, НСД і НСК',
  summary: [
    'Натуральні числа $1, 2, 3, \\ldots$; цілі — ще й нуль і від\'ємні; раціональні — дроби $\\dfrac{m}{n}$; разом з ірраціональними ($\\sqrt{2}$, $\\pi$) вони утворюють дійсні числа.',
    'Ознаки подільності: на 2 — парна остання цифра; на 5 — остання цифра 0 або 5; на 3 і на 9 — сума цифр ділиться на 3 (на 9); на 4 — число з двох останніх цифр ділиться на 4.',
    'НСД — найбільший спільний дільник, НСК — найменше спільне кратне. Для двох чисел: $\\text{НСД} \\cdot \\text{НСК} = a \\cdot b$.',
  ],
  formulas: [
    { name: 'Зв\'язок НСД і НСК', tex: '\\text{НСД}(a;\\,b) \\cdot \\text{НСК}(a;\\,b) = a \\cdot b' },
    { name: 'Додавання дробів', tex: '\\dfrac{a}{b} + \\dfrac{c}{d} = \\dfrac{ad + bc}{bd}' },
    { name: 'Множення дробів', tex: '\\dfrac{a}{b} \\cdot \\dfrac{c}{d} = \\dfrac{ac}{bd}' },
    { name: 'Ділення дробів', tex: '\\dfrac{a}{b} : \\dfrac{c}{d} = \\dfrac{a}{b} \\cdot \\dfrac{d}{c}' },
  ],
  prototypes: [order, divisibility, gcdP, lcmP, fractions],
};
