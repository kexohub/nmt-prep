import { beforeEach, expect, it } from 'vitest';
import { loadProgress, resetAll, saveProgress } from './progress';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (globalThis as any).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    },
  };
});

it('скидання стирає прогрес тем і пробний НМТ, але не чужі ключі', () => {
  saveProgress('m01', { correct: { a: 3 }, mistakes: {}, streak: 2, answered: 5 });
  store.set('nmt-prep:exam:v1', '{}');
  store.set('other', 'x');
  resetAll();
  expect(loadProgress('m01').answered).toBe(0);
  expect(store.has('nmt-prep:exam:v1')).toBe(false);
  expect(store.get('other')).toBe('x');
});
