import { useEffect, useMemo, useState } from 'react';
import { READY_TOPICS } from '../content';
import { LETTERS } from '../engine/build';
import { buildExam, EXAM_MAX, EXAM_MINUTES, maxPoints, PASS_POINTS, scoreQuestion, toScale, type ExamAnswer, type ExamQuestion } from '../engine/exam';
import { num, parseAnswer } from '../engine/format';
import { randomSeed } from '../engine/rng';
import { loadProgress, record, saveProgress } from './progress';
import { Figure } from './Figure';
import { Shortcut } from './Tricks';
import { Rich } from './Rich';
import { track } from './stats';
import { arrows } from './text';

/** Стан тесту зберігається на пристрої, щоб випадкове перезавантаження нічого не зламало. */
type ExamState = { seed: number; answers: ExamAnswer[]; startedAt: number; finishedAt: number | null; current: number };

const KEY = 'nmt-prep:exam:v1';

function load(): ExamState | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return s && typeof s.seed === 'number' ? s : null;
  } catch {
    return null;
  }
}
function save(s: ExamState | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {
    /* приватний режим: тест працює, але не переживе перезавантаження */
  }
}

const topicTitle = (id: string) => READY_TOPICS.find((t) => t.id === id);

function isAnswered(a: ExamAnswer): boolean {
  if (a === null || a === undefined) return false;
  if (typeof a === 'string') return a.trim() !== '';
  if (Array.isArray(a)) return a.some((x) => x !== null);
  return true;
}

export function Exam() {
  const [state, setState] = useState<ExamState | null>(load);
  const exam = useMemo(() => (state ? buildExam(READY_TOPICS, state.seed) : null), [state?.seed]);

  function update(next: ExamState | null) {
    setState(next);
    save(next);
  }

  function start() {
    update({ seed: randomSeed(), answers: Array(22).fill(null), startedAt: Date.now(), finishedAt: null, current: 0 });
    window.scrollTo(0, 0);
  }

  if (!state || !exam) return <Intro onStart={start} />;
  if (state.finishedAt) return <Results exam={exam} state={state} onRestart={start} />;
  return <Run exam={exam} state={state} update={update} />;
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <>
      <a href="#/" className="back">← Усі теми</a>
      <h1>Пробний НМТ з математики</h1>
      <section className="card">
        <p>Як на справжньому тесті: <b>22 завдання</b>, максимум <b>32 бали</b>.</p>
        <ul className="plain">
          <li>1–15 — вибери одну правильну відповідь (1 бал);</li>
          <li>16–18 — установи відповідність (до 3 балів);</li>
          <li>19–22 — запиши відповідь числом (2 бали).</li>
        </ul>
        <p className="muted">
          Орієнтуйся на {EXAM_MINUTES} хвилин: на НМТ блок із двох предметів триває 120 хвилин. Відповіді й розв'язки побачиш у кінці, а помилки
          підкажуть, які теми доопрацювати. Завдання беруться з усіх 35 тем програми.
        </p>
      </section>
      <button className="btn primary big" onClick={onStart}>Почати тест</button>
    </>
  );
}

function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function Run({ exam, state, update }: { exam: ExamQuestion[]; state: ExamState; update: (s: ExamState | null) => void }) {
  const now = useNow();
  const [confirm, setConfirm] = useState(false);
  const left = state.startedAt + EXAM_MINUTES * 60_000 - now;
  const mm = Math.floor(Math.abs(left) / 60_000);
  const ss = Math.floor((Math.abs(left) % 60_000) / 1000);
  const q = exam[state.current];
  const answer = state.answers[state.current];
  const answered = state.answers.filter(isAnswered).length;

  function setAnswer(a: ExamAnswer) {
    const answers = [...state.answers];
    answers[state.current] = a;
    update({ ...state, answers });
  }
  function go(i: number) {
    setConfirm(false);
    update({ ...state, current: Math.max(0, Math.min(exam.length - 1, i)) });
  }
  function finish() {
    // Результати тесту йдуть і в прогрес тем: помилки підніматимуть ці типи задач у тренуванні.
    exam.forEach((qq, i) => {
      if (!isAnswered(state.answers[i])) return;
      const ok = scoreQuestion(qq, state.answers[i], parseAnswer) === maxPoints(qq);
      saveProgress(qq.topicId, record(loadProgress(qq.topicId), qq.proto.id, ok));
      track({ mode: 'exam', topic: qq.topicId, proto: qq.proto.id, seed: 'seed' in qq.task ? qq.task.seed : state.seed, ok, given: givenText(qq, state.answers[i]), expected: correctText(qq), ms: null });
    });
    update({ ...state, finishedAt: Date.now() });
    window.scrollTo(0, 0);
  }

  return (
    <div className="exam">
      <div className="exam-bar">
        <span className={left < 0 ? 'timer over' : left < 5 * 60_000 ? 'timer low' : 'timer'}>
          {left < 0 ? `Час вийшов (+${mm}:${String(ss).padStart(2, '0')})` : `⏱ ${mm}:${String(ss).padStart(2, '0')}`}
        </span>
        <span className="muted">Відповіді: {answered} з 22</span>
      </div>
      <nav className="qnav" aria-label="Номери завдань">
        {exam.map((qq, i) => (
          <button
            key={qq.n}
            className={['qn', i === state.current ? 'cur' : '', isAnswered(state.answers[i]) ? 'done' : ''].join(' ')}
            onClick={() => go(i)}
          >
            {qq.n}
          </button>
        ))}
      </nav>

      <section className="card task">
        <p className="kicker">
          Завдання {q.n} · {q.task.kind === 'single_choice' ? '1 бал' : q.task.kind === 'matching' ? 'до 3 балів' : '2 бали'}
        </p>
        <Question q={q} answer={answer} onAnswer={setAnswer} />
      </section>

      <div className="exam-nav">
        <button className="btn ghost" onClick={() => go(state.current - 1)} disabled={state.current === 0}>← Назад</button>
        {state.current < exam.length - 1 ? (
          <button className="btn primary" onClick={() => go(state.current + 1)}>Далі →</button>
        ) : (
          <button className="btn primary" onClick={() => setConfirm(true)}>Завершити</button>
        )}
      </div>

      {!confirm ? (
        <button className="btn link" onClick={() => setConfirm(true)}>Завершити тест і побачити результат</button>
      ) : (
        <section className="card confirm">
          <p>
            {answered < 22 ? `Без відповіді ще ${22 - answered} завд. ` : 'Усі завдання мають відповідь. '}
            Завершити тест? Змінити відповіді потім не вийде.
          </p>
          <div className="exam-nav">
            <button className="btn ghost" onClick={() => setConfirm(false)}>Повернутися</button>
            <button className="btn primary" onClick={finish}>Так, завершити</button>
          </div>
        </section>
      )}
    </div>
  );
}

function Question({ q, answer, onAnswer, locked = false }: { q: ExamQuestion; answer: ExamAnswer; onAnswer?: (a: ExamAnswer) => void; locked?: boolean }) {
  const t = q.task;
  if (t.kind === 'single_choice') {
    return (
      <>
        <p className="stem"><Rich text={t.stem} /></p>
        {t.figure && <Figure fig={t.figure} />}
        <div className="options">
          {t.options.map((o, i) => {
            const cls = ['option'];
            if (answer === i) cls.push(locked ? (i === t.correctIndex ? 'correct' : 'wrong') : 'picked');
            if (locked && i === t.correctIndex) cls.push('correct');
            return (
              <button key={i} className={cls.join(' ')} disabled={locked} onClick={() => onAnswer?.(i)}>
                <span className="letter">{LETTERS[i]}</span>
                <Rich text={o} />
              </button>
            );
          })}
        </div>
      </>
    );
  }
  if (t.kind === 'short_answer') {
    const value = typeof answer === 'string' ? answer : '';
    const bad = value.trim() !== '' && parseAnswer(value) === null;
    return (
      <>
        <p className="stem"><Rich text={t.stem} /></p>
        {t.figure && <Figure fig={t.figure} />}
        <div className="short">
          <label htmlFor={`a${q.n}`}>Відповідь{t.unit ? ` (${t.unit})` : ''}:</label>
          <input id={`a${q.n}`} inputMode="decimal" autoComplete="off" value={value} disabled={locked} placeholder="напр. 12,5" onChange={(e) => onAnswer?.(e.target.value)} />
          {bad && <p className="error">Запиши число, наприклад 12,5 або −3</p>}
        </div>
      </>
    );
  }
  const picks = Array.isArray(answer) ? answer : [null, null, null];
  return (
    <>
      <p className="stem">Установіть відповідність між умовою (1–3) та відповіддю (А–Д).</p>
      <ol className="match-rows">
        {t.rows.map((r, i) => (
          <li key={i}><Rich text={r.stem} />{r.figure && <Figure fig={r.figure} />}</li>
        ))}
      </ol>
      <div className="match-options">
        {t.options.map((o, i) => (
          <div key={i}><span className="letter">{LETTERS[i]}</span> <Rich text={o} /></div>
        ))}
      </div>
      <table className="match-grid">
        <thead>
          <tr><th />{LETTERS.map((l) => <th key={l}>{l}</th>)}</tr>
        </thead>
        <tbody>
          {t.rows.map((_, r) => (
            <tr key={r}>
              <th>{r + 1}</th>
              {LETTERS.map((_, c) => {
                const cls = ['cell'];
                if (picks[r] === c) cls.push(locked ? (t.answer[r] === c ? 'correct' : 'wrong') : 'picked');
                if (locked && t.answer[r] === c) cls.push('correct');
                return (
                  <td key={c}>
                    <button
                      className={cls.join(' ')}
                      disabled={locked}
                      aria-label={`${r + 1} — ${LETTERS[c]}`}
                      onClick={() => {
                        const next = [...picks];
                        next[r] = next[r] === c ? null : c;
                        onAnswer?.(next);
                      }}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/** Відповідь дитини текстом — для статистики. */
function givenText(q: ExamQuestion, a: ExamAnswer): string {
  const t = q.task;
  if (a === null) return '';
  if (t.kind === 'single_choice' && typeof a === 'number') return `${LETTERS[a]}) ${t.options[a]}`;
  if (Array.isArray(a)) return a.map((x, i) => `${i + 1}–${x === null ? '?' : LETTERS[x]}`).join(', ');
  return String(a);
}

function correctText(q: ExamQuestion): string {
  const t = q.task;
  if (t.kind === 'single_choice') return `${LETTERS[t.correctIndex]}) ${t.options[t.correctIndex]}`;
  if (t.kind === 'short_answer') return `${num(t.value)}${t.unit ? ' ' + t.unit : ''}`;
  return t.answer.map((a, i) => `${i + 1}–${LETTERS[a]}`).join(', ');
}

function Results({ exam, state, onRestart }: { exam: ExamQuestion[]; state: ExamState; onRestart: () => void }) {
  const scores = exam.map((q, i) => scoreQuestion(q, state.answers[i], parseAnswer));
  const total = scores.reduce((a, b) => a + b, 0);
  const scaled = toScale(total);
  const minutes = Math.round(((state.finishedAt ?? Date.now()) - state.startedAt) / 60_000);
  const [open, setOpen] = useState<number | null>(null);

  // Теми, де втрачено бали: туди веде «доопрацювати».
  const weak = new Map<string, number>();
  exam.forEach((q, i) => {
    const lost = maxPoints(q) - scores[i];
    if (lost > 0) weak.set(q.topicId, (weak.get(q.topicId) ?? 0) + lost);
  });
  const weakList = [...weak.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <>
      <a href="#/" className="back">← Усі теми</a>
      <h1>Результат пробного тесту</h1>
      <section className={total >= PASS_POINTS ? 'card good score' : 'card review score'}>
        <p className="big-num">{total} <span className="muted">з {EXAM_MAX} балів</span></p>
        {scaled !== null ? (
          <p>За шкалою 100–200: <b>{scaled}</b>. Поріг «склав» подолано!</p>
        ) : (
          <p>Поки що нижче порогу ({PASS_POINTS} балів). Нічого страшного: нижче є теми, з яких варто почати.</p>
        )}
        <p className="muted small">
          Час: {minutes} хв. Бал 100–200 пораховано за офіційною таблицею переведення (Порядок прийому 2026, додаток 5).
        </p>
      </section>

      {weakList.length > 0 && (
        <section className="card">
          <h2>Що доопрацювати</h2>
          <ul className="weak">
            {weakList.map(([id, lost]) => {
              const t = topicTitle(id);
              return (
                <li key={id}>
                  <a href={`#/practice/${id}`}>{t ? `${t.number}. ${t.title}` : id}</a>
                  <span className="muted"> — втрачено {lost} б.</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <h2>Завдання і розв'язки</h2>
      <ol className="review-list">
        {exam.map((q, i) => {
          const full = scores[i] === maxPoints(q);
          const t = q.task;
          return (
            <li key={q.n} className="card">
              <button className="review-head" onClick={() => setOpen(open === i ? null : i)}>
                <span className={full ? 'ok' : scores[i] > 0 ? 'part' : 'bad'}>{full ? '✓' : scores[i] > 0 ? '±' : '✗'}</span>
                <span>Завдання {q.n}</span>
                <span className="muted">{scores[i]} / {maxPoints(q)} · {q.proto.title}</span>
              </button>
              {open === i && (
                <div className="review-body">
                  <Question q={q} answer={state.answers[i]} locked />
                  {t.kind === 'short_answer' && (
                    <p>Твоя відповідь: <b className={full ? 'ok' : 'bad'}>{typeof state.answers[i] === 'string' && state.answers[i] ? String(state.answers[i]) : '—'}</b></p>
                  )}
                  <p>Правильна відповідь: <b className="ok"><Rich text={correctText(q)} /></b></p>
                  <h3>Розв'язок</h3>
                  {t.kind === 'matching' ? (
                    t.rows.map((r, k) => (
                      <div key={k}>
                        <p className="muted">{k + 1}.</p>
                        <ol className="steps">{r.steps.map((s, j) => <li key={j}><Rich text={arrows(s)} /></li>)}</ol>
                      </div>
                    ))
                  ) : (
                    <>
                      <ol className="steps">{t.steps.map((s, j) => <li key={j}><Rich text={arrows(s)} /></li>)}</ol>
                      {t.solutionFigure && <Figure fig={t.solutionFigure} />}
                      {t.shortcut && <Shortcut steps={t.shortcut} />}
                    </>
                  )}
                  <p className="rule"><Rich text={arrows(q.proto.rule)} /></p>
                  {!full && <a className="btn ghost" href={`#/practice/${q.topicId}`}>Потренувати цю тему</a>}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <button className="btn primary big" onClick={onRestart}>Пройти новий варіант</button>
    </>
  );
}
