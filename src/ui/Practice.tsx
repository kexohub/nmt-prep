import { useMemo, useRef, useState } from 'react';
import { buildTask, LETTERS } from '../engine/build';
import { isClose, num, parseAnswer } from '../engine/format';
import { randomSeed } from '../engine/rng';
import type { Prototype, Task, Topic } from '../engine/types';
import { coverage, isMastered, loadProgress, nextPrototype, record, saveProgress } from './progress';
import { Formula, Rich } from './Rich';
import { arrows } from './text';
import { Figure } from './Figure';
import { Shortcut, TrickList } from './Tricks';
import { track } from './stats';

type Phase =
  | { name: 'ask' }
  | { name: 'right' }
  /** Помилка: показуємо розбір і схожу розв'язану задачу. */
  | { name: 'review'; given: string };

const PRAISE = ['Правильно!', 'Так тримати!', 'Чудово!', 'Саме так!', 'Молодець!'];

export function Practice({ topic }: { topic: Topic }) {
  const [progress, setProgress] = useState(() => loadProgress(topic.id));
  const [proto, setProto] = useState<Prototype>(() => nextPrototype(topic, progress));
  const [task, setTask] = useState<Task>(() => buildTask(proto, randomSeed()));
  const [phase, setPhase] = useState<Phase>({ name: 'ask' });
  const [choice, setChoice] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState('');
  const [showSteps, setShowSteps] = useState(false);
  /** Після помилки дитина розв'язує ще одну задачу того ж типу. */
  const [retry, setRetry] = useState(false);
  const mastered = isMastered(topic, progress);
  /** Коли показали задачу: для статистики «скільки думала». */
  const shownAt = useRef(Date.now());

  const similar = useMemo(
    () => (phase.name === 'review' ? buildTask(proto, task.seed + 104729) : null),
    [phase.name, proto, task.seed],
  );

  function answerText(t: Task, picked: number | null, typed: string) {
    if (t.kind === 'single_choice') return picked === null ? '' : `${LETTERS[picked]}) ${t.options[picked]}`;
    return typed;
  }

  function check() {
    let ok: boolean;
    if (task.kind === 'single_choice') {
      if (choice === null) return;
      ok = choice === task.correctIndex;
    } else {
      const v = parseAnswer(input);
      if (v === null) {
        setInputError('Запиши число, наприклад 12,5 або −3');
        return;
      }
      ok = isClose(v, task.value);
    }
    track({
      mode: 'practice',
      topic: topic.id,
      proto: proto.id,
      seed: task.seed,
      ok,
      given: answerText(task, choice, input),
      expected: task.kind === 'single_choice' ? `${LETTERS[task.correctIndex]}) ${task.options[task.correctIndex]}` : num(task.value),
      ms: Date.now() - shownAt.current,
    });
    const next = record(progress, proto.id, ok);
    setProgress(next);
    saveProgress(topic.id, next);
    if (ok) {
      setPhase({ name: 'right' });
    } else {
      setPhase({ name: 'review', given: answerText(task, choice, input) });
    }
  }

  function load(p: Prototype) {
    setProto(p);
    setTask(buildTask(p, randomSeed()));
    setPhase({ name: 'ask' });
    setChoice(null);
    setInput('');
    setInputError('');
    setShowSteps(false);
    shownAt.current = Date.now();
  }

  function goNext() {
    setRetry(false);
    load(nextPrototype(topic, progress, topic.prototypes.length > 1 ? proto.id : undefined));
  }

  function trySimilar() {
    setRetry(true);
    load(proto);
  }

  const correctText = task.kind === 'single_choice' ? `${LETTERS[task.correctIndex]}) ${task.options[task.correctIndex]}` : `${num(task.value)}${task.unit ? ' ' + task.unit : ''}`;
  const pct = Math.round(coverage(topic, progress) * 100);

  return (
    <div className="practice">
      <a href={`#/topic/${topic.id}`} className="back">← Конспект теми</a>
      <div className="status">
        <div className="meter"><div style={{ width: `${pct}%` }} /></div>
        <span>{mastered ? 'Тему пройдено ✓' : `Типів задач розв'язано: ${pct} %`}</span>
        {progress.streak > 0 && <span className="streak">🔥 {progress.streak} поспіль</span>}
      </div>

      {retry && phase.name === 'ask' && <p className="note">Задача того ж типу, що й минула. Ти впораєшся!</p>}

      <section className="card task">
        <p className="kicker">{proto.title}</p>
        <p className="stem"><Rich text={task.stem} /></p>
        {task.figure && <Figure fig={task.figure} />}

        {task.kind === 'single_choice' ? (
          <div className="options">
            {task.options.map((o, i) => {
              const cls = ['option'];
              if (choice === i) cls.push('picked');
              if (phase.name !== 'ask' && i === task.correctIndex) cls.push('correct');
              if (phase.name === 'review' && choice === i) cls.push('wrong');
              return (
                <button key={i} className={cls.join(' ')} disabled={phase.name !== 'ask'} onClick={() => setChoice(i)}>
                  <span className="letter">{LETTERS[i]}</span>
                  <Rich text={o} />
                </button>
              );
            })}
          </div>
        ) : (
          <div className="short">
            <label htmlFor="ans">Відповідь{task.unit ? ` (${task.unit})` : ''}:</label>
            <input
              id="ans"
              inputMode="decimal"
              autoComplete="off"
              value={input}
              disabled={phase.name !== 'ask'}
              onChange={(e) => {
                setInput(e.target.value);
                setInputError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && check()}
              placeholder="напр. 12,5"
            />
            {inputError && <p className="error">{inputError}</p>}
          </div>
        )}

        {phase.name === 'ask' && (
          <button className="btn primary big" onClick={check} disabled={task.kind === 'single_choice' ? choice === null : input.trim() === ''}>
            Перевірити
          </button>
        )}
      </section>

      {phase.name === 'right' && (
        <section className="card good">
          <h2>{PRAISE[progress.answered % PRAISE.length]}</h2>
          {isMastered(topic, progress) && <p>Ти розв'язав(-ла) всі типи задач цієї теми. Тему пройдено! Можеш тренуватися далі або взяти наступну тему.</p>}
          <button className="btn link" onClick={() => setShowSteps((s) => !s)}>
            {showSteps ? 'Сховати розв\'язок' : 'Показати розв\'язок'}
          </button>
          {showSteps && <Steps steps={task.steps} />}
          {showSteps && task.solutionFigure && <Figure fig={task.solutionFigure} />}
          {task.shortcut && <Shortcut steps={task.shortcut} title="А ще можна так, швидше" />}
          <button className="btn primary big" onClick={goNext}>Далі</button>
        </section>
      )}

      {phase.name === 'review' && similar && (
        <section className="card review">
          <h2>Розберімося разом</h2>
          <p>
            Твоя відповідь: <b className="bad">{task.kind === 'single_choice' ? <Rich text={phase.given} /> : phase.given}</b>. Правильна: <b className="ok"><Rich text={correctText} /></b>.
          </p>

          <h3>Правило</h3>
          <div className="rule"><Rich text={arrows(proto.rule)} block /></div>
          {proto.trap && <p className="trap">⚠️ <Rich text={arrows(proto.trap)} /></p>}

          <h3>Розв'язок цієї задачі</h3>
          <Steps steps={task.steps} />
          {task.solutionFigure && <Figure fig={task.solutionFigure} />}
          {task.shortcut && <Shortcut steps={task.shortcut} />}

          <h3>Схожа задача з розв'язком</h3>
          <div className="example">
            <p><Rich text={similar.stem} /></p>
            {similar.figure && <Figure fig={similar.figure} />}
            <Steps steps={similar.steps} />
            {similar.solutionFigure && <Figure fig={similar.solutionFigure} />}
            {similar.shortcut && <Shortcut steps={similar.shortcut} />}
            <p>
              Відповідь:{' '}
              <b>
                <Rich text={similar.kind === 'single_choice' ? similar.options[similar.correctIndex] : `${num(similar.value)}${similar.unit ? ' ' + similar.unit : ''}`} />
              </b>
            </p>
          </div>

          <button className="btn primary big" onClick={trySimilar}>Спробувати таку саму задачу ще раз</button>
        </section>
      )}

      {topic.tricks && topic.tricks.length > 0 && (
        <details className="formulas-mini">
          <summary>Лайфхаки теми</summary>
          <TrickList tricks={topic.tricks} />
        </details>
      )}

      <details className="formulas-mini">
        <summary>Формули теми</summary>
        {topic.formulas.map((f) => (
          <div key={f.name}>
            <span className="muted">{f.name}</span>
            <Formula tex={f.tex} />
          </div>
        ))}
      </details>
    </div>
  );
}

function Steps({ steps }: { steps: string[] }) {
  return (
    <ol className="steps">
      {steps.map((s, i) => (
        <li key={i}><Rich text={arrows(s)} /></li>
      ))}
    </ol>
  );
}
