import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flush, setStatsUrl, track } from './stats';

const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
};

const ev = { mode: 'practice' as const, topic: 't04', proto: 'm04-percent', seed: 1, ok: false, given: '12', expected: '15', ms: 9000 };
const queue = () => JSON.parse(store.get('nmt-prep:stats-queue:v1') ?? '[]');

describe('статистика відповідей', () => {
  beforeEach(() => {
    store.clear();
    vi.useFakeTimers();
  });

  it('без адреси сервера нічого не пише', () => {
    setStatsUrl('');
    track(ev);
    expect(queue()).toHaveLength(0);
  });

  it('відправлене прибирає з черги, один id пристрою на всі події', async () => {
    setStatsUrl('https://example.test/stats/collect.php');
    track(ev);
    track({ ...ev, ok: true });
    const sent: any[] = [];
    (globalThis as any).fetch = vi.fn(async (_u: string, init: any) => {
      sent.push(...JSON.parse(init.body).events);
      return { ok: true };
    });
    await flush();
    expect(sent).toHaveLength(2);
    expect(sent[0].device).toBe(sent[1].device);
    expect(sent[0].eid).not.toBe(sent[1].eid);
    expect(queue()).toHaveLength(0);
  });

  it('сервер недоступний — сайт не падає, черга лишається', async () => {
    setStatsUrl('https://example.test/stats/collect.php');
    (globalThis as any).fetch = vi.fn(async () => {
      throw new Error('offline');
    });
    track(ev);
    await flush();
    expect(queue()).toHaveLength(1);
  });
});
