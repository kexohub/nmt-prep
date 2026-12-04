import { num, tnum } from '../../engine/format';
import type { Prototype, Topic } from '../../engine/types';

const meeting: Prototype = {
  id: 'm05-meeting',
  topic: 'm05',
  title: 'Рух назустріч',
  difficulty: 1,
  rule: 'Під час руху назустріч відстань скорочується зі швидкістю $v_1 + v_2$, тому $t = \\dfrac{S}{v_1 + v_2}$',
  trap: 'Назустріч — швидкості додаємо; в одному напрямку — віднімаємо.',
  generate(rng) {
    const v1 = 5 * rng.int(8, 18);
    let v2 = 5 * rng.int(8, 18);
    if (v2 === v1) v2 += 10;
    const t = rng.int(1, 5);
    const S = (v1 + v2) * t;
    return {
      kind: 'single_choice',
      stem: `Із двох міст, відстань між якими ${S} км, одночасно назустріч одне одному виїхали два автомобілі зі швидкостями ${v1} км/год і ${v2} км/год. Через скільки годин вони зустрінуться?`,
      correct: `${t} год`,
      distractors: [`${num(S / Math.abs(v1 - v2), 1)} год`, `${num(S / v1, 1)} год`, `${num(S / v2, 1)} год`, `${2 * t} год`, `${t + 1} год`, `${num(t / 2, 1)} год`],
      steps: [`Швидкість зближення: $${v1} + ${v2} = ${v1 + v2}$ км/год.`, `$t = ${S} : ${v1 + v2} = ${t}$ год.`],
    };
  },
};

const work: Prototype = {
  id: 'm05-work',
  topic: 'm05',
  title: 'Спільна робота',
  difficulty: 2,
  rule: 'За 1 год перший виконує $\\dfrac{1}{a}$ роботи, другий — $\\dfrac{1}{b}$; разом — $\\dfrac{1}{a} + \\dfrac{1}{b}$. Час спільної роботи $t = \\dfrac{ab}{a + b}$',
  trap: 'Не можна просто взяти середнє чи суму часу: додаються продуктивності, а не години.',
  generate(rng) {
    const [a, b] = rng.pick([[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [2, 6], [6, 3], [20, 30], [12, 6], [4, 4], [15, 10], [9, 18]] as const);
    const t = (a * b) / (a + b);
    const who = rng.pick([['Перша труба', 'друга', 'басейн'], ['Перший майстер', 'другий', 'замовлення'], ['Перший принтер', 'другий', 'тираж']] as const);
    return {
      kind: 'single_choice',
      stem: `${who[0]} може виконати ${who[2] === 'басейн' ? 'наповнення басейну' : who[2]} за ${a} год, а ${who[1]} — за ${b} год. За скільки годин вони виконають цю роботу разом?`,
      correct: `${num(t)} год`,
      distractors: [`${num((a + b) / 2)} год`, `${a + b} год`, `${Math.abs(a - b) || a / 2} год`, `${num(Math.min(a, b) / 2 + 1)} год`, `${num(t + 1)} год`, `${num(t * 2)} год`],
      steps: [
        `За 1 год разом: $\\dfrac{1}{${a}} + \\dfrac{1}{${b}} = \\dfrac{${b} + ${a}}{${a * b}} = \\dfrac{${a + b}}{${a * b}}$ роботи.`,
        `Уся робота: $1 : \\dfrac{${a + b}}{${a * b}} = \\dfrac{${a * b}}{${a + b}} = ${tnum(t)}$ год.`,
      ],
      shortcut:
        a === b
          ? [`Обидва працюють однаково швидко, тож разом удвічі швидше: $${a} : 2 = ${tnum(t)}$ год.`]
          : [`Для двох працівників є готова формула «добуток на суму»: $\\dfrac{${a} \\cdot ${b}}{${a} + ${b}} = \\dfrac{${a * b}}{${a + b}} = ${tnum(t)}$ год.`],
    };
  },
};

const avgSpeed: Prototype = {
  id: 'm05-avg-speed',
  topic: 'm05',
  title: 'Середня швидкість',
  difficulty: 3,
  rule: 'Середня швидкість $= \\dfrac{\\text{увесь шлях}}{\\text{увесь час}}$; туди й назад: $\\dfrac{2v_1 v_2}{v_1 + v_2}$',
  trap: 'Середня швидкість — не середнє арифметичне швидкостей, бо з меншою швидкістю їдуть довше.',
  generate(rng) {
    const [v1, v2] = rng.pick([[40, 60], [30, 60], [60, 90], [20, 30], [40, 120], [60, 40], [90, 60], [30, 70], [50, 75]] as const);
    const avg = (2 * v1 * v2) / (v1 + v2);
    const d = rng.pick([120, 180, 210, 240, 360]);
    return {
      kind: 'single_choice',
      stem: `Автомобіль проїхав ${d} км від міста A до міста B зі швидкістю ${v1} км/год, а повертався тією самою дорогою зі швидкістю ${v2} км/год. Знайдіть середню швидкість на всьому шляху.`,
      correct: `${num(avg)} км/год`,
      distractors: [`${num((v1 + v2) / 2)} км/год`, `${v1 + v2} км/год`, `${Math.max(v1, v2)} км/год`, `${Math.min(v1, v2)} км/год`, `${num(avg + 5)} км/год`],
      steps: [
        `Час туди: $${d} : ${v1} = ${tnum(d / v1)}$ год, назад: $${d} : ${v2} = ${tnum(d / v2)}$ год.`,
        `Увесь шлях $${2 * d}$ км, увесь час $${tnum(d / v1 + d / v2)}$ год.`,
        `$${2 * d} : ${tnum(d / v1 + d / v2)} = ${tnum(avg)}$ км/год.`,
      ],
      shortcut: [
        `Відстані туди й назад однакові, тож відстань не потрібна: $v_{\\text{сер}} = \\dfrac{2 v_1 v_2}{v_1 + v_2} = \\dfrac{2 \\cdot ${v1} \\cdot ${v2}}{${v1 + v2}} = ${tnum(avg)}$ км/год.`,
      ],
    };
  },
};

const units: Prototype = {
  id: 'm05-units',
  topic: 'm05',
  title: 'Переведення одиниць швидкості',
  difficulty: 1,
  rule: '$1\\ \\text{м/с} = 3{,}6\\ \\text{км/год}$, бо $1\\ \\text{м/с} = \\dfrac{3600\\ \\text{м}}{1\\ \\text{год}}$',
  trap: 'З м/с у км/год — множимо на 3,6; з км/год у м/с — ділимо.',
  generate(rng) {
    const ms = 5 * rng.int(1, 8);
    const kmh = ms * 3.6;
    const toKmh = rng.next() < 0.5;
    return {
      kind: 'single_choice',
      stem: toKmh ? `Швидкість ${ms} м/с. Скільки це кілометрів на годину?` : `Швидкість ${num(kmh)} км/год. Скільки це метрів за секунду?`,
      correct: toKmh ? `${num(kmh)} км/год` : `${ms} м/с`,
      distractors: toKmh
        ? [`${num(ms / 3.6, 1)} км/год`, `${ms * 60} км/год`, `${ms * 36} км/год`, `${num(ms * 1.6)} км/год`, `${ms * 3} км/год`]
        : [`${num(kmh * 3.6, 1)} м/с`, `${num(kmh / 60, 1)} м/с`, `${num(kmh / 36, 2)} м/с`, `${ms * 2} м/с`, `${ms + 5} м/с`],
      steps: toKmh
        ? [`За годину (3600 с) тіло пройде $${ms} \\cdot 3600 = ${ms * 3600}$ м $= ${tnum(kmh)}$ км.`, `Отже, $${ms}$ м/с $= ${tnum(kmh)}$ км/год.`]
        : [`$${tnum(kmh)}$ км/год $= \\dfrac{${tnum(kmh * 1000)}\\ \\text{м}}{3600\\ \\text{с}}$.`, `$${tnum(kmh * 1000)} : 3600 = ${ms}$ м/с.`],
      shortcut: toKmh
        ? [`Множимо на $3{,}6$ як «на 4 мінус 0,4»: $${ms} \\cdot 4 - ${ms} \\cdot 0{,}4 = ${4 * ms} - ${tnum(0.4 * ms)} = ${tnum(kmh)}$ км/год.`]
        : [`Ділимо на $3{,}6$, позбувшись коми: $${tnum(kmh)} : 3{,}6 = ${tnum(kmh * 10)} : 36 = ${ms}$ м/с.`],
    };
  },
};

const river: Prototype = {
  id: 'm05-river',
  topic: 'm05',
  title: 'Рух по річці',
  difficulty: 2,
  rule: 'За течією: $v + u$; проти течії: $v - u$ ($v$ — власна швидкість, $u$ — швидкість течії)',
  generate(rng) {
    const u = rng.int(1, 4);
    const v = rng.int(u + 8, 30);
    const down = rng.next() < 0.5;
    const speed = down ? v + u : v - u;
    const t = rng.int(2, 6);
    const S = speed * t;
    return {
      kind: 'short_answer',
      stem: `Власна швидкість човна ${v} км/год, швидкість течії ${u} км/год. За скільки годин човен пройде ${S} км ${down ? 'за течією' : 'проти течії'} річки?`,
      value: t,
      unit: 'год',
      steps: [`Швидкість ${down ? 'за течією' : 'проти течії'}: $${v} ${down ? '+' : '-'} ${u} = ${speed}$ км/год.`, `$t = ${S} : ${speed} = ${t}$ год.`],
    };
  },
};

/** Множення на ціну, близьку до круглої: 4 · 49 = 4 · 50 − 4. */
function viaRound(items: [number, number][], total: number, bill: number): string[] | undefined {
  const lines = items
    .filter(([n, p]) => n > 1 && p % 10 >= 7)
    .map(([n, p]) => {
      const r = Math.ceil(p / 10) * 10;
      return `$${n} \\cdot ${p} = ${n} \\cdot ${r} - ${n} \\cdot ${r - p} = ${n * r} - ${n * (r - p)} = ${n * p}$.`;
    });
  return lines.length ? ['Ціну, близьку до круглої, множ через кругле число:', ...lines, `Разом $${total}$ грн, решта $${bill - total}$ грн.`] : undefined;
}

const shopping: Prototype = {
  id: 'm05-shopping',
  topic: 'm05',
  title: 'Покупка і решта',
  difficulty: 1,
  rule: 'Вартість $=$ ціна $\\times$ кількість; решта $=$ сплачено $-$ вартість',
  generate(rng) {
    const n1 = rng.int(2, 6);
    const p1 = rng.pick([18, 24, 35, 42, 55, 65]);
    const n2 = rng.int(1, 4);
    const p2 = rng.pick([15, 27, 38, 49, 75]);
    const total = n1 * p1 + n2 * p2;
    const bill = total < 200 ? 200 : total < 500 ? 500 : 1000;
    return {
      kind: 'short_answer',
      stem: `Учень купив ${n1} ${n1 <= 4 ? 'зошити' : 'зошитів'} по ${p1} грн і ${n2} ${n2 === 1 ? 'ручку' : 'ручки'} по ${p2} грн. Скільки гривень решти він отримає з ${bill} грн?`,
      value: bill - total,
      unit: 'грн',
      steps: [`Зошити: $${n1} \\cdot ${p1} = ${n1 * p1}$ грн, ручки: $${n2} \\cdot ${p2} = ${n2 * p2}$ грн.`, `Разом $${total}$ грн. Решта: $${bill} - ${total} = ${bill - total}$ грн.`],
      shortcut: viaRound([[n1, p1], [n2, p2]], total, bill),
    };
  },
};

const chase: Prototype = {
  id: 'm05-chase',
  topic: 'm05',
  title: 'Рух навздогін',
  difficulty: 2,
  rule: 'Навздогін відстань скорочується зі швидкістю $v_1 - v_2$, тому $t = \\dfrac{S}{v_1 - v_2}$',
  generate(rng) {
    const v2 = rng.int(3, 6);
    const v1 = v2 + rng.int(6, 12);
    const t = rng.int(1, 4);
    const S = (v1 - v2) * t;
    return {
      kind: 'short_answer',
      stem: `Пішохід вийшов із села зі швидкістю ${v2} км/год. Одночасно з ним із пункту, що на ${S} км позаду, в тому самому напрямку виїхав велосипедист зі швидкістю ${v1} км/год. Через скільки годин велосипедист наздожене пішохода?`,
      value: t,
      unit: 'год',
      steps: [`Швидкість зближення: $${v1} - ${v2} = ${v1 - v2}$ км/год.`, `$t = ${S} : ${v1 - v2} = ${t}$ год.`],
    };
  },
};

export const topic05: Topic = {
  id: 'm05',
  subject: 'math',
  number: 5,
  title: 'Текстові задачі',
  summary: [
    'Більшість текстових задач на НМТ — про рух, роботу і гроші. У кожній є три величини, пов\'язані однією формулою: $S = v \\cdot t$, робота $=$ продуктивність $\\times$ час, вартість $=$ ціна $\\times$ кількість.',
    'Порада: випиши, що відомо і що треба знайти, з одиницями вимірювання. Перевір, що одиниці узгоджені (км і км/год, а не м і км/год).',
    'Рух назустріч — швидкості додаємо; навздогін — віднімаємо. Спільна робота — додаємо продуктивності (частки роботи за годину), а не час.',
  ],
  formulas: [
    { name: 'Шлях', tex: 'S = v \\cdot t' },
    { name: 'Назустріч', tex: 't = \\dfrac{S}{v_1 + v_2}' },
    { name: 'Навздогін', tex: 't = \\dfrac{S}{v_1 - v_2}' },
    { name: 'Спільна робота', tex: 't = \\dfrac{1}{\\frac{1}{a} + \\frac{1}{b}} = \\dfrac{ab}{a + b}' },
    { name: 'Середня швидкість', tex: 'v_\\text{сер} = \\dfrac{S_\\text{усього}}{t_\\text{усього}}' },
  ],
  prototypes: [shopping, units, meeting, chase, river, work, avgSpeed],
};
