import { num, tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { frac, M, plural } from './tex';

const F = (p: number, q: number) => M(frac(p, q));

const balls: Prototype = {
  id: 'm25-balls',
  topic: 'm25',
  title: 'Класична ймовірність',
  difficulty: 1,
  rule: 'Ймовірність події $P(A) = \\dfrac{m}{n}$, де $m$ — кількість сприятливих наслідків, $n$ — кількість усіх рівноможливих наслідків.',
  trap: 'У знаменнику — усі кульки разом, а не лише кульки інших кольорів.',
  generate(rng) {
    const r = rng.int(2, 9);
    const b = rng.int(2, 9);
    const g = rng.int(1, 6);
    const n = r + b + g;
    const [m, name] = rng.pick([[r, 'червону'], [b, 'синю'], [g, 'зелену']] as const);
    return {
      kind: 'single_choice',
      stem: `У коробці ${r} ${plural(r, 'червона', 'червоні', 'червоних')}, ${b} ${plural(b, 'синя', 'сині', 'синіх')} і ${g} ${plural(g, 'зелена кулька', 'зелені кульки', 'зелених кульок')}. Навмання виймають одну кульку. Яка ймовірність того, що вона ${name === 'червону' ? 'червона' : name === 'синю' ? 'синя' : 'зелена'}?`,
      correct: F(m, n),
      distractors: [F(m, n - m), F(1, n), F(n - m, n), F(1, 3), F(m, n + 1), F(1, m)],
      steps: [`Усього кульок: $${r} + ${b} + ${g} = ${n}$ — це $n$.`, `Сприятливих: $m = ${m}$.`, `$P = \\dfrac{${m}}{${n}}${frac(m, n) === `\\dfrac{${m}}{${n}}` ? '' : ` = ${frac(m, n)}`}$.`],
    };
  },
};

const dice: Prototype = {
  id: 'm25-dice',
  topic: 'm25',
  title: 'Гральний кубик',
  difficulty: 2,
  rule: 'Один кубик — 6 рівноможливих наслідків. Два кубики — $6 \\cdot 6 = 36$ пар.',
  trap: 'Для двох кубиків сум 11 (від 2 до 12), але вони не рівноможливі — рахуйте пари, а не суми.',
  generate(rng) {
    if (rng.next() < 0.45) {
      const ev = rng.pick([
        { text: 'випаде парне число', set: [2, 4, 6] },
        { text: 'випаде число, кратне 3', set: [3, 6] },
        { text: 'випаде просте число', set: [2, 3, 5] },
        ...[1, 2, 3, 4].map((k) => ({ text: `випаде число, більше за ${k}`, set: [1, 2, 3, 4, 5, 6].filter((x) => x > k) })),
        ...[3, 4, 5].map((k) => ({ text: `випаде число, менше від ${k}`, set: [1, 2, 3, 4, 5, 6].filter((x) => x < k) })),
      ]);
      const m = ev.set.length;
      return {
        kind: 'single_choice',
        stem: `Гральний кубик підкидають один раз. Яка ймовірність того, що ${ev.text}?`,
        correct: F(m, 6),
        distractors: [F(1, 6), F(6 - m, 6), F(m, 5), F(m + 1, 6), F(1, m), F(m, 12)],
        steps: [`Усього наслідків 6. Сприятливі: ${ev.set.join(', ')} — їх ${m}.`, `$P = \\dfrac{${m}}{6}${frac(m, 6) === `\\dfrac{${m}}{6}` ? '' : ` = ${frac(m, 6)}`}$.`],
      };
    }
    const s = rng.int(3, 11);
    const pairs: string[] = [];
    for (let a = 1; a <= 6; a++) {
      const b = s - a;
      if (b >= 1 && b <= 6) pairs.push(`(${a};\\,${b})`);
    }
    const m = pairs.length;
    return {
      kind: 'single_choice',
      stem: `Підкидають два гральні кубики. Яка ймовірність того, що сума очок дорівнюватиме ${s}?`,
      correct: F(m, 36),
      distractors: [F(1, 11), F(1, 36), F(m, 6), F(m, 12), F(m + 1, 36), F(1, s)],
      steps: [`Усього пар: $6 \\cdot 6 = 36$.`, `Сума ${s}: $${pairs.join(',\\ ')}$ — ${m} ${plural(m, 'пара', 'пари', 'пар')}.`, `$P = \\dfrac{${m}}{36}${frac(m, 36) === `\\dfrac{${m}}{36}` ? '' : ` = ${frac(m, 36)}`}$.`],
    };
  },
};

const mean: Prototype = {
  id: 'm25-mean',
  topic: 'm25',
  title: 'Середнє арифметичне',
  difficulty: 1,
  rule: 'Середнє арифметичне $= \\dfrac{\\text{сума всіх чисел}}{\\text{кількість чисел}}$.',
  trap: 'Ділимо на кількість чисел, а не на найбільше число чи на 10.',
  generate(rng) {
    for (;;) {
      const n = rng.int(5, 7);
      const avg = rng.int(6, 18);
      const xs = Array.from({ length: n - 1 }, () => avg + rng.int(-5, 5));
      const last = n * avg - xs.reduce((a, b) => a + b, 0);
      if (last < 1 || last > 25) continue;
      xs.push(last);
      const list = rng.shuffle(xs);
      const sum = n * avg;
      return {
        kind: 'short_answer',
        stem: `Учень отримав за тиждень такі бали: ${list.join('; ')}. Знайдіть середнє арифметичне цих балів.`,
        value: avg,
        steps: [`Сума: $${list.join(' + ')} = ${sum}$.`, `Чисел ${n}, тому середнє $${sum} : ${n} = ${avg}$.`],
        shortcut: (() => {
          const b = Math.round(avg / 5) * 5 || 5;
          const devs = list.map((x) => x - b);
          const total = devs.reduce((s, x) => s + x, 0);
          const shown = devs.map((x, i) => (i === 0 ? `${x}` : x < 0 ? `- ${-x}` : `+ ${x}`)).join(' ');
          return [
            `Візьми зручне число поруч, наприклад $${b}$, і порахуй, на скільки кожен бал більший чи менший: $${shown} = ${total}$.`,
            `Середнє $= ${b} ${total < 0 ? '-' : '+'} \\dfrac{${Math.abs(total)}}{${n}} = ${b} ${total < 0 ? '-' : '+'} ${Math.abs(total) / n} = ${avg}$.`,
          ];
        })(),
      };
    }
  },
};

const median: Prototype = {
  id: 'm25-median',
  topic: 'm25',
  title: 'Медіана',
  difficulty: 2,
  rule: 'Медіана — середнє число впорядкованого ряду; якщо чисел парна кількість — середнє арифметичне двох середніх.',
  trap: 'Спершу впорядкуйте числа за зростанням — медіана не «середнє місце» у записаному ряду.',
  generate(rng) {
    for (;;) {
      const n = rng.pick([5, 6, 7] as const);
      const pool = rng.shuffle(Array.from({ length: 40 }, (_, i) => i + 1)).slice(0, n);
      const sorted = [...pool].sort((a, b) => a - b);
      const mid = Math.floor(n / 2);
      const med = n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      const raw = n % 2 ? pool[mid] : (pool[mid - 1] + pool[mid]) / 2;
      if (raw === med) continue;
      const avg = pool.reduce((a, b) => a + b, 0) / n;
      return {
        kind: 'single_choice',
        stem: `Знайдіть медіану вибірки: ${pool.join('; ')}.`,
        correct: num(med),
        distractors: [num(raw), num(avg, 1), num(sorted[mid - 1]), num(sorted[mid + 1]), num(sorted[n - 1] - sorted[0]), num(sorted[0])],
        steps: [
          `Упорядкуємо: $${sorted.join(';\\ ')}$.`,
          n % 2
            ? `Чисел ${n} (непарна кількість), медіана — ${mid + 1}-те число: $${med}$.`
            : `Чисел ${n} (парна кількість), медіана — середнє ${mid}-го і ${mid + 1}-го: $\\dfrac{${sorted[mid - 1]} + ${sorted[mid]}}{2} = ${tnum(med)}$.`,
        ],
      };
    }
  },
};

const mode: Prototype = {
  id: 'm25-mode',
  topic: 'm25',
  title: 'Мода і розмах',
  difficulty: 1,
  rule: 'Мода — значення, яке трапляється найчастіше. Розмах — різниця між найбільшим і найменшим значенням.',
  trap: 'Мода — це саме значення, а не кількість разів, скільки воно трапилося.',
  generate(rng) {
    const vals = rng.shuffle([4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 5);
    const [m, second, ...rest] = vals;
    const list = rng.shuffle([m, m, m, second, second, ...rest]);
    const max = Math.max(...vals);
    const min = Math.min(...vals);
    const askMode = rng.next() < 0.6;
    const sorted = [...list].sort((a, b) => a - b);
    if (askMode) {
      return {
        kind: 'single_choice',
        stem: `Розмір взуття учнів групи: ${list.join('; ')}. Знайдіть моду цієї вибірки.`,
        correct: num(m),
        distractors: [num(second), num(3), num(sorted[Math.floor(sorted.length / 2)]), num(max), num(min), num(max - min)],
        steps: [`Число $${m}$ трапляється 3 рази — частіше за інші.`, `Мода: $${m}$.`],
      };
    }
    return {
      kind: 'single_choice',
      stem: `Розмір взуття учнів групи: ${list.join('; ')}. Знайдіть розмах цієї вибірки.`,
      correct: num(max - min),
      distractors: [num(max), num(min), num(m), num(max + min), num(list.length), num(max - min + 1)],
      steps: [`Найбільше значення $${max}$, найменше $${min}$.`, `Розмах: $${max} - ${min} = ${max - min}$.`],
    };
  },
};

export const topic25: Topic = {
  id: 'm25',
  subject: 'math',
  number: 25,
  title: 'Ймовірність і статистика',
  summary: [
    'Класична ймовірність: $P(A) = \\dfrac{m}{n}$ — кількість сприятливих наслідків поділити на кількість усіх рівноможливих. Ймовірність завжди від 0 до 1.',
    'Для двох кубиків, монет тощо рахуйте всі пари наслідків: два кубики дають $6 \\cdot 6 = 36$ рівноможливих пар.',
    'Характеристики вибірки: середнє арифметичне (сума : кількість), медіана (середнє число впорядкованого ряду), мода (найчастіше значення), розмах (найбільше − найменше).',
  ],
  formulas: [
    { name: 'Класична ймовірність', tex: 'P(A) = \\dfrac{m}{n}' },
    { name: 'Протилежна подія', tex: 'P(\\bar{A}) = 1 - P(A)' },
    { name: 'Середнє арифметичне', tex: '\\bar{x} = \\dfrac{x_1 + x_2 + \\ldots + x_n}{n}' },
    { name: 'Розмах', tex: 'R = x_{\\max} - x_{\\min}' },
  ],
  prototypes: [balls, dice, mean, mode, median],
};
