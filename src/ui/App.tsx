import { useEffect, useState } from 'react';
import { MATH_TOPICS } from '../content';
import type { Topic } from '../engine/types';
import { Exam } from './Exam';
import { Practice } from './Practice';
import { coverage, isMastered, loadProgress } from './progress';
import { Notes } from './Notes';
import { PastTasks } from './PastTasks';
import { PAST_SOURCE, pastFor } from '../content/math/past';
import { ResetProgress } from './Reset';
import { statsEnabled } from './stats';
import { Formula } from './Rich';
import { TrickList } from './Tricks';

type View = { name: 'home' } | { name: 'exam' } | { name: 'topic'; id: string } | { name: 'practice'; id: string };

function parseHash(): View {
  const [, kind, id] = location.hash.split('/');
  if (kind === 'exam') return { name: 'exam' };
  if (kind === 'topic' && id) return { name: 'topic', id };
  if (kind === 'practice' && id) return { name: 'practice', id };
  return { name: 'home' };
}

export function App() {
  const [view, setView] = useState<View>(parseHash);
  useEffect(() => {
    const on = () => {
      setView(parseHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const topic = view.name === 'topic' || view.name === 'practice' ? MATH_TOPICS.find((t) => t.topic?.id === view.id)?.topic : undefined;

  return (
    <div className="app">
      <header className="bar">
        <a href="#/" className="brand">НМТ · Математика</a>
      </header>
      <main>
        {view.name === 'home' && <Home />}
        {view.name === 'topic' && topic && <TopicPage topic={topic} />}
        {view.name === 'practice' && topic && <Practice key={topic.id} topic={topic} />}
        {view.name === 'exam' && <Exam />}
        {(view.name === 'topic' || view.name === 'practice') && !topic &&<p>Тему не знайдено. <a href="#/">До списку тем</a></p>}
      </main>
      <footer className="foot">
        Безкоштовно. Завдання складено за програмою НМТ; демоваріанти — © УЦОЯО.
        {statsEnabled() && <> Сайт анонімно рахує, які задачі даються важко (без імен і контактів), щоб додати туди пояснення.</>}
      </footer>
    </div>
  );
}

function Home() {
  const [, bump] = useState(0);
  return (
    <>
      <a className="card exam-card" href="#/exam">
        <b>Пробний НМТ</b>
        <span className="muted">22 завдання, 32 бали, результат за шкалою 100–200 і поради, що доопрацювати</span>
      </a>
      <h1>Обери тему</h1>
      <p className="muted">Кожна тема: короткий конспект, потім тренування. Якщо помилка — розберемо разом і спробуєш ще раз.</p>
      <ol className="topics">
        {[...MATH_TOPICS].sort((a, b) => Number(!!b.topic) - Number(!!a.topic)).map((t) => {
          if (!t.topic) {
            return (
              <li key={t.number} className="topic soon">
                <span className="num">{t.number}</span>
                <span className="name">{t.title}</span>
                <span className="tag">скоро</span>
              </li>
            );
          }
          const p = loadProgress(t.topic.id);
          const done = isMastered(t.topic, p);
          const pct = Math.round(coverage(t.topic, p) * 100);
          return (
            <li key={t.number} className="topic">
              <a href={`#/topic/${t.topic.id}`}>
                <span className="num">{t.number}</span>
                <span className="name">{t.title}</span>
                <span className={done ? 'tag ok' : 'tag'}>{done ? 'пройдено ✓' : `${pct} %`}</span>
              </a>
              <div className="meter"><div style={{ width: `${pct}%` }} /></div>
            </li>
          );
        })}
      </ol>
      <ResetProgress onDone={() => bump((n) => n + 1)} />
    </>
  );
}

function TopicPage({ topic }: { topic: Topic }) {
  return (
    <>
      <a href="#/" className="back">← Усі теми</a>
      <h1>{topic.number}. {topic.title}</h1>
      <section className="card">
        <h2>Коротко</h2>
        <Notes notes={topic.notes ?? []} />
      </section>
      <section className="card">
        <h2>Формули</h2>
        <dl className="formulas">
          {topic.formulas.map((f) => (
            <div key={f.name}>
              <dt>{f.name}</dt>
              <dd><Formula tex={f.tex} /></dd>
            </div>
          ))}
        </dl>
      </section>
      {topic.tricks && topic.tricks.length > 0 && (
        <section className="card">
          <h2>Лайфхаки: як рахувати швидше</h2>
          <TrickList tricks={topic.tricks} />
        </section>
      )}
      {pastFor(topic.id).length > 0 && (
        <section className="card">
          <h2>Завдання з НМТ минулих років</h2>
          <p className="muted small">
            Справжні завдання з офіційних тестів (© УЦОЯО, <a href={PAST_SOURCE} target="_blank" rel="noreferrer">архів завдань</a>). Спробуй розв'язати сам, потім відкрий розв'язок.
          </p>
          <PastTasks tasks={pastFor(topic.id)} />
        </section>
      )}
      <a className="btn primary big" href={`#/practice/${topic.id}`}>Тренуватися</a>
    </>
  );
}
