import { tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { M, quadHint } from './tex';

const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);
const P = (x: number | string, y: number | string, z: number | string) => `(${x};\\ ${y};\\ ${z})`;
const QUADS = [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 1, 2, 3], [6, 2, 3, 7], [8, 4, 1, 9]] as const;

const distance: Prototype = {
  id: 'm35-distance',
  topic: 'm35',
  title: 'Відстань між точками в просторі',
  difficulty: 1,
  rule: '$AB = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2 + (z_2 - z_1)^2}$',
  generate(rng) {
    const [dx, dy, dz, d] = rng.pick(QUADS);
    const a = [rng.int(-5, 5), rng.int(-5, 5), rng.int(-5, 5)];
    const s = () => (rng.next() < 0.5 ? 1 : -1);
    const b = [a[0] + s() * dx, a[1] + s() * dy, a[2] + s() * dz];
    return {
      kind: 'short_answer',
      stem: `Знайдіть відстань між точками ${M(`A${P(a[0], a[1], a[2])}`)} і ${M(`B${P(b[0], b[1], b[2])}`)}.`,
      value: d,
      steps: [`$AB = \\sqrt{${dx * dx} + ${dy * dy} + ${dz * dz}} = \\sqrt{${d * d}} = ${d}$.`],
      shortcut: quadHint(dx, dy, dz, d) ? [`Різниці координат $${dx}, ${dy}, ${dz}$ — це «просторова трійка» $${quadHint(dx, dy, dz, d)}$. Відстань $${d}$.`] : undefined,
    };
  },
};

const midpoint: Prototype = {
  id: 'm35-midpoint',
  topic: 'm35',
  title: 'Середина відрізка в просторі',
  difficulty: 1,
  rule: 'Кожна координата середини — півсума відповідних координат кінців.',
  generate(rng) {
    const m = [rng.int(-5, 5), rng.int(-5, 5), rng.int(-5, 5)];
    const h = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)];
    const a = m.map((v, i) => v - h[i]);
    const b = m.map((v, i) => v + h[i]);
    return {
      kind: 'single_choice',
      stem: `Знайдіть координати середини відрізка ${M('AB')}, якщо ${M(`A${P(a[0], a[1], a[2])}`)}, ${M(`B${P(b[0], b[1], b[2])}`)}.`,
      correct: M(P(m[0], m[1], m[2])),
      distractors: [M(P(a[0] + b[0], a[1] + b[1], a[2] + b[2])), M(P(h[0], h[1], h[2])), M(P(-m[0], -m[1], -m[2])), M(P(m[0], m[2], m[1])), M(P(m[0], -m[1], m[2]))],
      steps: [`$x = \\dfrac{${a[0]} + ${par(b[0])}}{2} = ${m[0]}$, $y = \\dfrac{${a[1]} + ${par(b[1])}}{2} = ${m[1]}$, $z = \\dfrac{${a[2]} + ${par(b[2])}}{2} = ${m[2]}$.`],
    };
  },
};

const symmetric: Prototype = {
  id: 'm35-symmetric',
  topic: 'm35',
  title: 'Симетрія точки',
  difficulty: 2,
  rule: 'Відносно початку координат змінюють знак усі координати; відносно осі — дві інші (не ту, що на осі); відносно координатної площини — лише та, якої немає в назві площини.',
  trap: 'Відносно площини $xy$ змінюється лише $z$, а відносно осі $Oz$ — навпаки, $x$ і $y$.',
  generate(rng) {
    const x = rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6] as const);
    const y = rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 7] as const);
    const z = rng.pick([-7, -5, -4, -3, -1, 1, 3, 4, 6, 8] as const);
    const cases = [
      { what: 'початку координат', r: [-x, -y, -z] },
      { what: 'площини $xy$', r: [x, y, -z] },
      { what: 'площини $xz$', r: [x, -y, z] },
      { what: 'площини $yz$', r: [-x, y, z] },
      { what: 'осі $Ox$', r: [x, -y, -z] },
      { what: 'осі $Oy$', r: [-x, y, -z] },
      { what: 'осі $Oz$', r: [-x, -y, z] },
    ];
    const c = rng.pick(cases);
    return {
      kind: 'single_choice',
      stem: `Знайдіть координати точки, симетричної точці ${M(`A${P(x, y, z)}`)} відносно ${c.what}.`,
      correct: M(P(c.r[0], c.r[1], c.r[2])),
      distractors: cases.filter((o) => o !== c).map((o) => M(P(o.r[0], o.r[1], o.r[2]))),
      steps: [`Симетрія відносно ${c.what}: ${M(P(c.r[0], c.r[1], c.r[2]))}.`],
    };
  },
};

const dot: Prototype = {
  id: 'm35-dot',
  topic: 'm35',
  title: 'Вектори в просторі',
  difficulty: 2,
  rule: '$|\\vec{a}| = \\sqrt{a_x^2 + a_y^2 + a_z^2}$; $\\;\\vec{a} \\cdot \\vec{b} = a_x b_x + a_y b_y + a_z b_z$.',
  generate(rng) {
    if (rng.next() < 0.5) {
      const [p, q, r, d] = rng.pick(QUADS);
      const v = [p, q, r].map((c) => (rng.next() < 0.5 ? -c : c));
      return {
        kind: 'short_answer',
        stem: `Знайдіть довжину вектора ${M(`\\vec{a}${P(v[0], v[1], v[2])}`)}.`,
        value: d,
        steps: [`$|\\vec{a}| = \\sqrt{${v.map((c) => `${par(c)}^2`).join(' + ')}} = \\sqrt{${d * d}} = ${d}$.`],
      };
    }
    const a = [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)];
    const b = [rng.int(-4, 5), rng.int(-4, 5), rng.int(-4, 5)];
    const v = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    return {
      kind: 'short_answer',
      stem: `Знайдіть скалярний добуток векторів ${M(`\\vec{a}${P(a[0], a[1], a[2])}`)} і ${M(`\\vec{b}${P(b[0], b[1], b[2])}`)}.`,
      value: v,
      steps: [`$${a.map((c, i) => `${par(c)} \\cdot ${par(b[i])}`).join(' + ')} = ${tnum(v)}$.`],
    };
  },
};

export const topic35: Topic = {
  id: 'm35',
  subject: 'math',
  number: 35,
  title: 'Координати і вектори у просторі',
  summary: [
    'У просторі в точки три координати $(x;\\ y;\\ z)$. Формули ті самі, що на площині, — лише додається третя координата.',
    'Відстань між точками і довжина вектора — корінь із суми трьох квадратів. Середина відрізка — півсуми координат.',
    'Симетрія: відносно початку координат змінюються всі знаки; відносно координатної площини — одна координата; відносно осі — дві.',
  ],
  formulas: [
    { name: 'Відстань', tex: 'AB = \\sqrt{(\\Delta x)^2 + (\\Delta y)^2 + (\\Delta z)^2}' },
    { name: 'Довжина вектора', tex: '|\\vec{a}| = \\sqrt{a_x^2 + a_y^2 + a_z^2}' },
    { name: 'Скалярний добуток', tex: '\\vec{a} \\cdot \\vec{b} = a_x b_x + a_y b_y + a_z b_z' },
  ],
  prototypes: [midpoint, distance, symmetric, dot],
};
