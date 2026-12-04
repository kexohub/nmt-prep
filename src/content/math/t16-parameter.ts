import { num } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { M, poly } from './tex';

const oneRoot: Prototype = {
  id: 'm16-one-root',
  topic: 'm16',
  title: 'Квадратне рівняння з одним коренем',
  difficulty: 2,
  rule: 'Квадратне рівняння має один корінь, коли дискримінант дорівнює нулю: $D = b^2 - 4ac = 0$.',
  trap: 'Рівняння $p^2 = 4c$ має два розв\'язки: $p = \\pm 2\\sqrt{c}$. Читайте, яке значення параметра просять.',
  generate(rng) {
    if (rng.next() < 0.4) {
      // x² + bx + p = 0 має один корінь ⇔ p = b²/4
      const b = 2 * rng.int(1, 10) * (rng.next() < 0.5 ? 1 : -1);
      const p = (b * b) / 4;
      return {
        kind: 'short_answer',
        stem: `При якому значенні ${M('p')} рівняння ${M(`x^2 ${b > 0 ? '+' : '-'} ${Math.abs(b)}x + p = 0`)} має один корінь?`,
        value: p,
        steps: [`Один корінь, коли $D = 0$.`, `$D = ${b * b} - 4p = 0$, $p = ${b * b} : 4 = ${p}$.`],
      };
    }
    const m = rng.int(1, 12);
    const a = rng.pick([1, 1, 4, 9, 16, 25] as const);
    // ax² + px + m² = 0, D = p² − 4a·m² = 0 ⇒ p = ±2m√a
    const sa = Math.sqrt(a);
    const p = 2 * m * sa;
    const positive = rng.next() < 0.5;
    return {
      kind: 'short_answer',
      stem: `При якому ${positive ? 'додатному' : "від'ємному"} значенні ${M('p')} рівняння ${M(`${a === 1 ? '' : a}x^2 + px + ${m * m} = 0`)} має один корінь?`,
      value: positive ? p : -p,
      steps: [`$D = p^2 - 4 \\cdot ${a} \\cdot ${m * m} = p^2 - ${4 * a * m * m} = 0$.`, `$p = \\pm ${p}$; ${positive ? 'додатне' : "від'ємне"} значення: $${positive ? p : -p}$.`],
    };
  },
};

const noRoots: Prototype = {
  id: 'm16-no-roots',
  topic: 'm16',
  title: 'Коли рівняння не має коренів',
  difficulty: 3,
  rule: 'Квадратне рівняння не має коренів, коли $D < 0$; має два корені, коли $D > 0$.',
  generate(rng) {
    const b = 2 * rng.int(1, 7);
    const k = rng.pick([1, 2, 3] as const);
    const crit = (b * b) / (4 * k);
    if (!Number.isInteger(crit * 100)) {
      return this.generate(rng);
    }
    const none = rng.next() < 0.6;
    const c = num(crit);
    return {
      kind: 'single_choice',
      stem: `При яких значеннях ${M('a')} рівняння ${M(`${k === 1 ? '' : k}x^2 + ${b}x + a = 0`)} ${none ? 'не має коренів' : 'має два різні корені'}?`,
      correct: M(none ? `a > ${c.replace(',', '{,}')}` : `a < ${c.replace(',', '{,}')}`),
      distractors: [
        M(none ? `a < ${c.replace(',', '{,}')}` : `a > ${c.replace(',', '{,}')}`),
        M(`a = ${c.replace(',', '{,}')}`),
        M(none ? `a > ${b * b}` : `a < ${b * b}`),
        M(none ? `a > ${b / 2}` : `a < ${b / 2}`),
        M(none ? `a < 0` : `a > 0`),
      ],
      steps: [`$D = ${b}^2 - 4 \\cdot ${k} \\cdot a = ${b * b} - ${4 * k}a$.`, none ? `$D < 0$: $${b * b} < ${4 * k}a$, $a > ${c.replace(',', '{,}')}$.` : `$D > 0$: $${b * b} > ${4 * k}a$, $a < ${c.replace(',', '{,}')}$.`],
    };
  },
};

const absRoots: Prototype = {
  id: 'm16-abs-roots',
  topic: 'm16',
  title: 'Кількість коренів рівняння з модулем',
  difficulty: 2,
  rule: '$|f(x)| = b$: при $b > 0$ — дві можливості $f(x) = \\pm b$; при $b = 0$ — одна; при $b < 0$ коренів немає.',
  generate(rng) {
    const a = rng.int(-6, 6);
    const shift = rng.int(-6, 6);
    // |x − a| + shift = c ⇒ |x − a| = c − shift
    const r = rng.pick([-3, -2, -1, 0, 1, 2, 4, 5] as const);
    const c = r + shift;
    const count = r > 0 ? 2 : r === 0 ? 1 : 0;
    const left = `|${poly([[1, 'x'], [-a, '']])}|${shift === 0 ? '' : shift > 0 ? ` + ${shift}` : ` - ${-shift}`}`;
    return {
      kind: 'single_choice',
      stem: `Скільки коренів має рівняння ${M(`${left} = ${c}`)}?`,
      correct: count === 0 ? 'жодного' : count === 1 ? 'один' : 'два',
      distractors: ['жодного', 'один', 'два', 'три', 'безліч'],
      steps: [`$|${poly([[1, 'x'], [-a, '']])}| = ${c} ${shift >= 0 ? '-' : '+'} ${Math.abs(shift)} = ${r}$.`, r > 0 ? 'Модуль дорівнює додатному числу — два корені.' : r === 0 ? 'Модуль дорівнює нулю — один корінь.' : "Модуль не може бути від'ємним — коренів немає."],
    };
  },
};

const absGraph: Prototype = {
  id: 'm16-abs-param',
  topic: 'm16',
  title: 'Параметр і модуль',
  difficulty: 3,
  rule: 'Графік $y = |x - a| + b$ — «галочка» з вершиною в точці $(a;\\ b)$. Пряма $y = c$ перетинає його двічі при $c > b$, один раз при $c = b$ і жодного разу при $c < b$.',
  generate(rng) {
    const a = rng.int(-5, 5);
    const b = rng.int(-6, 6);
    const want = rng.pick(['one', 'two', 'none'] as const);
    const left = `|${poly([[1, 'x'], [-a, '']])}|${b === 0 ? '' : b > 0 ? ` + ${b}` : ` - ${-b}`}`;
    const ans = want === 'one' ? `c = ${b}` : want === 'two' ? `c > ${b}` : `c < ${b}`;
    return {
      kind: 'single_choice',
      stem: `При яких значеннях ${M('c')} рівняння ${M(`${left} = c`)} має ${want === 'one' ? 'рівно один корінь' : want === 'two' ? 'два корені' : 'жодного кореня'}?`,
      correct: M(ans),
      distractors: [`c = ${b}`, `c > ${b}`, `c < ${b}`, `c = ${a}`, `c > ${a}`, `c < ${a}`, `c > ${-b}`].filter((x) => x !== ans).map(M),
      steps: [`$|${poly([[1, 'x'], [-a, '']])}| = c ${b >= 0 ? '-' : '+'} ${Math.abs(b)}$.`, `Один корінь, коли права частина $= 0$ ($c = ${b}$); два — коли додатна ($c > ${b}$); жодного — коли від'ємна ($c < ${b}$).`, `Відповідь: $${ans}$.`],
    };
  },
};

export const topic16: Topic = {
  id: 'm16',
  subject: 'math',
  number: 16,
  title: 'Рівняння з модулем і параметром',
  formulas: [
    { name: 'Дискримінант', tex: 'D = b^2 - 4ac' },
    { name: 'Модуль', tex: '|f(x)| = b > 0 \\iff f(x) = \\pm b' },
  ],
  prototypes: [absRoots, oneRoot, noRoots, absGraph],
};
