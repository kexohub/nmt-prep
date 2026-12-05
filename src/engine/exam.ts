import type { Figure } from './figure';
import { buildTask } from './build';
import { isClose } from './format';
import { createRng } from './rng';
import type { Prototype, Task, Topic } from './types';

/**
 * Пробний НМТ з математики: 22 завдання, 32 тестові бали, як на справжньому тесті.
 * 1–15: вибір однієї відповіді (по 1 балу); 16–18: відповідність (до 3 балів);
 * 19–22: коротка відповідь (по 2 бали).
 */
export const EXAM_LAYOUT = { single: 15, matching: 3, short: 4 } as const;
export const EXAM_MAX = 32;
export const EXAM_MINUTES = 60;

export type MatchingTask = {
  kind: 'matching';
  prototypeId: string;
  /** Три умови (1, 2, 3), до кожної треба дібрати варіант А–Д. */
  rows: { stem: string; steps: string[]; figure?: Figure }[];
  options: string[];
  /** Для кожного рядка — індекс правильного варіанта в options. */
  answer: number[];
};

export type ExamQuestion = {
  n: number;
  topicId: string;
  proto: Prototype;
  task: Task | MatchingTask;
};

/** Відповідь дитини: індекс варіанта, текст короткої відповіді або три індекси для відповідності. */
export type ExamAnswer = number | string | (number | null)[] | null;

type Pick = { topic: Topic; proto: Prototype };

function tryKind(proto: Prototype, kind: Task['kind'], seed: number): Task | null {
  for (let i = 0; i < 40; i++) {
    let t: Task;
    try {
      t = buildTask(proto, seed + i * 104723);
    } catch {
      continue;
    }
    if (t.kind === kind) return t;
  }
  return null;
}

function buildMatching(proto: Prototype, seed: number): MatchingTask | null {
  for (let attempt = 0; attempt < 30; attempt++) {
    const rows: Extract<Task, { kind: 'single_choice' }>[] = [];
    const corrects = new Set<string>();
    const stems = new Set<string>();
    for (let i = 0; i < 60 && rows.length < 3; i++) {
      const t = tryKind(proto, 'single_choice', seed + attempt * 7_000_003 + i * 15485863);
      if (!t || t.kind !== 'single_choice') return null;
      const c = t.options[t.correctIndex];
      if (corrects.has(c) || stems.has(t.stem)) continue;
      corrects.add(c);
      stems.add(t.stem);
      rows.push(t);
    }
    if (rows.length < 3) continue;
    const wrong = [...new Set(rows.flatMap((t) => t.options.filter((_, i) => i !== t.correctIndex)))].filter((o) => !corrects.has(o));
    if (wrong.length < 2) continue;
    const rng = createRng(seed + attempt);
    const options = rng.shuffle([...corrects, ...rng.shuffle(wrong).slice(0, 2)]);
    return {
      kind: 'matching',
      prototypeId: proto.id,
      rows: rows.map((t) => ({ stem: t.stem, steps: t.steps, figure: t.figure })),
      options,
      answer: rows.map((t) => options.indexOf(t.options[t.correctIndex])),
    };
  }
  return null;
}

/** Будує варіант пробного тесту. Однаковий seed → однаковий варіант (можна перезавантажити сторінку). */
export function buildExam(topics: Topic[], seed: number): ExamQuestion[] {
  const rng = createRng(seed);
  const used = new Set<string>();
  const out: ExamQuestion[] = [];
  let n = 1;

  /** Бере прототипи по черзі з різних тем, щоб тест покривав усе. */
  function* roundRobin(): Generator<Pick> {
    for (;;) {
      for (const topic of rng.shuffle(topics)) {
        const free = topic.prototypes.filter((p) => !used.has(p.id));
        const pool = free.length ? free : topic.prototypes;
        yield { topic, proto: rng.pick(pool) };
      }
    }
  }

  function fill(count: number, make: (p: Pick, s: number) => Task | MatchingTask | null) {
    const gen = roundRobin();
    let got = 0;
    for (let guard = 0; got < count && guard < 500; guard++) {
      const pick = gen.next().value as Pick;
      if (used.has(pick.proto.id) && guard < 300) continue;
      const task = make(pick, rng.int(1, 2 ** 30));
      if (!task) continue;
      used.add(pick.proto.id);
      out.push({ n: n++, topicId: pick.topic.id, proto: pick.proto, task });
      got++;
    }
    if (got < count) throw new Error('Замало прототипів для пробного тесту');
  }

  fill(EXAM_LAYOUT.single, ({ proto }, s) => tryKind(proto, 'single_choice', s));
  fill(EXAM_LAYOUT.matching, ({ proto }, s) => buildMatching(proto, s));
  fill(EXAM_LAYOUT.short, ({ proto }, s) => tryKind(proto, 'short_answer', s));

  // Усередині кожного блоку — від легших до складніших, як у справжньому тесті.
  const block = (a: number, b: number) => out.slice(a, b).sort((x, y) => x.proto.difficulty - y.proto.difficulty);
  const s = EXAM_LAYOUT.single;
  const m = s + EXAM_LAYOUT.matching;
  return [...block(0, s), ...block(s, m), ...block(m, out.length)].map((q, i) => ({ ...q, n: i + 1 }));
}

export function maxPoints(q: ExamQuestion): number {
  return q.task.kind === 'single_choice' ? 1 : q.task.kind === 'matching' ? 3 : 2;
}

export function scoreQuestion(q: ExamQuestion, a: ExamAnswer, parse: (s: string) => number | null): number {
  const t = q.task;
  if (a === null || a === undefined) return 0;
  if (t.kind === 'single_choice') return a === t.correctIndex ? 1 : 0;
  if (t.kind === 'short_answer') {
    if (typeof a !== 'string') return 0;
    const v = parse(a);
    return v !== null && isClose(v, t.value) ? 2 : 0;
  }
  if (!Array.isArray(a)) return 0;
  return t.answer.reduce<number>((sum, idx, i) => sum + (a[i] === idx ? 1 : 0), 0);
}

/**
 * Офіційне переведення тестових балів НМТ з математики у шкалу 100–200:
 * Порядок прийому на навчання для здобуття вищої освіти в 2026 році, додаток 5, таблиця 2.
 * Поріг «склав» — 5 тестових балів; нижче таблиця бала не дає.
 */
const SCALE: Record<number, number> = {
  5: 100, 6: 108, 7: 115, 8: 123, 9: 131, 10: 134, 11: 137, 12: 140, 13: 143, 14: 145,
  15: 147, 16: 148, 17: 149, 18: 150, 19: 151, 20: 152, 21: 155, 22: 159, 23: 163, 24: 167,
  25: 170, 26: 173, 27: 176, 28: 180, 29: 184, 30: 189, 31: 194, 32: 200,
};
export const PASS_POINTS = 5;

export function toScale(points: number): number | null {
  return SCALE[Math.max(0, Math.min(EXAM_MAX, Math.round(points)))] ?? null;
}
