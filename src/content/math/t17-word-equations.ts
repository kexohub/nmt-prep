import type { Prototype, Topic } from '../../engine/types';
import { plural } from './tex';

const twoNumbers: Prototype = {
  id: 'm17-two-numbers',
  topic: 'm17',
  title: 'Сума і різниця',
  difficulty: 1,
  rule: 'Позначте менше число $x$, тоді більше $x + d$. Складіть рівняння $x + (x + d) = S$.',
  generate(rng) {
    const x = rng.int(5, 60);
    const d = rng.int(3, 30);
    const S = 2 * x + d;
    const ctx = rng.pick(['books', 'kg'] as const);
    if (ctx === 'books') {
      return {
        kind: 'short_answer',
        stem: `На двох полицях ${S} ${plural(S, 'книжка', 'книжки', 'книжок')}. На першій на ${d} більше, ніж на другій. Скільки книжок на першій полиці?`,
        value: x + d,
        steps: [`Нехай на другій $x$, тоді на першій $x + ${d}$.`, `$x + x + ${d} = ${S}$, $2x = ${S - d}$, $x = ${x}$.`, `На першій: $${x} + ${d} = ${x + d}$.`],
      };
    }
    return {
      kind: 'short_answer',
      stem: `У двох ящиках ${S} кг яблук. У першому на ${d} кг менше, ніж у другому. Скільки кілограмів яблук у першому ящику?`,
      value: x,
      unit: 'кг',
      steps: [`Нехай у першому $x$ кг, тоді в другому $x + ${d}$ кг.`, `$x + x + ${d} = ${S}$, $2x = ${S - d}$, $x = ${x}$.`],
    };
  },
};

const consecutive: Prototype = {
  id: 'm17-consecutive',
  topic: 'm17',
  title: 'Послідовні числа',
  difficulty: 1,
  rule: 'Послідовні цілі числа: $n$, $n + 1$, $n + 2$, …; послідовні парні (непарні): $n$, $n + 2$, $n + 4$, …',
  trap: 'Сусідні парні числа відрізняються на 2, а не на 1.',
  generate(rng) {
    const kind = rng.pick(['any', 'even', 'odd'] as const);
    const cnt = rng.pick([3, 4] as const);
    let first = rng.int(3, 60);
    if (kind === 'even' && first % 2) first++;
    if (kind === 'odd' && first % 2 === 0) first++;
    const step = kind === 'any' ? 1 : 2;
    const nums = Array.from({ length: cnt }, (_, i) => first + i * step);
    const S = nums.reduce((a, b) => a + b, 0);
    const word = kind === 'any' ? 'послідовних натуральних' : kind === 'even' ? 'послідовних парних' : 'послідовних непарних';
    const shift = nums.map((v) => v - first).reduce((a, b) => a + b, 0);
    return {
      kind: 'short_answer',
      stem: `Сума ${cnt === 3 ? 'трьох' : 'чотирьох'} ${word} чисел дорівнює ${S}. Знайдіть найбільше з них.`,
      value: nums[cnt - 1],
      steps: [
        `Числа: $n$${nums.slice(1).map((v) => `, n + ${v - first}`).join('')}.`,
        `$${cnt}n + ${shift} = ${S}$, $n = ${first}$.`,
        `Найбільше: $${nums[cnt - 1]}$.`,
      ],
    };
  },
};

const ages: Prototype = {
  id: 'm17-ages',
  topic: 'm17',
  title: 'Задача на вік',
  difficulty: 2,
  rule: 'Через $t$ років кожному стане на $t$ років більше — різниця у віці не змінюється.',
  generate(rng) {
    for (;;) {
      const k = rng.int(3, 6);
      const mm = rng.pick([2, 3] as const);
      if (mm >= k) continue;
      const son = rng.int(3, 20);
      const parent = son * k;
      if (parent < 22 || parent > 72) continue;
      // через t років старший буде в mm разів старший: parent + t = mm(son + t) ⇒ t = (k − mm)·son / (mm − 1)
      if (((k - mm) * son) % (mm - 1) !== 0) continue;
      const t = ((k - mm) * son) / (mm - 1);
      if (t < 1 || t > 40) continue;
      const times = mm === 2 ? 'вдвічі' : 'втричі';
      const [old, oldN, young, youngA, adj] = rng.pick([
        ['Мамі', 'мама', 'доньці', 'доньку', 'старша'],
        ['Татові', 'тато', 'синові', 'сина', 'старший'],
        ['Бабусі', 'бабуся', 'онуці', 'онуку', 'старша'],
      ] as const);
      if (old === 'Бабусі' && parent < 45) continue;
      if (rng.next() < 0.5) {
        return {
          kind: 'short_answer',
          stem: `${old} ${parent} ${plural(parent, 'рік', 'роки', 'років')}, а ${young} ${son}. Через скільки років ${oldN} буде ${times} ${adj} за ${youngA}?`,
          value: t,
          unit: 'р.',
          steps: [`Через $t$ років: $${parent} + t = ${mm}(${son} + t)$.`, `$${parent} + t = ${mm * son} + ${mm}t$, ${mm === 2 ? `$t = ${t}$` : `$${mm - 1}t = ${parent - mm * son}$, $t = ${t}$`}.`],
        };
      }
      return {
        kind: 'short_answer',
        stem: `Батько старший за сина в ${k} ${plural(k, 'раз', 'рази', 'разів')}. Через ${t} ${plural(t, 'рік', 'роки', 'років')} батько буде старший за сина ${times}. Скільки років синові зараз?`,
        value: son,
        unit: 'р.',
        steps: [`Нехай синові $x$, батькові $${k}x$.`, `$${k}x + ${t} = ${mm}(x + ${t})$, $${k - mm === 1 ? '' : k - mm}x = ${(mm - 1) * t}$, $x = ${son}$.`],
      };
    }
  },
};

const tickets: Prototype = {
  id: 'm17-tickets',
  topic: 'm17',
  title: 'Задача на дві величини',
  difficulty: 2,
  rule: 'Позначте одну з величин $x$, а другу виразіть через загальну кількість: $n - x$. Складіть рівняння за вартістю.',
  generate(rng) {
    const a = rng.pick([80, 100, 120, 150] as const);
    const b = rng.pick([40, 50, 60] as const);
    const x = rng.int(2, 15);
    const y = rng.int(2, 15);
    const n = x + y;
    const total = a * x + b * y;
    return {
      kind: 'short_answer',
      stem: `Група з ${n} осіб купила квитки до музею: дорослий коштує ${a} грн, дитячий — ${b} грн. Разом заплатили ${total} грн. Скільки було дорослих?`,
      value: x,
      steps: [`Нехай дорослих $x$, дітей $${n} - x$.`, `$${a}x + ${b}(${n} - x) = ${total}$, $${a - b}x = ${total - b * n}$.`, `$x = ${x}$.`],
    };
  },
};

export const topic17: Topic = {
  id: 'm17',
  subject: 'math',
  number: 17,
  title: 'Текстові задачі на рівняння',
  formulas: [
    { name: 'Сума і різниця', tex: 'x + (x + d) = S \\Rightarrow x = \\dfrac{S - d}{2}' },
    { name: 'Послідовні числа', tex: 'n,\\ n + 1,\\ n + 2,\\ \\ldots' },
  ],
  prototypes: [twoNumbers, consecutive, tickets, ages],
};
