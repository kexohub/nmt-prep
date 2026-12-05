import type { Topic } from '../engine/types';

/** Прогрес дитини по темі. Зберігається лише на її пристрої. */
export type TopicProgress = {
  /** Скільки разів кожен прототип розв'язано правильно. */
  correct: Record<string, number>;
  /** Скільки помилок у кожному прототипі (щоб частіше давати слабкі місця). */
  mistakes: Record<string, number>;
  streak: number;
  answered: number;
};

const KEY = 'nmt-prep:progress:v1';

function loadAll(): Record<string, TopicProgress> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
}

export function loadProgress(topicId: string): TopicProgress {
  return loadAll()[topicId] ?? { correct: {}, mistakes: {}, streak: 0, answered: 0 };
}

export function saveProgress(topicId: string, p: TopicProgress) {
  try {
    const all = loadAll();
    all[topicId] = p;
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* приватний режим браузера: прогрес живе лише до закриття сторінки */
  }
}

export function record(p: TopicProgress, prototypeId: string, ok: boolean): TopicProgress {
  return {
    correct: ok ? { ...p.correct, [prototypeId]: (p.correct[prototypeId] ?? 0) + 1 } : p.correct,
    mistakes: ok ? p.mistakes : { ...p.mistakes, [prototypeId]: (p.mistakes[prototypeId] ?? 0) + 1 },
    streak: ok ? p.streak + 1 : 0,
    answered: p.answered + 1,
  };
}

/** Частка типів задач, які дитина вже розв'язала правильно хоча б раз (0..1). */
export function coverage(topic: Topic, p: TopicProgress): number {
  const done = topic.prototypes.filter((x) => (p.correct[x.id] ?? 0) > 0).length;
  return done / topic.prototypes.length;
}

/** Тема пройдена: кожен тип задач розв'язано, і останні 3 відповіді правильні. */
export function isMastered(topic: Topic, p: TopicProgress): boolean {
  return coverage(topic, p) === 1 && p.streak >= 3;
}

/** Наступний тип задачі: спершу нерозв'язані, потім ті, де найбільше помилок; простіші — раніше. */
export function nextPrototype(topic: Topic, p: TopicProgress, avoid?: string) {
  const pool = topic.prototypes.filter((x) => x.id !== avoid);
  const scored = pool.map((x) => ({
    x,
    s: ((p.correct[x.id] ?? 0) === 0 ? 100 : 0) + (p.mistakes[x.id] ?? 0) * 10 - (p.correct[x.id] ?? 0) * 3 - x.difficulty * 5 + Math.random() * 8,
  }));
  return scored.reduce((best, c) => (c.s > best.s ? c : best)).x;
}

/** Стирає весь прогрес на пристрої: теми і незавершений пробний НМТ (усі ключі nmt-prep:). */
export function resetAll() {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i) ?? '');
    for (const k of keys) if (k.startsWith('nmt-prep:')) localStorage.removeItem(k);
  } catch {
    /* сховище недоступне — стирати нічого */
  }
}
