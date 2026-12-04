import { num, tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';
import { inscribedFig, rightInCircleFig, sectorFig, squareCircleFig } from './figs-plane';
import { frac, gcd, M, pythTriples } from './tex';

const angleSum: Prototype = {
  id: 'm29-angle-sum',
  topic: 'm29',
  title: 'Сума кутів многокутника',
  difficulty: 1,
  rule: 'Сума кутів опуклого $n$-кутника дорівнює $180^\\circ(n - 2)$.',
  trap: 'Віднімаємо 2 від кількості сторін, а не від добутку.',
  generate(rng) {
    const n = rng.int(3, 20);
    const sum = 180 * (n - 2);
    const form = rng.pick(['sum', 'regular', 'reverse'] as const);
    if (form === 'regular' && Number.isInteger(sum / n)) {
      return {
        kind: 'short_answer',
        stem: `Знайдіть внутрішній кут правильного ${n}-кутника (у градусах).`,
        value: sum / n,
        unit: '°',
        steps: [`Сума кутів: $180^\\circ \\cdot (${n} - 2) = ${sum}^\\circ$.`, `Усі кути рівні: $${sum}^\\circ : ${n} = ${sum / n}^\\circ$.`],
      };
    }
    if (form === 'reverse') {
      return {
        kind: 'short_answer',
        stem: `Сума внутрішніх кутів опуклого многокутника дорівнює ${M(`${sum}^\\circ`)}. Скільки сторін має цей многокутник?`,
        value: n,
        steps: [`$180^\\circ \\cdot (n - 2) = ${sum}^\\circ$, тому $n - 2 = ${sum} : 180 = ${n - 2}$.`, `$n = ${n}$.`],
      };
    }
    return {
      kind: 'short_answer',
      stem: `Знайдіть суму внутрішніх кутів опуклого ${n}-кутника (у градусах).`,
      value: sum,
      unit: '°',
      steps: [`$180^\\circ \\cdot (${n} - 2) = 180^\\circ \\cdot ${n - 2} = ${sum}^\\circ$.`],
    };
  },
};

const regularN: Prototype = {
  id: 'm29-regular-n',
  topic: 'm29',
  title: 'Скільки сторін у правильного многокутника',
  difficulty: 2,
  rule: 'Сума зовнішніх кутів будь-якого опуклого многокутника $360^\\circ$. У правильного $n$-кутника зовнішній кут $\\dfrac{360^\\circ}{n}$, внутрішній $180^\\circ - \\dfrac{360^\\circ}{n}$.',
  generate(rng) {
    const n = rng.pick([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 60, 72] as const);
    const ext = 360 / n;
    const inner = 180 - ext;
    const form = rng.pick(['inner', 'ext', 'toExt'] as const);
    if (form === 'ext') {
      return {
        kind: 'short_answer',
        stem: `Зовнішній кут правильного многокутника дорівнює ${M(`${ext}^\\circ`)}. Скільки сторін має цей многокутник?`,
        value: n,
        steps: [`Сума зовнішніх кутів будь-якого опуклого многокутника — $360^\\circ$.`, `$n = 360^\\circ : ${ext}^\\circ = ${n}$.`],
      };
    }
    if (form === 'toExt') {
      return {
        kind: 'short_answer',
        stem: `Знайдіть зовнішній кут правильного ${n}-кутника (у градусах).`,
        value: ext,
        unit: '°',
        steps: [`Сума зовнішніх кутів — $360^\\circ$, усі вони рівні: $360^\\circ : ${n} = ${ext}^\\circ$.`],
      };
    }
    return {
      kind: 'short_answer',
      stem: `Внутрішній кут правильного многокутника дорівнює ${M(`${inner}^\\circ`)}. Скільки сторін має цей многокутник?`,
      value: n,
      steps: [`Зовнішній кут: $180^\\circ - ${inner}^\\circ = ${ext}^\\circ$.`, `$n = 360^\\circ : ${ext}^\\circ = ${n}$.`],
    };
  },
};

const inscribed: Prototype = {
  id: 'm29-inscribed',
  topic: 'm29',
  title: 'Вписаний і центральний кути',
  difficulty: 2,
  rule: 'Вписаний кут дорівнює половині центрального кута, що спирається на ту саму дугу. Вписаний кут, що спирається на діаметр, — прямий.',
  trap: 'Вписаний кут удвічі менший за центральний, а не навпаки.',
  generate(rng) {
    const c = 2 * rng.int(15, 85);
    const askInscribed = rng.next() < 0.5;
    if (askInscribed) {
      return {
        kind: 'single_choice',
        stem: `Центральний кут ${M('AOB')} дорівнює ${M(`${c}^\\circ`)}. Знайдіть вписаний кут ${M('ACB')}, що спирається на ту саму дугу ${M('AB')}.`,
        figure: inscribedFig(c, `${c}°`, '?'),
        correct: M(`${c / 2}^\\circ`),
        distractors: [M(`${c}^\\circ`), M(`${2 * c}^\\circ`), M(`${180 - c}^\\circ`), M(`${90 - c / 2 > 0 ? 90 - c / 2 : 45}^\\circ`), M(`${180 - c / 2}^\\circ`)],
        steps: [`Вписаний кут — половина центрального: $${c}^\\circ : 2 = ${c / 2}^\\circ$.`],
      };
    }
    const ins = c / 2;
    return {
      kind: 'single_choice',
      stem: `Вписаний кут ${M('ACB')} дорівнює ${M(`${ins}^\\circ`)}. Знайдіть центральний кут ${M('AOB')}, що спирається на ту саму дугу.`,
      figure: inscribedFig(c, '?', `${ins}°`),
      correct: M(`${c}^\\circ`),
      distractors: [M(`${ins / 2}^\\circ`.replace('.5', '{,}5')), M(`${ins}^\\circ`), M(`${180 - ins}^\\circ`), M(`${180 - c > 0 ? 180 - c : 30}^\\circ`), M(`${c + 10}^\\circ`)],
      steps: [`Центральний кут удвічі більший за вписаний: $2 \\cdot ${ins}^\\circ = ${c}^\\circ$.`],
    };
  },
};

const sector: Prototype = {
  id: 'm29-sector',
  topic: 'm29',
  title: 'Довжина дуги і площа сектора',
  difficulty: 3,
  rule: 'Дуга з центральним кутом $\\alpha^\\circ$: $l = \\dfrac{\\pi R \\alpha}{180}$; площа сектора $S = \\dfrac{\\pi R^2 \\alpha}{360}$.',
  trap: 'Сектор — частина круга: частка дорівнює $\\dfrac{\\alpha}{360}$.',
  generate(rng) {
    const R = rng.int(2, 12);
    const a = rng.pick([30, 45, 60, 90, 120, 150, 180, 240, 270] as const);
    const area = rng.next() < 0.5;
    /** p/q · π у LaTeX: 3/2 → \dfrac{3\pi}{2}, 1/4 → \dfrac{\pi}{4}, 6 → 6\pi. */
    const kpi = (p0: number, q0: number) => {
      const g = gcd(p0, q0);
      const [p, q] = [p0 / g, q0 / g];
      const top = p === 1 ? '\\pi' : `${p}\\pi`;
      return q === 1 ? top : `\\dfrac{${top}}{${q}}`;
    };
    if (area) {
      const ans = kpi(R * R * a, 360);
      return {
        kind: 'single_choice',
        stem: `Знайдіть площу сектора круга радіуса ${R} см з центральним кутом ${M(`${a}^\\circ`)}.`,
        figure: sectorFig(a, `R = ${R}`),
        correct: M(ans) + ' см²',
        distractors: [M(kpi(R * a, 180)) + ' см²', M(kpi(R * R * a, 180)) + ' см²', M(kpi(R * R, 1)) + ' см²', M(kpi(R * a, 360)) + ' см²', M(kpi(R * R * a, 720)) + ' см²'],
        steps: [`Сектор становить $\\dfrac{${a}}{360} = ${frac(a, 360)}$ круга.`, `$S = \\pi \\cdot ${R}^2 \\cdot ${frac(a, 360)} = ${ans}$ см².`],
      };
    }
    const ans = kpi(R * a, 180);
    return {
      kind: 'single_choice',
      stem: `Знайдіть довжину дуги кола радіуса ${R} см, що відповідає центральному куту ${M(`${a}^\\circ`)}.`,
      figure: sectorFig(a, `R = ${R}`),
      correct: M(ans) + ' см',
      distractors: [M(kpi(R * R * a, 360)) + ' см', M(kpi(R * a, 360)) + ' см', M(kpi(2 * R, 1)) + ' см', M(kpi(R * a, 90)) + ' см', M(kpi(R * a + 180, 180)) + ' см'],
      steps: [`Дуга становить $${frac(a, 360)}$ кола довжиною $2\\pi \\cdot ${R} = ${2 * R}\\pi$.`, `$l = ${2 * R}\\pi \\cdot ${frac(a, 360)} = ${ans}$ см.`],
    };
  },
};

const circumradius: Prototype = {
  id: 'm29-circumradius',
  topic: 'm29',
  title: 'Описане і вписане коло',
  difficulty: 2,
  rule: 'Центр кола, описаного навколо прямокутного трикутника, — середина гіпотенузи: $R = \\dfrac{c}{2}$. Радіус кола, вписаного у квадрат, — половина сторони; описаного — половина діагоналі.',
  generate(rng) {
    const kind = rng.pick(['right', 'square'] as const);
    if (kind === 'right') {
      const [a, b, c] = rng.pick(pythTriples(50));
      return {
        kind: 'short_answer',
        stem: `Катети прямокутного трикутника дорівнюють ${a} см і ${b} см. Знайдіть радіус описаного навколо нього кола.`,
        figure: rightInCircleFig(a, b),
        value: c / 2,
        unit: 'см',
        steps: [`Гіпотенуза: $\\sqrt{${a}^2 + ${b}^2} = ${c}$ см.`, `$R = \\dfrac{c}{2} = ${tnum(c / 2)}$ см.`],
      };
    }
    const s = rng.int(1, 30);
    return {
      kind: 'short_answer',
      stem: `Периметр квадрата дорівнює ${4 * s} см. Знайдіть радіус кола, вписаного в цей квадрат.`,
      figure: squareCircleFig(),
      value: s / 2,
      unit: 'см',
      steps: [`Сторона: $${4 * s} : 4 = ${s}$ см.`, `Радіус вписаного кола — половина сторони: $${num(s / 2)}$ см.`],
    };
  },
};

export const topic29: Topic = {
  id: 'm29',
  subject: 'math',
  number: 29,
  title: 'Коло і круг, многокутники',
  formulas: [
    { name: 'Сума кутів n-кутника', tex: '180^\\circ(n - 2)' },
    { name: 'Вписаний кут', tex: '\\angle ACB = \\dfrac{1}{2}\\angle AOB' },
    { name: 'Довжина дуги', tex: 'l = \\dfrac{\\pi R \\alpha}{180}' },
    { name: 'Площа сектора', tex: 'S = \\dfrac{\\pi R^2 \\alpha}{360}' },
    { name: 'Описане коло прямокутного трикутника', tex: 'R = \\dfrac{c}{2}' },
  ],
  prototypes: [angleSum, inscribed, circumradius, regularN, sector],
};
