import { num } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { arrangements, combinations, factorial, plural } from './tex';

const productRule: Prototype = {
  id: 'm24-product',
  topic: 'm24',
  title: 'Правило добутку',
  difficulty: 1,
  rule: 'Якщо перший вибір можна зробити $m$ способами, а другий — $n$ способами, то пару вибрати можна $m \\cdot n$ способами.',
  trap: 'Варіанти вибору не додаються, а множаться: до кожної футболки підходить кожна пара штанів.',
  generate(rng) {
    const a = rng.int(2, 7);
    const b = rng.int(2, 6);
    const three = rng.next() < 0.4;
    const c = three ? rng.int(2, 4) : 1;
    const v = a * b * c;
    return {
      kind: 'short_answer',
      stem: three
        ? `У кафе є ${a} ${plural(a, 'перша страва', 'перші страви', 'перших страв')}, ${b} ${plural(b, 'друга страва', 'другі страви', 'других страв')} і ${c} ${plural(c, 'напій', 'напої', 'напоїв')}. Скільки різних обідів з однієї першої страви, однієї другої страви й одного напою можна скласти?`
        : `У Марти є ${a} ${plural(a, 'футболка', 'футболки', 'футболок')} і ${b} ${plural(b, 'пара', 'пари', 'пар')} штанів. Скільки різних комплектів «футболка + штани» вона може скласти?`,
      value: v,
      steps: three ? [`За правилом добутку: $${a} \\cdot ${b} \\cdot ${c} = ${v}$.`] : [`До кожної футболки (їх ${a}) підходить кожна пара штанів (їх ${b}):$${a} \\cdot ${b} = ${v}$.`],
    };
  },
};

const permutations: Prototype = {
  id: 'm24-permutations',
  topic: 'm24',
  title: 'Перестановки',
  difficulty: 1,
  rule: 'Кількість способів упорядкувати $n$ різних предметів: $P_n = n! = 1 \\cdot 2 \\cdot \\ldots \\cdot n$.',
  trap: 'Це не $n^2$ і не $n \\cdot (n - 1)$: на перше місце $n$ варіантів, на друге $n - 1$, … , на останнє — 1.',
  generate(rng) {
    const n = rng.int(3, 7);
    const what = rng.pick([`${n} ${plural(n, 'книжку', 'різні книжки', 'різних книжок')} на полиці`, `${n} учнів у шеренгу`, `${n} різних фото в ряд на стіні`] as const);
    const v = factorial(n);
    return {
      kind: 'single_choice',
      stem: `Скількома способами можна розставити ${what}?`,
      correct: num(v),
      distractors: [num(n * n), num(n * (n - 1)), num(2 ** n), num(factorial(n - 1)), num(factorial(n + 1)), num(n ** n), num(v / 2)],
      steps: [`Це перестановки з ${n} елементів: $P_{${n}} = ${n}! = ${Array.from({ length: n }, (_, i) => i + 1).join(' \\cdot ')} = ${v}$.`],
    };
  },
};

const arrangementsP: Prototype = {
  id: 'm24-arrangements',
  topic: 'm24',
  title: 'Розміщення (порядок важливий)',
  difficulty: 2,
  rule: 'Вибрати $k$ з $n$ і розставити їх по місцях: $A_n^k = n \\cdot (n - 1) \\cdot \\ldots \\cdot (n - k + 1) = \\dfrac{n!}{(n - k)!}$.',
  trap: 'Якщо ролі різні (староста і заступник, 1-ше і 2-ге місце), порядок важливий — це розміщення, а не комбінації.',
  generate(rng) {
    const n = rng.int(5, 12);
    const k = rng.int(2, 3);
    const v = arrangements(n, k);
    const stem =
      k === 2
        ? `У класі ${n} учнів. Скількома способами можна обрати старосту і його заступника?`
        : `У змаганні беруть участь ${n} команд. Скількома способами можуть розподілитися перше, друге і третє місця?`;
    return {
      kind: 'single_choice',
      stem,
      correct: num(v),
      distractors: [num(combinations(n, k)), num(n ** k), num(n * k), num(arrangements(n, k + 1)), num(arrangements(n - 1, k)), num(v + n)],
      steps: [
        `Порядок важливий, отже, рахуємо розміщення з ${n} по ${k}.`,
        `$A_{${n}}^{${k}} = ${Array.from({ length: k }, (_, i) => n - i).join(' \\cdot ')} = ${v}$.`,
      ],
    };
  },
};

const combinationsP: Prototype = {
  id: 'm24-combinations',
  topic: 'm24',
  title: 'Комбінації (порядок не важливий)',
  difficulty: 2,
  rule: 'Вибрати $k$ з $n$ без урахування порядку: $C_n^k = \\dfrac{n!}{k!\\,(n - k)!} = \\dfrac{A_n^k}{k!}$.',
  trap: 'Якщо всі обрані рівноправні (просто «група»), порядок не важливий — ділимо розміщення на $k!$.',
  generate(rng) {
    const n = rng.int(5, 12);
    const k = rng.int(2, 3);
    const v = combinations(n, k);
    const a = arrangements(n, k);
    return {
      kind: 'single_choice',
      stem: `Із ${n} учнів треба обрати ${k === 2 ? 'двох' : 'трьох'} для чергування. Скількома способами це можна зробити?`,
      correct: num(v),
      distractors: [num(a), num(n ** k), num(n * k), num(combinations(n, k - 1)), num(combinations(n, k + 1)), num(v * 2 + 1)],
      steps: [
        `Чергові рівноправні, порядок не важливий: це комбінації з ${n} по ${k}.`,
        `$C_{${n}}^{${k}} = \\dfrac{${Array.from({ length: k }, (_, i) => n - i).join(' \\cdot ')}}{${k === 2 ? '1 \\cdot 2' : '1 \\cdot 2 \\cdot 3'}} = \\dfrac{${a}}{${factorial(k)}} = ${v}$.`,
      ],
    };
  },
};

const handshakes: Prototype = {
  id: 'm24-handshakes',
  topic: 'm24',
  title: 'Кожен з кожним',
  difficulty: 2,
  rule: 'Якщо кожен з $n$ учасників один раз зустрічається з кожним, зустрічей $C_n^2 = \\dfrac{n(n - 1)}{2}$.',
  trap: 'Не забудьте поділити на 2: рукостискання А з Б — те саме, що Б з А.',
  generate(rng) {
    const n = rng.int(5, 30);
    const v = combinations(n, 2);
    const ctx = rng.pick(['handshake', 'chess', 'cards', 'reverse'] as const);
    if (ctx === 'cards') {
      return {
        kind: 'short_answer',
        stem: `Кожен із ${n} учнів класу надіслав кожному однокласникові по одній листівці. Скільки всього листівок надіслали?`,
        value: n * (n - 1),
        steps: [`Кожен надіслав $${n - 1}$ ${plural(n - 1, 'листівку', 'листівки', 'листівок')}, а учнів $${n}$.`, `Тут порядок важливий (Оля → Петро і Петро → Оля — дві різні листівки): $${n} \\cdot ${n - 1} = ${n * (n - 1)}$.`],
      };
    }
    if (ctx === 'reverse') {
      return {
        kind: 'short_answer',
        stem: `У шаховому турнірі кожен учасник зіграв з кожним по одній партії. Усього зіграли ${v} ${plural(v, 'партію', 'партії', 'партій')}. Скільки було учасників?`,
        value: n,
        steps: [`Якщо учасників $n$, то партій $\\dfrac{n(n - 1)}{2} = ${v}$.`, `$n(n - 1) = ${2 * v}$. Шукаємо два сусідні числа з таким добутком: $${n} \\cdot ${n - 1} = ${2 * v}$.`, `$n = ${n}$.`],
      };
    }
    return {
      kind: 'short_answer',
      stem:
        ctx === 'handshake'
          ? `На зустрічі ${n} друзів кожен потиснув руку кожному один раз. Скільки всього було рукостискань?`
          : `У шаховому турнірі ${n} учасників, кожен зіграв з кожним по одній партії. Скільки всього партій було зіграно?`,
      value: v,
      steps: [`Кожен з ${n} учасників має ${n - 1} ${plural(n - 1, 'пару', 'пари', 'пар')}, усього $${n} \\cdot ${n - 1} = ${n * (n - 1)}$.`, `Кожну пару порахували двічі: $${n * (n - 1)} : 2 = ${v}$.`],
    };
  },
};

const digits: Prototype = {
  id: 'm24-digits',
  topic: 'm24',
  title: 'Числа з заданих цифр',
  difficulty: 3,
  rule: 'Якщо цифри можуть повторюватися, на кожне з $k$ місць $m$ варіантів: $m^k$. Якщо не можуть — $A_m^k$.',
  trap: 'Уважно прочитайте, чи можуть цифри повторюватися — від цього залежить формула.',
  generate(rng) {
    const m = rng.int(4, 7);
    const k = rng.int(2, 3);
    const ds = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, m).sort((x, y) => x - y);
    const repeat = rng.next() < 0.5;
    const v = repeat ? m ** k : arrangements(m, k);
    const word = k === 2 ? 'двоцифрових' : 'трицифрових';
    return {
      kind: 'single_choice',
      stem: `Скільки ${word} чисел можна скласти з цифр ${ds.join(', ')}, якщо цифри в числі ${repeat ? 'можуть повторюватися' : 'не можуть повторюватися'}?`,
      correct: num(v),
      distractors: [num(repeat ? arrangements(m, k) : m ** k), num(combinations(m, k)), num(m * k), num(factorial(m)), num(k ** m), num(v + m)],
      steps: repeat
        ? [`На кожне з ${k} місць можна поставити будь-яку з ${m} цифр.`, `$${Array(k).fill(m).join(' \\cdot ')} = ${v}$.`]
        : [`На перше місце — ${m} варіантів, на друге — ${m - 1}${k === 3 ? `, на третє — ${m - 2}` : ''}.`, `$${Array.from({ length: k }, (_, i) => m - i).join(' \\cdot ')} = ${v}$.`],
    };
  },
};

export const topic24: Topic = {
  id: 'm24',
  subject: 'math',
  number: 24,
  title: 'Комбінаторика',
  formulas: [
    { name: 'Факторіал', tex: 'n! = 1 \\cdot 2 \\cdot \\ldots \\cdot n,\\quad 0! = 1' },
    { name: 'Перестановки', tex: 'P_n = n!' },
    { name: 'Розміщення', tex: 'A_n^k = \\dfrac{n!}{(n - k)!}' },
    { name: 'Комбінації', tex: 'C_n^k = \\dfrac{n!}{k!\\,(n - k)!}' },
  ],
  prototypes: [productRule, permutations, arrangementsP, combinationsP, handshakes, digits],
};
