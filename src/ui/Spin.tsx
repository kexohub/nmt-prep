import { useEffect, useRef, useState } from 'react';
import { spinBox, spinFrame, type SpinKind } from './spin';

const TURN = 4500; // мс на повний оберт
const HOLD = 1800; // мс показуємо готове тіло

const NAME: Record<SpinKind, string> = { cylinder: 'прямокутник', cone: 'прямокутний трикутник', sphere: 'півкруг' };

/** Анімація: фігура обертається навколо осі й утворює тіло. Натискання — пауза. */
export function Spin({ kind }: { kind: SpinKind }) {
  const g = useRef<SVGGElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t = useRef(0);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const draw = () => {
      const x = t.current % (TURN + HOLD);
      const k = Math.min(x / TURN, 1);
      if (g.current) g.current.innerHTML = spinFrame(kind, still ? Math.PI / 4 : 2 * Math.PI * k, still ? 1 : k);
    };
    draw();
    if (still || paused || !visible) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      t.current += Math.min(now - last, 100);
      last = now;
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [kind, paused, visible, still]);

  const [x, y, w, h] = spinBox(kind);
  return (
    <div className="figure spin" ref={box}>
      <button type="button" onClick={() => setPaused((v) => !v)} aria-label={`${NAME[kind]} обертається навколо осі; ${paused ? 'продовжити' : 'пауза'}`}>
        <svg viewBox={`${x} ${y} ${w} ${h}`} width={w} height={h}>
          <g ref={g} />
        </svg>
        {!still && <span className="spin-hint muted">{paused ? 'натисніть на малюнок, щоб продовжити' : 'натисніть на малюнок, щоб зупинити'}</span>}
      </button>
    </div>
  );
}
