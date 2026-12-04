import type { Note } from '../engine/types';
import { Figure } from './Figure';
import { Rich } from './Rich';
import { Spin } from './Spin';
import { arrows } from './text';

/** Конспект теми: розділи, у кожному — пункти «термін — пояснення» і приклад. */
export function Notes({ notes }: { notes: Note[] }) {
  return (
    <div className="notes">
      {notes.map((n) => (
        <div key={n.title} className="note">
          <h3><Rich text={n.title} /></h3>
          {n.figure && <Figure fig={n.figure} />}
          <dl>
            {n.items.map((it, i) => (
              <div key={i} className="note-row">
                <dt><Rich text={it.term} /></dt>
                <dd>
                  <Rich text={arrows(it.text)} />
                  {it.example && (
                    <div className="note-ex">
                      <span className="muted">Приклад: </span>
                      <Rich text={arrows(it.example)} />
                    </div>
                  )}
                  {it.figure && <Figure fig={it.figure} />}
                  {it.spin && <Spin kind={it.spin} />}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
