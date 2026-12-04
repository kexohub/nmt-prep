import type { Prototype, Topic } from '../../engine/types';
import type { P } from '../../engine/figure';
import { tnum } from '../../engine/format';
import { n } from './fig';
import { brokenLine, brokenZeros, frame, plot } from './graphs';
import { M, poly, pt } from './tex';

const nonZero = (rng: { int(a: number, b: number): number }, min: number, max: number) => {
  for (;;) {
    const v = rng.int(min, max);
    if (v !== 0) return v;
  }
};
/** Число в дужках, якщо від'ємне: 3 → 3, −3 → (−3). */
const par = (x: number) => (x < 0 ? `(${x})` : `${x}`);

const linValue: Prototype = {
  id: 'm19-lin-value',
  topic: 'm19',
  title: 'Значення лінійної функції',
  difficulty: 1,
  rule: 'Щоб знайти $f(x_0)$, підставте $x_0$ замість $x$ у формулу функції.',
  trap: "Підставляючи від'ємне число, беріть його в дужки: $-2 \\cdot (-3) = 6$.",
  generate(rng) {
    const k = nonZero(rng, -6, 6);
    const b = rng.int(-9, 9);
    const x0 = nonZero(rng, -6, 6);
    const v = k * x0 + b;
    return {
      kind: 'short_answer',
      stem: `Функцію задано формулою ${M(`f(x) = ${poly([[k, 'x'], [b, '']])}`)}. Знайдіть ${M(`f(${x0})`)}.`,
      value: v,
      steps: [`$f(${x0}) = ${k} \\cdot ${par(x0)}${b === 0 ? '' : b > 0 ? ` + ${b}` : ` - ${-b}`} = ${v}$.`],
    };
  },
};

const linZero: Prototype = {
  id: 'm19-lin-zero',
  topic: 'm19',
  title: 'Перетин графіка з осями',
  difficulty: 1,
  rule: 'З віссю $Ox$: $y = 0$, розв\'язуємо рівняння $kx + b = 0$. З віссю $Oy$: $x = 0$, тоді $y = b$.',
  trap: 'Точка на осі $Ox$ має вигляд $(x;\\ 0)$, а на осі $Oy$ — $(0;\\ y)$. Не переплутайте порядок координат.',
  generate(rng) {
    const r = nonZero(rng, -6, 6);
    const k = nonZero(rng, -4, 4);
    const b = -k * r;
    const axisX = rng.next() < 0.6;
    const f = poly([[k, 'x'], [b, '']]);
    if (axisX) {
      return {
        kind: 'single_choice',
        stem: `Укажіть координати точки перетину графіка функції ${M(`y = ${f}`)} з віссю ${M('Ox')}.`,
        correct: M(pt(r, 0)),
        distractors: [M(pt(0, r)), M(pt(-r, 0)), M(pt(0, b)), M(pt(b, 0)), M(pt(0, -r)), M(pt(k, 0))],
        steps: [`На осі $Ox$ маємо $y = 0$: $${f} = 0$.`, `$${k === 1 ? '' : k === -1 ? '-' : k}x = ${-b}$, звідки $x = ${r}$.`, `Точка $${pt(r, 0)}$.`],
        solutionFigure: lineFig(k, b, [r, 0], fmt2(r, 0)),
      };
    }
    return {
      kind: 'single_choice',
      stem: `Укажіть координати точки перетину графіка функції ${M(`y = ${f}`)} з віссю ${M('Oy')}.`,
      correct: M(pt(0, b)),
      distractors: [M(pt(b, 0)), M(pt(0, k)), M(pt(r, 0)), M(pt(0, -b)), M(pt(0, r)), M(pt(k, b))],
      steps: [`На осі $Oy$ маємо $x = 0$: $y = ${k} \\cdot 0 ${b > 0 ? '+' : '-'} ${Math.abs(b)} = ${b}$.`, `Точка $${pt(0, b)}$.`],
      solutionFigure: lineFig(k, b, [0, b], fmt2(0, b)),
    };
  },
};

const slope: Prototype = {
  id: 'm19-slope',
  topic: 'm19',
  title: 'Кутовий коефіцієнт прямої',
  difficulty: 2,
  rule: 'Пряма через точки $(x_1;\\ y_1)$ і $(x_2;\\ y_2)$ має кутовий коефіцієнт $k = \\dfrac{y_2 - y_1}{x_2 - x_1}$.',
  trap: 'У чисельнику різниця $y$, у знаменнику — різниця $x$, і обидві в одному порядку.',
  generate(rng) {
    const k = nonZero(rng, -5, 5);
    const b = rng.int(-6, 6);
    const x1 = rng.int(-4, 3);
    const x2 = x1 + rng.int(1, 4);
    const [y1, y2] = [k * x1 + b, k * x2 + b];
    return {
      kind: 'short_answer',
      stem: `Графік лінійної функції ${M('y = kx + b')} проходить через точки ${M(`A${pt(x1, y1)}`)} і ${M(`B${pt(x2, y2)}`)}. Знайдіть ${M('k')}.`,
      value: k,
      steps: [`$k = \\dfrac{${y2} - ${par(y1)}}{${x2} - ${par(x1)}} = \\dfrac{${y2 - y1}}{${x2 - x1}} = ${k}$.`],
      solutionFigure: plot({
        x: [x1 - 1, x2 + 1],
        y: [Math.min(y1, y2) - 1, Math.max(y1, y2) + 1],
        polys: [{ pts: [[x1 - 1, y1 - k], [x2 + 1, y2 + k]] }, { pts: [[x1, y1], [x2, y1], [x2, y2]], bold: false, dash: true }],
        marks: [{ at: [x1, y1], label: 'A', push: [-1, k > 0 ? 1 : -1] }, { at: [x2, y2], label: 'B', push: [1, k > 0 ? -1 : 1] }],
        texts: [{ at: [(x1 + x2) / 2, y1], s: `Δx = ${x2 - x1}`, push: [0, k > 0 ? -1 : 1], small: true }, { at: [x2, (y1 + y2) / 2], s: `Δy = ${fmt(y2 - y1)}`, push: [1, 0], small: true }],
      }),
    };
  },
};

/** Парабола y = a(x − p)² + q, записана у вигляді ax² + bx + c. */
function parabola(rng: { int(a: number, b: number): number; pick<T>(x: readonly T[]): T }) {
  const a = rng.pick([1, -1, 2, -2] as const);
  const p = nonZero(rng, -4, 4);
  const q = rng.int(-6, 6);
  const b = -2 * a * p;
  const c = a * p * p + q;
  return { a, p, q, b, c, f: poly([[a, 'x^2'], [b, 'x'], [c, '']]) };
}

const vertex: Prototype = {
  id: 'm19-vertex',
  topic: 'm19',
  title: 'Вершина параболи',
  difficulty: 2,
  rule: 'Вершина параболи $y = ax^2 + bx + c$: $x_0 = -\\dfrac{b}{2a}$, $y_0 = y(x_0)$.',
  trap: 'У формулі $x_0 = -\\dfrac{b}{2a}$ легко загубити мінус або двійку в знаменнику.',
  generate(rng) {
    const { a, p, q, b, c, f } = parabola(rng);
    return {
      kind: 'single_choice',
      stem: `Укажіть координати вершини параболи ${M(`y = ${f}`)}.`,
      correct: M(pt(p, q)),
      distractors: [M(pt(-p, q)), M(pt(p, -q)), M(pt(q, p)), M(pt(-p, -q)), M(pt(-b / a, q)), M(pt(p, q + a))],
      steps: [
        `$x_0 = -\\dfrac{b}{2a} = -\\dfrac{${b}}{2 \\cdot ${par(a)}} = ${p}$.`,
        `$y_0 = ${a} \\cdot ${par(p)}^2 + ${par(b)} \\cdot ${par(p)} + ${par(c)} = ${q}$.`,
        `Вершина: $${pt(p, q)}$.`,
      ],
      solutionFigure: parabolaFig(a, p, q),
    };
  },
};

const range: Prototype = {
  id: 'm19-range',
  topic: 'm19',
  title: 'Область значень квадратичної функції',
  difficulty: 3,
  rule: 'Якщо $a > 0$, вітки параболи напрямлені вгору і $E(y) = [y_0;\\ +\\infty)$; якщо $a < 0$ — вниз і $E(y) = (-\\infty;\\ y_0]$.',
  trap: 'Область значень залежить від $y_0$ вершини, а не від $x_0$.',
  generate(rng) {
    for (;;) {
      const { a, p, q, f } = parabola(rng);
      if (p === q) continue;
      const up = (y: number) => `[${y};\\ +\\infty)`;
      const down = (y: number) => `(-\\infty;\\ ${y}]`;
      const ans = a > 0 ? up(q) : down(q);
      return {
        kind: 'single_choice',
        stem: `Знайдіть область значень функції ${M(`y = ${f}`)}.`,
        correct: M(ans),
        distractors: [M(a > 0 ? down(q) : up(q)), M(a > 0 ? up(p) : down(p)), M(a > 0 ? down(p) : up(p)), M('(-\\infty;\\ +\\infty)'), M(a > 0 ? `(${q};\\ +\\infty)` : `(-\\infty;\\ ${q})`), M(a > 0 ? up(-q) : down(-q))],
        steps: [
          `Вершина: $x_0 = ${p}$, $y_0 = y(${p}) = ${q}$.`,
          a > 0 ? `$a = ${a} > 0$, вітки вгору, тому найменше значення $${q}$.` : `$a = ${a} < 0$, вітки вниз, тому найбільше значення $${q}$.`,
          `$E(y) = ${ans}$.`,
        ],
        solutionFigure: parabolaFig(a, p, q, { hline: true }),
      };
    }
  },
};

const domain: Prototype = {
  id: 'm19-domain',
  topic: 'm19',
  title: 'Область визначення',
  difficulty: 2,
  rule: "Під коренем парного степеня — невід'ємне число; на нуль ділити не можна.",
  trap: 'Для $\\sqrt{x - a}$ межа $x = a$ входить (квадратна дужка), а для $\\dfrac{1}{x - a}$ — виключається.',
  generate(rng) {
    const a = nonZero(rng, -7, 7);
    const kind = rng.pick(['sqrt', 'sqrtRev', 'frac', 'sqrtFrac'] as const);
    const xa = poly([[1, 'x'], [-a, '']]);
    const ax = poly([[a, ''], [-1, 'x']]);
    const right = `[${a};\\ +\\infty)`;
    const left = `(-\\infty;\\ ${a}]`;
    const rightOpen = `(${a};\\ +\\infty)`;
    const leftOpen = `(-\\infty;\\ ${a})`;
    const notA = `(-\\infty;\\ ${a}) \\cup (${a};\\ +\\infty)`;
    const neg = `[${-a};\\ +\\infty)`;
    const table = {
      sqrt: { f: `\\sqrt{${xa}}`, ans: right, cond: `$${xa} \\ge 0$, тобто $x \\ge ${a}$.` },
      sqrtRev: { f: `\\sqrt{${ax}}`, ans: left, cond: `$${ax} \\ge 0$, тобто $x \\le ${a}$.` },
      frac: { f: `\\dfrac{5}{${xa}}`, ans: notA, cond: `$${xa} \\ne 0$, тобто $x \\ne ${a}$.` },
      sqrtFrac: { f: `\\dfrac{1}{\\sqrt{${xa}}}`, ans: rightOpen, cond: `Під коренем додатне число (бо корінь у знаменнику): $${xa} > 0$, тобто $x > ${a}$.` },
    } as const;
    const { f, ans, cond } = table[kind];
    return {
      kind: 'single_choice',
      stem: `Знайдіть область визначення функції ${M(`y = ${f}`)}.`,
      correct: M(ans),
      distractors: [right, left, rightOpen, leftOpen, notA, neg, '(-\\infty;\\ +\\infty)'].filter((s) => s !== ans).map(M),
      steps: [cond, `$D(y) = ${ans}$.`],
    };
  },
};

const monotone: Prototype = {
  id: 'm19-monotone',
  topic: 'm19',
  title: 'Зростання і спадання параболи',
  difficulty: 3,
  rule: 'Для $a > 0$ парабола спадає на $(-\\infty;\\ x_0]$ і зростає на $[x_0;\\ +\\infty)$; для $a < 0$ — навпаки.',
  generate(rng) {
    const { a, p, q, f } = parabola(rng);
    const grows = rng.next() < 0.5;
    const right = `[${p};\\ +\\infty)`;
    const left = `(-\\infty;\\ ${p}]`;
    const ans = (a > 0) === grows ? right : left;
    return {
      kind: 'single_choice',
      stem: `Укажіть проміжок, на якому функція ${M(`y = ${f}`)} ${grows ? 'зростає' : 'спадає'}.`,
      correct: M(ans),
      distractors: [ans === right ? left : right, `[${-p};\\ +\\infty)`, `(-\\infty;\\ ${-p}]`, '(-\\infty;\\ +\\infty)', `[${q};\\ +\\infty)`].filter((s) => s !== ans).map(M),
      steps: [
        `Вершина: $x_0 = -\\dfrac{b}{2a} = ${p}$.`,
        a > 0 ? 'Вітки вгору: ліворуч від вершини функція спадає, праворуч — зростає.' : 'Вітки вниз: ліворуч від вершини функція зростає, праворуч — спадає.',
        `Отже, функція ${grows ? 'зростає' : 'спадає'} на $${ans}$.`,
      ],
      solutionFigure: parabolaFig(a, p, q, { vline: true }),
    };
  },
};

/** Парабола y = a(x − p)² + q на клітинках, з вершиною. */
function parabolaFig(a: number, p: number, q: number, extra: { hline?: boolean; vline?: boolean } = {}) {
  const f = (x: number) => a * (x - p) ** 2 + q;
  return plot({
    x: [p - 3.2, p + 3.2],
    y: a > 0 ? [Math.min(q, 0) - 1, Math.max(q, 0) + 6] : [Math.min(q, 0) - 6, Math.max(q, 0) + 1],
    curves: [{ f, from: p - 4, to: p + 4 }],
    marks: [{ at: [p, q], label: `(${p}; ${q})`, push: a > 0 ? [1, -1] : [1, 1], guides: !extra.hline && !extra.vline }],
    hlines: extra.hline ? [q] : [],
    vlines: extra.vline ? [p] : [],
  });
}

const fmt = (x: number) => n(x).replace('-', '−');
const fmt2 = (x: number, y: number) => `(${fmt(x)}; ${fmt(y)})`;

/** Пряма y = kx + b з позначеною точкою. */
function lineFig(k: number, b: number, at: P, label: string) {
  const xr: [number, number] = [Math.min(at[0], 0) - 2, Math.max(at[0], 0) + 2];
  const ys = [k * xr[0] + b, k * xr[1] + b];
  return plot({ x: xr, y: [Math.min(...ys), Math.max(...ys)], polys: [{ pts: [[xr[0], ys[0]], [xr[1], ys[1]]] }], marks: [{ at, label, push: [k > 0 ? -1 : 1, 1] }] });
}

const graphRead: Prototype = {
  id: 'm19-graph-read',
  topic: 'm19',
  title: 'Читаємо графік функції',
  difficulty: 1,
  rule: 'Значення $f(x_0)$ — це ордината ($y$) точки графіка з абсцисою $x_0$. Нулі функції — абсциси точок, де графік перетинає або торкається осі $Ox$.',
  trap: 'Не плутайте $x$ і $y$: $f(x_0)$ шукаємо по вертикалі, над (під) точкою $x_0$ на осі $Ox$.',
  generate(rng) {
    const pts = brokenLine(rng, 4);
    const [a, b] = [pts[0][0], pts[pts.length - 1][0]];
    const ys = pts.map((p) => p[1]);
    const zeros = brokenZeros(pts);
    const kind = rng.pick(['value', 'value', 'max', 'min', 'zeros'] as const);
    const graph = { ...frame(pts), polys: [{ pts }], marks: [{ at: pts[0] }, { at: pts[pts.length - 1] }] };
    const stem0 = `На рисунку зображено графік функції ${M('y = f(x)')}, визначеної на відрізку ${M(`[${a};\\ ${b}]`)}.`;
    const figure = plot(graph);
    if (kind === 'value') {
      const [x0, v] = pts[rng.int(1, pts.length - 1)];
      return {
        kind: 'short_answer',
        stem: `${stem0} Знайдіть ${M(`f(${x0})`)}.`,
        value: v,
        figure,
        steps: [`Знаходимо на осі $Ox$ точку $x = ${x0}$ і йдемо ${v >= 0 ? 'вгору' : 'вниз'} до графіка.`, `Точка графіка: $${pt(x0, v)}$, тому $f(${x0}) = ${v}$.`],
        solutionFigure: plot({ ...graph, marks: [...graph.marks, { at: [x0, v], label: fmt2(x0, v), guides: true }] }),
      };
    }
    if (kind === 'zeros') {
      const zs = zeros.map((z) => `$${tnum(z)}$`).join(', ');
      return {
        kind: 'short_answer',
        stem: `${stem0} Скільки нулів має функція?`,
        value: zeros.length,
        figure,
        steps: [zeros.length ? `Графік перетинає (або торкається) вісь $Ox$ у точках з абсцисами ${zs}.` : 'Графік не перетинає вісь $Ox$.', `Нулів: $${zeros.length}$.`],
        solutionFigure: plot({ ...graph, marks: [...graph.marks, ...zeros.map((z) => ({ at: [z, 0] as P }))] }),
      };
    }
    const v = kind === 'max' ? Math.max(...ys) : Math.min(...ys);
    const at = pts.find((p) => p[1] === v)!;
    return {
      kind: 'short_answer',
      stem: `${stem0} Знайдіть ${kind === 'max' ? 'найбільше' : 'найменше'} значення функції.`,
      value: v,
      figure,
      steps: [`${kind === 'max' ? 'Найвища' : 'Найнижча'} точка графіка: $${pt(at[0], v)}$.`, `Значення функції — це $y$, тому відповідь $${v}$ (а не $x = ${at[0]}$).`],
      solutionFigure: plot({ ...graph, marks: [...graph.marks, { at, label: fmt2(at[0], v), guides: true, push: kind === 'max' ? [0, 1] : [0, -1] }] }),
    };
  },
};

const graphMonotone: Prototype = {
  id: 'm19-graph-monotone',
  topic: 'm19',
  title: 'Проміжки монотонності за графіком',
  difficulty: 2,
  rule: 'Функція зростає там, де графік іде вгору (зліва направо), і спадає, де йде вниз. Проміжок записуємо значеннями $x$.',
  trap: 'Проміжок — це значення $x$ (по горизонталі), а не $y$.',
  generate(rng) {
    const pts = brokenLine(rng, 4);
    const [a, b] = [pts[0][0], pts[pts.length - 1][0]];
    const grows = rng.next() < 0.5;
    const pieces = pts.slice(0, -1).map((p, i) => ({ l: p[0], r: pts[i + 1][0], up: pts[i + 1][1] > p[1], y: [Math.min(p[1], pts[i + 1][1]), Math.max(p[1], pts[i + 1][1])] }));
    const good = pieces.filter((s) => s.up === grows);
    const right = rng.pick(good);
    const iv = (l: number, r: number) => M(`[${l};\\ ${r}]`);
    // Хибний варіант не може бути частиною правильної ділянки, бо тоді він теж правильний.
    const inside = (l: number, r: number) => good.some((s) => l >= s.l && r <= s.r);
    const cand: [number, number][] = [
      ...pieces.filter((s) => s.up !== grows).map((s) => [s.l, s.r] as [number, number]),
      [right.y[0], right.y[1]],
      [a, b],
      [right.l - 1, right.r],
      [right.l, right.r + 1],
      [Math.min(right.l, pts[0][0]), Math.max(right.r, 0)],
    ];
    const distractors = cand.filter(([l, r]) => l < r && !inside(l, r)).map(([l, r]) => iv(l, r));
    const graph = { ...frame(pts), polys: [{ pts }], marks: [{ at: pts[0] }, { at: pts[pts.length - 1] }] };
    return {
      kind: 'single_choice',
      stem: `На рисунку зображено графік функції ${M('y = f(x)')}, визначеної на відрізку ${M(`[${a};\\ ${b}]`)}. Укажіть проміжок, на якому функція ${grows ? 'зростає' : 'спадає'}.`,
      correct: iv(right.l, right.r),
      distractors,
      figure: plot(graph),
      steps: [
        `Ідемо по графіку зліва направо: від $x = ${right.l}$ до $x = ${right.r}$ графік ${grows ? 'піднімається' : 'опускається'}.`,
        `Отже, функція ${grows ? 'зростає' : 'спадає'} на $[${right.l};\\ ${right.r}]$.`,
      ],
      solutionFigure: plot({ ...graph, vlines: [right.l, right.r], marks: [...graph.marks, { at: pts.find((p) => p[0] === right.l)! }, { at: pts.find((p) => p[0] === right.r)! }] }),
    };
  },
};

const lineGraph: Prototype = {
  id: 'm19-line-graph',
  topic: 'm19',
  title: 'Формула прямої за графіком',
  difficulty: 2,
  rule: 'У формулі $y = kx + b$ число $b$ — точка перетину з віссю $Oy$, а $k$ — на скільки змінюється $y$, коли $x$ збільшується на 1 (вгору — плюс, вниз — мінус).',
  trap: 'Якщо пряма йде вниз (зліва направо), то $k < 0$.',
  generate(rng) {
    const k = rng.pick([-3, -2, -1, 1, 2, 3] as const);
    const b = nonZero(rng, -4, 4);
    const f = (x: number) => k * x + b;
    const F = (kk: number, bb: number) => M(`y = ${poly([[kk, 'x'], [bb, '']])}`);
    const xr: [number, number] = [-4, 4];
    const ylo = Math.max(-7, Math.min(f(-4), f(4)));
    const yhi = Math.min(7, Math.max(f(-4), f(4)));
    const xa = (ylo - b) / k;
    const xb = (yhi - b) / k;
    const line = { pts: [[Math.min(xa, xb), f(Math.min(xa, xb))], [Math.max(xa, xb), f(Math.max(xa, xb))]] as P[] };
    const graph = { x: xr, y: [ylo, yhi] as [number, number], polys: [line] };
    return {
      kind: 'single_choice',
      stem: 'На рисунку зображено графік лінійної функції. Укажіть формулу, якою її задано.',
      correct: F(k, b),
      distractors: [F(-k, b), F(k, -b), F(-k, -b), F(b, k), F(k, 0), F(k + Math.sign(k), b)],
      figure: plot({ ...graph, marks: [{ at: [0, b] }, { at: [1, k + b] }] }),
      steps: [
        `Пряма перетинає вісь $Oy$ у точці $${pt(0, b)}$, тому $b = ${b}$.`,
        `Коли $x$ збільшується від 0 до 1, $y$ змінюється від $${b}$ до $${k + b}$, тобто на $${k}$. Отже, $k = ${k}$.`,
        `$y = ${poly([[k, 'x'], [b, '']])}$.`,
      ],
      solutionFigure: plot({ ...graph, polys: [line, { pts: [[0, b], [1, b], [1, k + b]], bold: false, dash: true }], marks: [{ at: [0, b], label: `b = ${fmt(b)}`, push: [-1, 0] }, { at: [1, k + b] }], texts: [{ at: [1, b + k / 2], s: `k = ${fmt(k)}`, push: [1, 0] }] }),
    };
  },
};

export const topic19: Topic = {
  id: 'm19',
  subject: 'math',
  number: 19,
  title: 'Функції: властивості, лінійна і квадратична',
  summary: [
    'Функція ставить кожному $x$ з області визначення $D(y)$ одне значення $y$. Усі такі значення утворюють область значень $E(y)$.',
    'Лінійна функція $y = kx + b$: графік — пряма. $k$ — кутовий коефіцієнт (якщо $k > 0$, функція зростає; $k < 0$ — спадає), $b$ — точка перетину з віссю $Oy$.',
    'Квадратична функція $y = ax^2 + bx + c$: графік — парабола з вершиною в точці $x_0 = -\\dfrac{b}{2a}$. Якщо $a > 0$, вітки напрямлені вгору, якщо $a < 0$ — вниз.',
  ],
  formulas: [
    { name: 'Лінійна функція', tex: 'y = kx + b' },
    { name: 'Кутовий коефіцієнт', tex: 'k = \\dfrac{y_2 - y_1}{x_2 - x_1}' },
    { name: 'Вершина параболи', tex: 'x_0 = -\\dfrac{b}{2a},\\quad y_0 = y(x_0)' },
    { name: 'Вигляд через вершину', tex: 'y = a(x - x_0)^2 + y_0' },
  ],
  prototypes: [linValue, linZero, slope, graphRead, lineGraph, domain, graphMonotone, vertex, range, monotone],
};
