import type { Note } from '../engine/types';
import { Rich } from './Rich';

/** Конспект теми: розділи, у кожному — пункти «термін — пояснення» і приклад. */
export function Notes({ notes }: { notes: Note[] }) {
  return (
    <div className="notes">
      {notes.map((n) => (
        <div key={n.title} className="note">
          <h3><Rich text={n.title} /></h3>
          <dl>
            {n.items.map((it, i) => (
              <div key={i} className="note-row">
                <dt><Rich text={it.term} /></dt>
                <dd>
                  <Rich text={it.text} />
                  {it.example && (
                    <div className="note-ex">
                      <span className="muted">Приклад: </span>
                      <Rich text={it.example} />
                    </div>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
