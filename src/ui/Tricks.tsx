import type { Trick } from '../engine/types';
import { Rich } from './Rich';
import { toLines } from './text';

/** Лайфхаки теми: прийом, приклад з числами і коли він не зручний. */
export function TrickList({ tricks }: { tricks: Trick[] }) {
  return (
    <div className="tricks">
      {tricks.map((t) => (
        <div key={t.title} className="trick">
          <h3>⚡ <Rich text={t.title} /></h3>
          <p><Rich text={toLines(t.text)} /></p>
          <p className="trick-example"><span className="muted">Приклад: </span><br /><Rich text={toLines(t.example)} /></p>
          {t.caution && <p className="trick-caution"><span className="muted">Зверни увагу: </span><br /><Rich text={toLines(t.caution)} /></p>}
        </div>
      ))}
    </div>
  );
}

/** Швидший шлях для конкретної задачі. */
export function Shortcut({ steps, title = 'Можна швидше' }: { steps: string[]; title?: string }) {
  return (
    <div className="shortcut">
      <p className="shortcut-title">⚡ {title}</p>
      {steps.map((s, i) => (
        <p key={i}><Rich text={toLines(s)} /></p>
      ))}
    </div>
  );
}
