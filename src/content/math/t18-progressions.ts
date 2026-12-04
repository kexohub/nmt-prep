import { num, tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { frac, M } from './tex';

const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);

const arithNth: Prototype = {
  id: 'm18-arith-nth',
  topic: 'm18',
  title: 'n-й член арифметичної прогресії',
  difficulty: 1,
  rule: '$a_n = a_1 + (n - 1)d$',
  trap: 'Множимо різницю на $n - 1$, а не на $n$: від першого члена до $n$-го — $n - 1$ кроків.',
  generate(rng) {
    const a1 = rng.int(-10, 15);
    const d = rng.pick([-4, -3, -2, 2, 3, 4, 5, 6] as const);
    const n = rng.int(6, 25);
    const an = a1 + (n - 1) * d;
    const seq = [a1, a1 + d, a1 + 2 * d].join('; ');
    return {
      kind: 'short_answer',
      stem: `Арифметична прогресія починається так: ${seq}; … Знайдіть її ${n}-й член.`,
      value: an,
      steps: [`$a_1 = ${a1}$, $d = ${a1 + d} - ${par(a1)} = ${d}$.`, `$a_{${n}} = ${a1} + ${n - 1} \\cdot ${par(d)} = ${an}$.`],
    };
  },
};

const arithSum: Prototype = {
  id: 'm18-arith-sum',
  topic: 'm18',
  title: 'Сума арифметичної прогресії',
  difficulty: 2,
  rule: '$S_n = \\dfrac{a_1 + a_n}{2} \\cdot n = \\dfrac{2a_1 + (n - 1)d}{2} \\cdot n$',
  generate(rng) {
    const a1 = rng.int(-5, 12);
    const d = rng.pick([-3, -2, 2, 3, 4, 5] as const);
    const n = rng.int(5, 20);
    const an = a1 + (n - 1) * d;
    const S = ((a1 + an) * n) / 2;
    return {
      kind: 'short_answer',
      stem: `В арифметичній прогресії ${M(`a_1 = ${a1}`)}, ${M(`d = ${d}`)}. Знайдіть суму перших ${n} її членів.`,
      value: S,
      steps: [`$a_{${n}} = ${a1} + ${n - 1} \\cdot ${par(d)} = ${an}$.`, `$S_{${n}} = \\dfrac{${a1} + ${par(an)}}{2} \\cdot ${n} = ${tnum(S)}$.`],
    };
  },
};

const arithD: Prototype = {
  id: 'm18-arith-d',
  topic: 'm18',
  title: 'Різниця прогресії за двома членами',
  difficulty: 2,
  rule: '$a_m - a_k = (m - k)d$, тому $d = \\dfrac{a_m - a_k}{m - k}$.',
  trap: 'Ділимо на різницю номерів $m - k$, а не на $m$.',
  generate(rng) {
    const d = rng.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7] as const);
    const a1 = rng.int(-10, 10);
    const k = rng.int(2, 6);
    const m = k + rng.int(2, 7);
    const ak = a1 + (k - 1) * d;
    const am = a1 + (m - 1) * d;
    return {
      kind: 'single_choice',
      stem: `В арифметичній прогресії ${M(`a_{${k}} = ${ak}`)}, ${M(`a_{${m}} = ${am}`)}. Знайдіть різницю прогресії.`,
      correct: num(d),
      distractors: [num(-d), num((am - ak) / m, 1), num(am - ak), num((am - ak) / (m - k + 1), 1), num(d + 1), num(a1)],
      steps: [`$a_{${m}} - a_{${k}} = (${m} - ${k})d$.`, `$${am} - ${par(ak)} = ${m - k}d$, тобто $${am - ak} = ${m - k}d$.`, `$d = ${d}$.`],
    };
  },
};

const geomNth: Prototype = {
  id: 'm18-geom-nth',
  topic: 'm18',
  title: 'n-й член геометричної прогресії',
  difficulty: 2,
  rule: '$b_n = b_1 \\cdot q^{n - 1}$',
  trap: 'Знаменник прогресії множиться, а не додається: $b_2 = b_1 \\cdot q$.',
  generate(rng) {
    const q = rng.pick([2, 3, -2, -3] as const);
    const b1 = rng.pick([1, 2, 3, 5, -1, -2] as const);
    const n = q === 2 || q === -2 ? rng.int(4, 8) : rng.int(4, 6);
    const bn = b1 * q ** (n - 1);
    return {
      kind: 'single_choice',
      stem: `Геометрична прогресія задана умовами ${M(`b_1 = ${b1}`)}, ${M(`q = ${q}`)}. Знайдіть ${M(`b_{${n}}`)}.`,
      correct: num(bn),
      distractors: [num(b1 * q ** n), num(b1 * q ** (n - 2)), num(-bn), num(b1 + (n - 1) * q), num(b1 * q * (n - 1)), num(b1 * Math.abs(q) ** (n - 1) === bn ? -bn * q : b1 * Math.abs(q) ** (n - 1))],
      steps: [`$b_{${n}} = b_1 \\cdot q^{${n - 1}} = ${b1} \\cdot ${par(q)}^{${n - 1}} = ${b1} \\cdot ${par(q ** (n - 1))} = ${bn}$.`],
    };
  },
};

const geomInfinite: Prototype = {
  id: 'm18-geom-infinite',
  topic: 'm18',
  title: 'Нескінченно спадна геометрична прогресія',
  difficulty: 3,
  rule: 'Якщо $|q| < 1$, сума всіх членів $S = \\dfrac{b_1}{1 - q}$.',
  trap: 'У знаменнику $1 - q$: для $q = -\\dfrac{1}{2}$ це $1 + \\dfrac{1}{2} = \\dfrac{3}{2}$.',
  generate(rng) {
    const [qp, qq] = rng.pick([[1, 2], [1, 3], [-1, 2], [-1, 3], [2, 3], [1, 4], [3, 4], [-1, 4]] as const);
    const b1 = rng.pick([2, 3, 4, 6, 8, 9, 12] as const);
    // S = b1 / (1 - qp/qq) = b1·qq / (qq − qp)
    const p = b1 * qq;
    const r = qq - qp;
    const second = b1 * qp;
    return {
      kind: 'single_choice',
      stem: `Знайдіть суму нескінченно спадної геометричної прогресії ${M(`${b1};\\ ${frac(second, qq)};\\ \\ldots`)}.`,
      correct: M(frac(p, r)),
      distractors: [M(frac(b1 * qq, qq + qp)), M(frac(b1 * qp, r)), M(frac(b1 * (qq - qp), qq)), M(frac(2 * b1, 1)), M(frac(b1 * qq, Math.abs(qp))), M(frac(p + qq, r))],
      steps: [
        `$b_1 = ${b1}$, $q = ${frac(second, qq)} : ${b1} = ${frac(qp, qq)}$.`,
        `$S = \\dfrac{${b1}}{1 - ${qp < 0 ? `\\left(${frac(qp, qq)}\\right)` : frac(qp, qq)}} = \\dfrac{${b1}}{${frac(r, qq)}} = ${frac(p, r)}$.`,
      ],
    };
  },
};

export const topic18: Topic = {
  id: 'm18',
  subject: 'math',
  number: 18,
  title: 'Арифметична і геометрична прогресії',
  summary: [
    'Арифметична прогресія: кожен наступний член більший за попередній на одне й те саме число $d$ (різниця). Геометрична: кожен наступний член у $q$ разів більший (знаменник).',
    'Щоб дійти від першого члена до $n$-го, треба зробити $n - 1$ крок — звідси $(n - 1)$ у формулах.',
    'Якщо $|q| < 1$, члени геометричної прогресії швидко зменшуються, і сума всіх (нескінченної кількості) членів скінченна: $S = \\dfrac{b_1}{1 - q}$.',
  ],
  formulas: [
    { name: 'Арифметична: n-й член', tex: 'a_n = a_1 + (n - 1)d' },
    { name: 'Арифметична: сума', tex: 'S_n = \\dfrac{a_1 + a_n}{2} \\cdot n' },
    { name: 'Геометрична: n-й член', tex: 'b_n = b_1 q^{n - 1}' },
    { name: 'Геометрична: сума', tex: 'S_n = \\dfrac{b_1 (q^n - 1)}{q - 1}' },
    { name: 'Нескінченно спадна', tex: 'S = \\dfrac{b_1}{1 - q},\\ |q| < 1' },
  ],
  prototypes: [arithNth, arithSum, geomNth, arithD, geomInfinite],
};
