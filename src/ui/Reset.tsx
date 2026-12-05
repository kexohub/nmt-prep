import { useState } from 'react';
import { resetAll } from './progress';

const HINT = 'Видалить усі результати на цьому пристрої: відсотки за темами, позначки «пройдено» і незавершений пробний НМТ. Повернути їх буде неможливо.';

/** Кнопка «Почати спочатку»: стирає прогрес лише після підтвердження. */
export function ResetProgress({ onDone }: { onDone: () => void }) {
  const [ask, setAsk] = useState(false);
  const [done, setDone] = useState(false);
  if (ask) {
    return (
      <div className="card review reset">
        <p><b>Точно скинути весь прогрес?</b></p>
        <p className="muted small">{HINT}</p>
        <div className="reset-actions">
          <button
            className="btn danger"
            onClick={() => {
              resetAll();
              setAsk(false);
              setDone(true);
              onDone();
            }}
          >
            Так, скинути
          </button>
          <button className="btn ghost" onClick={() => setAsk(false)}>Скасувати</button>
        </div>
      </div>
    );
  }
  return (
    <div className="reset">
      <button className="btn link" title={HINT} onClick={() => { setDone(false); setAsk(true); }}>
        Скинути прогрес і почати спочатку
      </button>
      {done && <p className="muted small">Прогрес скинуто. Можна починати з чистого аркуша.</p>}
    </div>
  );
}
