import { useState } from 'react';
import { LETTERS } from '../engine/build';
import { num, parseAnswer } from '../engine/format';
import type { PastTask } from '../engine/types';
import { Figure } from './Figure';
import { Rich } from './Rich';

/** Справжні завдання НМТ минулих років у темі: спершу спробуй сам, потім відповідь і розв'язок. */
export function PastTasks({ tasks }: { tasks: PastTask[] }) {
  return (
    <div className="past">
      {tasks.map((t) => (
        <details key={t.src} className="past-task">
          <summary>
            <b>{t.src}</b>{t.solved !== undefined && <span className="muted"> · правильно відповіли {num(t.solved)} % учасників</span>}
          </summary>
          <PastOne t={t} />
        </details>
      ))}
    </div>
  );
}

function PastOne({ t }: { t: PastTask }) {
  const [pick, setPick] = useState<number | null>(null);
  const [typed, setTyped] = useState('');
  const [shown, setShown] = useState(false);
  const answer = t.answer !== undefined ? parseAnswer(t.answer) : null;
  const typedOk = answer !== null && parseAnswer(typed) === answer;

  return (
    <div className="past-body">
      <p className="stem"><Rich text={t.stem} /></p>
      {t.figure && <Figure fig={t.figure} />}
      {t.figs && (
        <div className="past-figs">
          {t.figs.map((f) => (
            <figure key={f.cap}><figcaption>{f.cap}</figcaption><Figure fig={f.fig} /></figure>
          ))}
        </div>
      )}

      {t.options && (
        <div className="options">
          {t.options.map((o, i) => {
            const cls = ['option'];
            if (shown && i === t.key) cls.push('correct');
            else if (shown && i === pick) cls.push('wrong');
            else if (i === pick) cls.push('picked');
            return (
              <button key={i} className={cls.join(' ')} disabled={shown} onClick={() => { setPick(i); setShown(true); }}>
                <span className="letter">{LETTERS[i]}</span>
                <Rich text={o} />
              </button>
            );
          })}
        </div>
      )}

      {t.match && (
        <>
          <ol className="match-rows">
            {t.match.rows.map((r, i) => <li key={i}><Rich text={r} /></li>)}
          </ol>
          <div className="match-options">
            {t.match.opts.map((o, i) => (
              <div key={i}><span className="letter">{LETTERS[i]}</span><Rich text={o} /></div>
            ))}
          </div>
        </>
      )}

      {t.answer !== undefined && !shown && (
        <form className="short" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) setShown(true); }}>
          <label>Відповідь:</label>
          <input inputMode="decimal" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="напр. 12,5" />
        </form>
      )}

      {!shown && !t.options && (
        <button className="btn ghost" onClick={() => setShown(true)}>{t.answer !== undefined && typed.trim() ? 'Перевірити' : 'Показати відповідь і розв\'язок'}</button>
      )}

      {shown && (
        <div className={pick === null && !typed.trim() ? 'past-result' : pick === t.key || typedOk ? 'past-result good' : 'past-result bad'}>
          {t.options && <p>{pick === t.key ? 'Правильно! ' : 'Не так. '}Правильна відповідь: <b>{LETTERS[t.key!]}</b>.</p>}
          {t.match && <p>Правильно: {t.match.key.map((k, i) => `${i + 1} — ${LETTERS[k]}`).join(', ')}.</p>}
          {t.answer !== undefined && (
            <p>
              {typed.trim() ? (typedOk ? 'Правильно! ' : `Твоя відповідь: ${typed}. `) : ''}Відповідь: <b>{t.answer}</b>.
            </p>
          )}
          <ol className="steps">
            {t.steps.map((s, i) => <li key={i}><Rich text={s} /></li>)}
          </ol>
        </div>
      )}
    </div>
  );
}
