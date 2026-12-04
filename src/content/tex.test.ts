import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { buildTask } from '../engine/build';
import { READY_TOPICS } from '.';

/** Кожна формула ($...$) в умовах, варіантах, розв'язках і конспектах має коректно рендеритися KaTeX. */
function formulas(text: string): string[] {
  return [...text.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
}

function check(text: string) {
  for (const f of formulas(text)) {
    expect(() => katex.renderToString(f, { throwOnError: true }), f).not.toThrow();
  }
}

describe('формули рендеряться без помилок', () => {
  for (const topic of READY_TOPICS) {
    it(`тема ${topic.number}`, () => {
      topic.summary.forEach(check);
      topic.formulas.forEach((f) => expect(() => katex.renderToString(f.tex, { throwOnError: true, displayMode: true }), f.tex).not.toThrow());
      for (const proto of topic.prototypes) {
        check(proto.rule);
        if (proto.trap) check(proto.trap);
        for (let seed = 1; seed <= 60; seed++) {
          const t = buildTask(proto, seed);
          [t.stem, ...t.steps, ...(t.kind === 'single_choice' ? t.options : [])].forEach(check);
        }
      }
    });
  }
});
