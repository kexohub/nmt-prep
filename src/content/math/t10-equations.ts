import { num, tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';

const M = (tex: string) => `$${tex}$`;

/** Член з коефіцієнтом: 1·x → x, −1·x → −x. */
function term(c: number, v: string, first = false): string {
  if (c === 0) return '';
  const sign = c < 0 ? '-' : first ? '' : '+';
  const abs = Math.abs(c);
  return `${sign} ${abs === 1 && v ? '' : abs}${v}`.trim();
}
/** Многочлен із пар [коефіцієнт, змінна]: [[1,'x^2'],[-5,'x'],[6,'']] → x^2 - 5x + 6. */
function poly(parts: [number, string][]): string {
  const out: string[] = [];
  for (const [c, v] of parts) {
    if (c === 0) continue;
    out.push(term(c, v, out.length === 0));
  }
  return out.join(' ') || '0';
}

const linear: Prototype = {
  id: 'm10-linear',
  topic: 'm10',
  title: 'Лінійне рівняння',
  difficulty: 1,
  rule: 'Невідомі — в один бік, числа — в інший; при перенесенні через «=» знак змінюється.',
  trap: 'Переносячи доданок в інший бік рівняння, не забудь змінити його знак.',
  generate(rng) {
    for (;;) {
      const x0 = rng.int(-9, 9);
      const a = rng.int(2, 9);
      const c = rng.int(1, 9);
      const b = rng.int(-20, 20);
      if (a === c || b === 0) continue;
      const d = a * x0 + b - c * x0;
      return {
        kind: 'single_choice',
        stem: `Розв'яжіть рівняння ${M(`${poly([[a, 'x'], [b, '']])} = ${poly([[c, 'x'], [d, '']])}`)}.`,
        correct: num(x0),
        distractors: [num(-x0), num((d - b) / (a + c), 2), num((d + b) / (a - c), 2), num(x0 + 1), num(x0 - 1), num((d - b) / a, 2)],
        steps: [
          `Переносимо: $${a}x - ${c < 0 ? `(${c})` : c}x = ${d} ${b < 0 ? '+' : '-'} ${Math.abs(b)}$.`,
          `$${a - c}x = ${d - b}$, звідки $x = ${tnum(x0)}$.`,
        ],
      };
    }
  },
};

const linearShort: Prototype = {
  id: 'm10-linear-fraction',
  topic: 'm10',
  title: 'Лінійне рівняння з дробовою відповіддю',
  difficulty: 1,
  rule: '$ax = b \\;\\Rightarrow\\; x = \\dfrac{b}{a}$',
  generate(rng) {
    for (;;) {
      const a = rng.pick([2, 4, 5]);
      const b = rng.int(-15, 15);
      const c = rng.int(-20, 30);
      const x = (c - b) / a;
      if (b === 0 || Number.isInteger(x)) continue;
      return {
        kind: 'short_answer',
        stem: `Розв'яжіть рівняння ${M(`${poly([[a, 'x'], [b, '']])} = ${c}`)}. Відповідь запишіть десятковим дробом.`,
        value: x,
        steps: [`$${a}x = ${c} ${b < 0 ? '+' : '-'} ${Math.abs(b)} = ${c - b}$.`, `$x = \\dfrac{${c - b}}{${a}} = ${tnum(x)}$.`],
      };
    }
  },
};

const quadRoots: Prototype = {
  id: 'm10-quad-roots',
  topic: 'm10',
  title: 'Корені квадратного рівняння',
  difficulty: 2,
  rule: '$x_{1,2} = \\dfrac{-b \\pm \\sqrt{D}}{2a}$, де $D = b^2 - 4ac$. За теоремою Вієта (для $a = 1$): $x_1 + x_2 = -b$, $x_1 x_2 = c$.',
  trap: 'Перевір знаки: для $x^2 - 5x + 6 = 0$ корені 2 і 3, а не −2 і −3.',
  generate(rng) {
    let r1 = 0;
    let r2 = 0;
    do {
      r1 = rng.int(-7, 7);
      r2 = rng.int(-7, 7);
    } while (r1 === r2 || r1 === -r2 || r1 === 0 || r2 === 0);
    const [lo, hi] = [Math.min(r1, r2), Math.max(r1, r2)];
    const b = -(lo + hi);
    const c = lo * hi;
    const pair = (u: number, v: number) => M(`${Math.min(u, v)};\\;${Math.max(u, v)}`);
    const D = b * b - 4 * c;
    return {
      kind: 'single_choice',
      stem: `Розв'яжіть рівняння ${M(`${poly([[1, 'x^2'], [b, 'x'], [c, '']])} = 0`)}.`,
      correct: pair(lo, hi),
      distractors: [pair(-lo, -hi), pair(lo, -hi), pair(-lo, hi), M(`${hi}`), M(`${lo}`), pair(lo - 1, hi + 1)],
      steps: [
        `$D = ${b < 0 ? `(${b})` : b}^2 - 4 \\cdot ${c < 0 ? `(${c})` : c} = ${D}$, $\\sqrt{D} = ${Math.sqrt(D)}$.`,
        `$x_{1,2} = \\dfrac{${-b} \\pm ${Math.sqrt(D)}}{2}$, звідки $x_1 = ${lo}$, $x_2 = ${hi}$.`,
        `Перевірка за Вієтою: $${lo} + ${hi < 0 ? `(${hi})` : hi} = ${lo + hi}$, $${lo} \\cdot ${hi < 0 ? `(${hi})` : hi} = ${c}$ ✓`,
      ],
      shortcut: [
        `Без дискримінанта, за теоремою Вієта: шукаємо два числа, добуток яких $${c}$, а сума $${-b}$.`,
        `${c < 0 ? 'Добуток від\'ємний, тож числа різних знаків. ' : lo < 0 ? 'Добуток додатний, а сума від\'ємна, тож обидва числа від\'ємні. ' : 'Добуток і сума додатні, тож обидва числа додатні. '}Підходять $${lo}$ і $${hi}$.`,
      ],
    };
  },
};

const rootCount: Prototype = {
  id: 'm10-root-count',
  topic: 'm10',
  title: 'Кількість коренів квадратного рівняння',
  difficulty: 1,
  rule: '$D > 0$ — два корені, $D = 0$ — один, $D < 0$ — жодного',
  generate(rng) {
    const kind = rng.pick(['pos', 'zero', 'neg'] as const);
    let b = 0;
    let c = 0;
    for (;;) {
      b = rng.int(-8, 8);
      if (kind === 'zero') {
        if (b % 2 !== 0 || b === 0) continue;
        c = (b * b) / 4;
      } else {
        c = rng.int(-12, 16);
        const D = b * b - 4 * c;
        if ((kind === 'pos' && D <= 0) || (kind === 'neg' && D >= 0) || c === 0) continue;
      }
      break;
    }
    const D = b * b - 4 * c;
    const answer = D > 0 ? 'два' : D === 0 ? 'один' : 'жодного';
    return {
      kind: 'single_choice',
      stem: `Скільки коренів має рівняння ${M(`${poly([[1, 'x^2'], [b, 'x'], [c, '']])} = 0`)}?`,
      correct: answer,
      distractors: ['жодного', 'один', 'два', 'три', 'безліч'],
      steps: [`$D = ${b < 0 ? `(${b})` : b}^2 - 4 \\cdot ${c < 0 ? `(${c})` : c} = ${D}$.`, `$D ${D > 0 ? '> 0' : D === 0 ? '= 0' : '< 0'}$, тому коренів ${answer}.`],
    };
  },
};

const iv = (a: string, b: string, l: '(' | '[', r: ')' | ']') => `${l}${a};\\,${b}${r}`;

const linIneq: Prototype = {
  id: 'm10-lin-ineq',
  topic: 'm10',
  title: 'Лінійна нерівність',
  difficulty: 2,
  rule: "Ділячи нерівність на від'ємне число, знак нерівності змінюємо на протилежний.",
  trap: "Найчастіша помилка — забути перевернути знак при діленні на від'ємне число.",
  generate(rng) {
    for (;;) {
      const t = rng.int(-6, 6);
      const a = rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
      const b = rng.int(-10, 10);
      if (b === 0) continue;
      const c = a * t + b;
      const strict = rng.next() < 0.5;
      const sign = strict ? '<' : '\\le';
      const brR = strict ? ')' : ']';
      const brL = strict ? '(' : '[';
      const right = M(iv(`${t}`, '+\\infty', brL, ')'));
      const left = M(iv('-\\infty', `${t}`, '(', brR));
      const correct = a > 0 ? left : right;
      const flipped = a > 0 ? right : left;
      return {
        kind: 'single_choice',
        stem: `Розв'яжіть нерівність ${M(`${poly([[a, 'x'], [b, '']])} ${sign} ${c}`)}.`,
        correct,
        distractors: [
          flipped,
          M(iv('-\\infty', `${-t}`, '(', brR)),
          M(iv(`${-t}`, '+\\infty', brL, ')')),
          a > 0 ? M(iv('-\\infty', `${t}`, '(', strict ? ']' : ')')) : M(iv(`${t}`, '+\\infty', strict ? '[' : '(', ')')),
          M(iv('-\\infty', `${t + 1}`, '(', brR)),
        ],
        steps: [
          `$${a}x ${sign} ${c} ${b < 0 ? '+' : '-'} ${Math.abs(b)}$, тобто $${a}x ${sign} ${c - b}$.`,
          a > 0
            ? `Ділимо на $${a} > 0$, знак не змінюється: $x ${sign} ${t}$.`
            : `Ділимо на $${a} < 0$, знак змінюється: $x ${strict ? '>' : '\\ge'} ${t}$.`,
          `Відповідь: $${correct.slice(1, -1)}$.`,
        ],
      };
    }
  },
};

const quadIneq: Prototype = {
  id: 'm10-quad-ineq',
  topic: 'm10',
  title: 'Квадратна нерівність',
  difficulty: 3,
  rule: 'Парабола $y = x^2 + bx + c$ з вітками вгору від\'ємна між коренями і додатна поза ними.',
  trap: 'Для «≤ 0» відповідь — проміжок МІЖ коренями, для «≥ 0» — два промені ЗОВНІ.',
  generate(rng) {
    let r1 = 0;
    let r2 = 0;
    do {
      r1 = rng.int(-6, 6);
      r2 = rng.int(-6, 6);
    } while (r1 === r2 || r1 === -r2);
    const [lo, hi] = [Math.min(r1, r2), Math.max(r1, r2)];
    const inside = rng.next() < 0.5;
    const between = M(iv(`${lo}`, `${hi}`, '[', ']'));
    const outside = M(`${iv('-\\infty', `${lo}`, '(', ']')} \\cup ${iv(`${hi}`, '+\\infty', '[', ')')}`);
    return {
      kind: 'single_choice',
      stem: `Розв'яжіть нерівність ${M(`${poly([[1, 'x^2'], [-(lo + hi), 'x'], [lo * hi, '']])} ${inside ? '\\le' : '\\ge'} 0`)}.`,
      correct: inside ? between : outside,
      distractors: [
        inside ? outside : between,
        M(iv(`${-hi}`, `${-lo}`, '[', ']')),
        M(iv(`${lo}`, `${hi}`, '(', ')')),
        M(`${iv('-\\infty', `${-hi}`, '(', ']')} \\cup ${iv(`${-lo}`, '+\\infty', '[', ')')}`),
        M(iv(`${hi}`, '+\\infty', '[', ')')),
      ],
      steps: [
        `Корені рівняння $x^2 ${-(lo + hi) < 0 ? '-' : '+'} ${Math.abs(lo + hi)}x ${lo * hi < 0 ? '-' : '+'} ${Math.abs(lo * hi)} = 0$: $x_1 = ${lo}$, $x_2 = ${hi}$.`,
        `Вітки параболи напрямлені вгору, тому вираз ${inside ? "від'ємний (або 0) між коренями" : 'додатний (або 0) поза коренями'}.`,
        `Відповідь: $${(inside ? between : outside).slice(1, -1)}$.`,
      ],
    };
  },
};

const quadMaxRoot: Prototype = {
  id: 'm10-quad-max-root',
  topic: 'm10',
  title: 'Більший корінь квадратного рівняння',
  difficulty: 2,
  rule: '$x_{1,2} = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$',
  generate(rng) {
    let p = 0;
    let q = 0;
    do {
      p = rng.int(-9, 9);
      q = rng.pick([-5, -3, -1, 1, 3, 5, 7]);
    } while (p === 0 || 2 * p === q);
    // корені p і q/2: (x - p)(2x - q) = 2x² - (q + 2p)x + pq
    const a = 2;
    const b = -(q + 2 * p);
    const c = p * q;
    const D = b * b - 4 * a * c;
    const r1 = p;
    const r2 = q / 2;
    const mx = Math.max(r1, r2);
    return {
      kind: 'short_answer',
      stem: `Знайдіть більший корінь рівняння ${M(`${poly([[a, 'x^2'], [b, 'x'], [c, '']])} = 0`)}.`,
      value: mx,
      steps: [
        `$D = ${b < 0 ? `(${b})` : b}^2 - 4 \\cdot 2 \\cdot ${c < 0 ? `(${c})` : c} = ${D}$, $\\sqrt{D} = ${Math.sqrt(D)}$.`,
        `$x_{1,2} = \\dfrac{${-b} \\pm ${Math.sqrt(D)}}{4}$: $x_1 = ${tnum(Math.min(r1, r2))}$, $x_2 = ${tnum(Math.max(r1, r2))}$.`,
        `Більший корінь: $${tnum(mx)}$.`,
      ],
    };
  },
};

export const topic10: Topic = {
  id: 'm10',
  subject: 'math',
  number: 10,
  title: 'Лінійні та квадратні рівняння і нерівності',
  summary: [
    'Лінійне рівняння $ax + b = 0$ має один корінь $x = -\\dfrac{b}{a}$ (якщо $a \\ne 0$).',
    'Квадратне рівняння $ax^2 + bx + c = 0$ розв\'язуємо через дискримінант $D = b^2 - 4ac$. Якщо $a = 1$, корені часто швидше вгадати за теоремою Вієта.',
    "У нерівностях усе як у рівняннях, крім одного: множачи чи ділячи на від'ємне число, змінюємо знак нерівності. Квадратну нерівність розв'язуємо за коренями і напрямком віток параболи.",
  ],
  formulas: [
    { name: 'Дискримінант', tex: 'D = b^2 - 4ac' },
    { name: 'Корені', tex: 'x_{1,2} = \\dfrac{-b \\pm \\sqrt{D}}{2a}' },
    { name: 'Теорема Вієта (a = 1)', tex: 'x_1 + x_2 = -b, \\quad x_1 x_2 = c' },
    { name: 'Розклад на множники', tex: 'ax^2 + bx + c = a(x - x_1)(x - x_2)' },
  ],
  prototypes: [linear, linearShort, rootCount, quadRoots, quadMaxRoot, linIneq, quadIneq],
};
