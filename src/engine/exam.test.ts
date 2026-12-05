import { describe, expect, it } from 'vitest';
import { READY_TOPICS } from '../content';
import { buildExam, EXAM_MAX, maxPoints, scoreQuestion, toScale } from './exam';
import { num, parseAnswer } from './format';

describe('пробний НМТ', () => {
  for (const seed of [1, 2, 3, 42, 777, 2026, 99991, 123456]) {
    it(`варіант ${seed}: 22 завдання, 32 бали, правильний розподіл`, () => {
      const exam = buildExam(READY_TOPICS, seed);
      expect(exam).toHaveLength(22);
      expect(exam.reduce((s, q) => s + maxPoints(q), 0)).toBe(EXAM_MAX);
      expect(exam.slice(0, 15).every((q) => q.task.kind === 'single_choice')).toBe(true);
      expect(exam.slice(15, 18).every((q) => q.task.kind === 'matching')).toBe(true);
      expect(exam.slice(18).every((q) => q.task.kind === 'short_answer')).toBe(true);
      expect(exam.map((q) => q.n)).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));
      // Не менше 7 різних тем і жодного повтору прототипу.
      expect(new Set(exam.map((q) => q.topicId)).size).toBeGreaterThanOrEqual(7);
      expect(new Set(exam.map((q) => q.proto.id)).size).toBe(22);

      for (const q of exam) {
        if (q.task.kind !== 'matching') continue;
        expect(q.task.rows).toHaveLength(3);
        expect(new Set(q.task.options).size).toBe(5);
        expect(new Set(q.task.answer).size).toBe(3);
        expect(q.task.answer.every((i) => i >= 0 && i < 5)).toBe(true);
      }
    });
  }

  it('той самий seed дає той самий варіант', () => {
    const a = buildExam(READY_TOPICS, 555).map((q) => JSON.stringify(q.task));
    const b = buildExam(READY_TOPICS, 555).map((q) => JSON.stringify(q.task));
    expect(a).toEqual(b);
  });

  it('усі правильні відповіді дають 32 бали і 200', () => {
    const exam = buildExam(READY_TOPICS, 9);
    const total = exam.reduce((s, q) => {
      const t = q.task;
      const a = t.kind === 'single_choice' ? t.correctIndex : t.kind === 'matching' ? t.answer : num(t.value);
      return s + scoreQuestion(q, a, parseAnswer);
    }, 0);
    expect(total).toBe(32);
    expect(toScale(total)).toBe(200);
  });

  it('частково правильна відповідність і порожні відповіді', () => {
    const exam = buildExam(READY_TOPICS, 10);
    const m = exam[15];
    if (m.task.kind !== 'matching') throw new Error('очікувалась відповідність');
    const [a0, a1] = m.task.answer;
    expect(scoreQuestion(m, [a0, a1, null], parseAnswer)).toBe(2);
    expect(scoreQuestion(exam[0], null, parseAnswer)).toBe(0);
    expect(scoreQuestion(exam[20], '', parseAnswer)).toBe(0);
  });

  it('шкала: нижче порогу — не склав, далі зростає', () => {
    expect(toScale(4)).toBeNull();
    expect(toScale(5)).toBe(100);
    for (let p = 6; p <= 32; p++) expect(toScale(p)!).toBeGreaterThan(toScale(p - 1)!);
  });

  it('шкала збігається з офіційною таблицею 2026 року', () => {
    const official = [100, 108, 115, 123, 131, 134, 137, 140, 143, 145, 147, 148, 149, 150, 151, 152, 155, 159, 163, 167, 170, 173, 176, 180, 184, 189, 194, 200];
    official.forEach((v, i) => expect(toScale(i + 5)).toBe(v));
  });
});
