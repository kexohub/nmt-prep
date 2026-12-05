import type { Prototype, Topic } from '../../engine/types';
import { M, poly } from './tex';

const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);
const sys = (a: string, b: string) => `\\begin{cases} ${a} \\\\ ${b} \\end{cases}`;

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const eq = (a: number, b: number, c: number) => `${poly([[a, 'x'], [b, 'y']])} = ${c}`;

/**
 * Метод додавання крок за кроком: зрівнюємо коефіцієнти при y, додаємо або віднімаємо рівняння,
 * знаходимо x, потім підставляємо в перше рівняння і знаходимо y.
 */
export function eliminate(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number, x: number, y: number): string[] {
  const L = (Math.abs(b1) * Math.abs(b2)) / gcd(b1, b2);
  const [k1, k2] = [L / Math.abs(b1), L / Math.abs(b2)];
  const steps: string[] = [];
  if (k1 !== 1 || k2 !== 1) {
    const how = [k1 !== 1 ? `перше рівняння на $${k1}$` : '', k2 !== 1 ? `друге на $${k2}$` : ''].filter(Boolean).join(', ');
    steps.push(`Зрівняємо коефіцієнти при $y$ — домножимо ${how}\n⇒ ${M(sys(eq(k1 * a1, k1 * b1, k1 * c1), eq(k2 * a2, k2 * b2, k2 * c2)))}`);
  }
  const add = Math.sign(b1) !== Math.sign(b2);
  const D = add ? k1 * a1 + k2 * a2 : k1 * a1 - k2 * a2;
  const R = add ? k1 * c1 + k2 * c2 : k1 * c1 - k2 * c2;
  const res = D === 1 ? `$x = ${R}$` : `$${D === -1 ? '-' : D}x = ${R}$\n⇒ $x = ${x}$`;
  steps.push(
    add
      ? `При $y$ протилежні коефіцієнти ⇒ додаємо рівняння, $y$ зникає\n⇒ ${res}.`
      : `При $y$ однакові коефіцієнти ⇒ від першого рівняння віднімаємо друге, $y$ зникає\n⇒ ${res}.`,
  );
  const t = c1 - a1 * x;
  // Захист від помилки в обчисленнях: кроки мають збігатися з відповіддю (перевіряють тести на 1000 варіантах).
  if (R !== D * x || t !== b1 * y) throw new Error(`eliminate: ${D}x = ${R}, ${b1}y = ${t}`);
  const sub = `$${a1 === 1 ? '' : `${a1} \\cdot `}${par(x)} ${b1 < 0 ? '-' : '+'} ${Math.abs(b1) === 1 ? '' : Math.abs(b1)}y = ${c1}$`;
  steps.push(`Підставляємо $x = ${x}$ у перше рівняння\n⇒ ${sub}\n⇒ $${b1 === 1 ? '' : b1 === -1 ? '-' : b1}y = ${t}$${b1 === 1 ? '' : `\n⇒ $y = ${y}$`}.`);
  return steps;
}

const linear: Prototype = {
  id: 'm15-linear',
  topic: 'm15',
  title: 'Система лінійних рівнянь',
  difficulty: 1,
  rule: 'Метод додавання: домножте рівняння так, щоб коефіцієнти при одній змінній стали протилежними, і додайте рівняння.',
  trap: 'Знайшовши одну змінну, не забудьте знайти другу — у відповіді часто питають їх суму чи добуток.',
  generate(rng) {
    for (;;) {
      const x = rng.int(-6, 8);
      const y = rng.int(-6, 8);
      const a1 = rng.int(1, 4);
      const b1 = rng.pick([-3, -2, -1, 1, 2, 3] as const);
      const a2 = rng.int(1, 4);
      const b2 = rng.pick([-3, -2, -1, 1, 2, 3] as const);
      if (a1 * b2 - a2 * b1 === 0) continue;
      const ask = rng.pick(['sum', 'product', 'x'] as const);
      const v = ask === 'sum' ? x + y : ask === 'product' ? x * y : x;
      const e1 = `${poly([[a1, 'x'], [b1, 'y']])} = ${a1 * x + b1 * y}`;
      const e2 = `${poly([[a2, 'x'], [b2, 'y']])} = ${a2 * x + b2 * y}`;
      const what = ask === 'sum' ? M('x_0 + y_0') : ask === 'product' ? M('x_0 \\cdot y_0') : M('x_0');
      const [c1, c2] = [a1 * x + b1 * y, a2 * x + b2 * y];
      return {
        kind: 'short_answer',
        stem: `Розв'яжіть систему ${M(sys(e1, e2))} Якщо ${M('(x_0;\\ y_0)')} — її розв'язок, знайдіть ${what}.`,
        value: v,
        steps: [
          ...eliminate(a1, b1, c1, a2, b2, c2, x, y),
          ask === 'sum' ? `$x_0 + y_0 = ${x} + ${par(y)} = ${v}$.` : ask === 'product' ? `$x_0 \\cdot y_0 = ${par(x)} \\cdot ${par(y)} = ${v}$.` : `$x_0 = ${x}$.`,
        ],
      };
    }
  },
};

const symmetric: Prototype = {
  id: 'm15-symmetric',
  topic: 'm15',
  title: 'Сума і добуток',
  difficulty: 2,
  rule: '$x^2 + y^2 = (x + y)^2 - 2xy$ — не обов\'язково знаходити $x$ і $y$ окремо.',
  trap: '$(x + y)^2 = x^2 + 2xy + y^2$, тому віднімаємо саме $2xy$.',
  generate(rng) {
    const x = rng.int(-5, 9);
    const y = rng.int(-5, 9);
    const s = x + y;
    const p = x * y;
    const ask = rng.pick(['squares', 'reciprocal'] as const);
    if (ask === 'reciprocal' && p !== 0 && Number.isInteger((s / p) * 100)) {
      return {
        kind: 'short_answer',
        stem: `Відомо, що ${M(`x + y = ${s}`)} і ${M(`xy = ${p}`)}. Знайдіть ${M('\\dfrac{1}{x} + \\dfrac{1}{y}')}.`,
        value: s / p,
        steps: [`$\\dfrac{1}{x} + \\dfrac{1}{y} = \\dfrac{x + y}{xy} = \\dfrac{${s}}{${p}}$.`],
      };
    }
    return {
      kind: 'short_answer',
      stem: `Відомо, що ${M(`x + y = ${s}`)} і ${M(`xy = ${p}`)}. Знайдіть ${M('x^2 + y^2')}.`,
      value: x * x + y * y,
      steps: [`$x^2 + y^2 = (x + y)^2 - 2xy = ${par(s)}^2 - 2 \\cdot ${par(p)} = ${s * s} ${-2 * p < 0 ? '-' : '+'} ${Math.abs(2 * p)} = ${x * x + y * y}$.`],
    };
  },
};

const inequalities: Prototype = {
  id: 'm15-inequalities',
  topic: 'm15',
  title: 'Система нерівностей',
  difficulty: 2,
  rule: 'Розв\'яжіть кожну нерівність окремо і знайдіть перетин розв\'язків.',
  trap: 'Ділячи нерівність на від\'ємне число, змініть знак.',
  generate(rng) {
    for (;;) {
      const lo = rng.int(-6, 3);
      const hi = lo + rng.int(2, 8);
      const k1 = rng.pick([2, 3, -2, -3] as const);
      const k2 = rng.int(1, 4);
      const strictLo = rng.next() < 0.5;
      const strictHi = rng.next() < 0.5;
      // k1·x (> або <) k1·lo  ⇒ x > lo (знак залежить від знака k1)
      const s1 = k1 > 0 ? (strictLo ? '>' : '\\ge') : strictLo ? '<' : '\\le';
      const b2 = rng.int(-5, 5);
      const s2 = strictHi ? '<' : '\\le';
      const e1 = `${k1}x ${s1} ${k1 * lo}`;
      const e2 = `${poly([[k2, 'x'], [b2, '']])} ${s2} ${k2 * hi + b2}`;
      const first = strictLo ? lo + 1 : lo;
      const last = strictHi ? hi - 1 : hi;
      const count = last - first + 1;
      if (count <= 0) continue;
      return {
        kind: 'short_answer',
        stem: `Скільки цілих розв'язків має система нерівностей ${M(sys(e1, e2))}?`,
        value: count,
        steps: [
          `Перша: ділимо обидві частини на $${k1}$${k1 < 0 ? ' — число від\'ємне, тому знак нерівності змінюємо' : ''}\n⇒ $x ${strictLo ? '>' : '\\ge'} ${lo}$.`,
          b2 === 0 && k2 === 1
            ? `Друга вже має вигляд $x ${s2} ${hi}$.`
            : `Друга: ${b2 !== 0 ? `переносимо $${b2}$ у праву частину зі зміною знака\n⇒ $${poly([[k2, 'x']])} ${s2} ${k2 * hi}$` : ''}${k2 !== 1 ? `${b2 !== 0 ? '\n⇒ ділимо на' : 'ділимо на'} $${k2}$\n⇒ $x ${s2} ${hi}$` : ''}.`,
          `Обидві разом ⇒ $${lo} ${strictLo ? '<' : '\\le'} x ${s2} ${hi}$.`,
          `Цілі числа ${count <= 7 ? `$${Array.from({ length: count }, (_, i) => first + i).join(';\\ ')}$` : `від $${first}$ до $${last}$`}\n⇒ їх $${count}$.`,
        ],
      };
    }
  },
};

const substitution: Prototype = {
  id: 'm15-substitution',
  topic: 'm15',
  title: 'Нелінійна система підстановкою',
  difficulty: 3,
  rule: 'Виразіть з лінійного рівняння одну змінну і підставте в інше рівняння.',
  generate(rng) {
    for (;;) {
      const x1 = rng.int(-4, 6);
      const x2 = rng.int(-4, 6);
      if (x1 === x2) continue;
      const k = rng.pick([1, -1, 2] as const);
      const c = rng.int(-5, 5);
      // y = kx + c і y = x² + px + q, де корені x1, x2: x² + px + q − kx − c = (x − x1)(x − x2)
      const p = -(x1 + x2) + k;
      const q = x1 * x2 + c;
      const ys = [k * x1 + c, k * x2 + c];
      const v = x1 + ys[0] + x2 + ys[1];
      return {
        kind: 'short_answer',
        stem: `Розв'яжіть систему ${M(sys(`y = ${poly([[k, 'x'], [c, '']])}`, `y = ${poly([[1, 'x^2'], [p, 'x'], [q, '']])}`))} У відповіді запишіть суму всіх значень ${M('x')} і ${M('y')} усіх розв'язків.`,
        value: v,
        steps: [
          `Прирівнюємо: $${poly([[1, 'x^2'], [p, 'x'], [q, '']])} = ${poly([[k, 'x'], [c, '']])}$, тобто $${poly([[1, 'x^2'], [p - k, 'x'], [q - c, '']])} = 0$.`,
          `За теоремою Вієта: $x_1 + x_2 = ${x1 + x2}$, $x_1 \\cdot x_2 = ${x1 * x2}$\n⇒ $x_1 = ${x1}$, $x_2 = ${x2}$.`,
          `Підставляємо в $y = ${poly([[k, 'x'], [c, '']])}$\n⇒ $y_1 = ${ys[0]}$, $y_2 = ${ys[1]}$.`,
          `Сума: $${x1} + ${par(ys[0])} + ${par(x2)} + ${par(ys[1])} = ${v}$.`,
        ],
      };
    }
  },
};

export const topic15: Topic = {
  id: 'm15',
  subject: 'math',
  number: 15,
  title: 'Системи рівнянь і нерівностей',
  formulas: [
    { name: 'Сума квадратів', tex: 'x^2 + y^2 = (x + y)^2 - 2xy' },
    { name: 'Сума обернених', tex: '\\dfrac{1}{x} + \\dfrac{1}{y} = \\dfrac{x + y}{xy}' },
  ],
  prototypes: [linear, inequalities, symmetric, substitution],
};
