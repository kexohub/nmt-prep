/**
 * Анонімна статистика відповідей: які типи задач даються важко.
 * Без імені, пошти й IP — лише випадковий id браузера, тема, тип задачі, відповідь і час.
 * Події спершу лягають у чергу на пристрої і відправляються пачками;
 * якщо сервер недоступний, сайт працює як завжди, а черга чекає наступної нагоди.
 */

export type StatEvent = {
  mode: 'practice' | 'exam';
  topic: string;
  proto: string;
  seed: number;
  ok: boolean;
  /** Що відповіла дитина. */
  given: string;
  /** Правильна відповідь. */
  expected: string;
  /** Скільки мс дитина думала над задачею. */
  ms: number | null;
};

type Queued = StatEvent & { eid: string; device: string; ts: number; v: string };

const QUEUE_KEY = 'nmt-prep:stats-queue:v1';
const DEVICE_KEY = 'nmt-prep:device:v1';
const MAX_QUEUE = 500;
const BATCH = 50;
const VERSION = '1';

let url: string = (import.meta.env?.VITE_STATS_URL as string | undefined) ?? '';
let timer: ReturnType<typeof setTimeout> | null = null;
let sending = false;

/** Адреса сервера (для тестів). Порожня — статистика вимкнена. */
export function setStatsUrl(u: string) {
  url = u;
}

export function statsEnabled() {
  return url !== '';
}

function rid(): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
}

function deviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = rid();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return 'no-storage';
  }
}

function load(): Queued[] {
  try {
    const q = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]');
    return Array.isArray(q) ? q : [];
  } catch {
    return [];
  }
}

function save(q: Queued[]) {
  try {
    if (q.length) localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-MAX_QUEUE)));
    else localStorage.removeItem(QUEUE_KEY);
  } catch {
    /* сховище недоступне — подію просто не зберегли */
  }
}

/** Записати відповідь. Ніколи не кидає помилок і не гальмує сторінку. */
export function track(e: StatEvent) {
  if (!url) return;
  try {
    const q = load();
    q.push({ ...e, given: e.given.slice(0, 200), expected: e.expected.slice(0, 200), eid: rid(), device: deviceId(), ts: Date.now(), v: VERSION });
    save(q);
    schedule(2000);
  } catch {
    /* статистика ніколи не заважає дитині */
  }
}

function schedule(ms: number) {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    void flush();
  }, ms);
}

/** Надіслати чергу. Відправлене прибираємо; сервер ігнорує повтори за eid. */
export async function flush(): Promise<void> {
  if (!url || sending) return;
  sending = true;
  try {
    for (let round = 0; round < 10; round++) {
      const batch = load().slice(0, BATCH);
      if (!batch.length) return;
      const res = await fetch(url, {
        method: 'POST',
        // text/plain — «простий» запит: браузер не робить попереднього OPTIONS.
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ events: batch }),
        keepalive: true,
      });
      if (!res.ok) return;
      const sent = new Set(batch.map((x) => x.eid));
      save(load().filter((x) => !sent.has(x.eid)));
    }
  } catch {
    /* немає інтернету чи сервер лежить — спробуємо пізніше */
  } finally {
    sending = false;
  }
}

/** Запускаємо один раз при старті сайту. */
export function initStats() {
  if (!url || typeof window === 'undefined') return;
  schedule(3000);
  window.addEventListener('online', () => schedule(1000));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void flush();
  });
}
