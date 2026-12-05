/**
 * Опис малюнка до задачі. Координати — математичні (вісь y вгору), у довільних одиницях:
 * рендерер сам підбирає масштаб. Малюнок показує лише дані умови і ніколи не підказує відповідь.
 */
export type P = [number, number];

export type FigItem =
  /** Ламана або многокутник; area — зафарбована область без контуру; hatch — заштрихована (1 — «///», 2 — «\\\\\\»). */
  | { t: 'line'; pts: P[]; closed?: boolean; dash?: boolean; bold?: boolean; fill?: boolean; area?: boolean; hatch?: 1 | 2; /** Тонка лінія сітки. */ faint?: boolean }
  | { t: 'circle'; c: P; r: number; dash?: boolean; fill?: boolean }
  /** Еліпс (основи циліндра, конуса). part: 'front' — нижня половина, 'back' — верхня. */
  | { t: 'ellipse'; c: P; rx: number; ry: number; dash?: boolean; part?: 'all' | 'front' | 'back' }
  /** Позначка кута при вершині v між променями на a і b (менший кут). right — прямий кут квадратиком; n — кількість дуг. */
  | { t: 'angle'; v: P; a: P; b: P; right?: boolean; n?: 1 | 2 | 3; label?: string; size?: number; /** Де підпис: частка кута від a до b (типово 0,5). */ lpos?: number }
  /** Позначки рівних відрізків. */
  | { t: 'tick'; a: P; b: P; n: 1 | 2 | 3 }
  /** Точка; open — порожня (точка не належить графіку). */
  | { t: 'dot'; at: P; open?: boolean }
  /** Стрілка; axis — тонка, як вісь координат; bold — товста кольорова (швидкість, напрямок руху). */
  | { t: 'arrow'; a: P; b: P; axis?: boolean; bold?: boolean }
  /** Підпис. push — напрямок (у математичних координатах), у який зсунути текст від точки at. */
  | { t: 'text'; at: P; s: string; push?: P; small?: boolean; /** Відступ від точки в пікселях (типово 13). */ off?: number };

export type Figure = {
  items: FigItem[];
  /** Сітка з осями координат (для задач на координатній площині). */
  grid?: { x: [number, number]; y: [number, number] };
  /** Більший розмір (графіки функцій). */
  big?: boolean;
};

/** Усі опорні точки малюнка — для масштабування і перевірок. */
export function figurePoints(f: Figure): P[] {
  const out: P[] = [];
  for (const it of f.items) {
    switch (it.t) {
      case 'line':
        out.push(...it.pts);
        break;
      case 'circle':
        out.push([it.c[0] - it.r, it.c[1] - it.r], [it.c[0] + it.r, it.c[1] + it.r]);
        break;
      case 'ellipse':
        out.push([it.c[0] - it.rx, it.c[1] - it.ry], [it.c[0] + it.rx, it.c[1] + it.ry]);
        break;
      case 'angle':
        out.push(it.v);
        break;
      case 'tick':
      case 'arrow':
        out.push(it.a, it.b);
        break;
      case 'dot':
      case 'text':
        out.push(it.at);
        break;
    }
  }
  if (f.grid) out.push([f.grid.x[0], f.grid.y[0]], [f.grid.x[1], f.grid.y[1]]);
  return out;
}
