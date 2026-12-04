import * as H from './note-figs-geo';
import type { Note } from '../../engine/types';

/** Конспекти тем 25–35. */
export const NOTES_C: Record<string, Note[]> = {
  m25: [
    {
      title: 'Ймовірність',
      items: [
        { term: 'Класична', text: '$P = \\dfrac{m}{n}$: сприятливі наслідки поділити на всі рівноможливі', example: 'парне на кубику: $\\dfrac{3}{6} = \\dfrac{1}{2}$' },
        { term: 'Межі', text: '$0 \\le P \\le 1$: $0$ — неможлива подія, $1$ — вірогідна' },
        { term: 'Протилежна подія', text: '$P(\\bar{A}) = 1 - P(A)$', example: 'не шістка: $1 - \\dfrac{1}{6} = \\dfrac{5}{6}$' },
        { term: 'Два кубики', text: '$6 \\cdot 6 = 36$ рівноможливих пар', example: 'сума 7: $6$ пар, $P = \\dfrac{6}{36} = \\dfrac{1}{6}$' },
        { term: 'Дві монети', text: '$2 \\cdot 2 = 4$ наслідки: ГГ, ГЧ, ЧГ, ЧЧ', example: 'один герб: $\\dfrac{2}{4} = \\dfrac{1}{2}$' },
      ],
    },
    {
      title: 'Статистика (ряд $2, 3, 3, 5, 7$)',
      items: [
        { term: 'Середнє', text: 'сума : кількість', example: '$20 : 5 = 4$' },
        { term: 'Медіана', text: 'середнє число впорядкованого ряду (для парної кількості — півсума двох середніх)', example: '$3$' },
        { term: 'Мода', text: 'значення, що трапляється найчастіше', example: '$3$' },
        { term: 'Розмах', text: 'найбільше − найменше', example: '$7 - 2 = 5$' },
      ],
    },
  ],
  m26: [
    {
      title: 'Пари кутів',
      items: [
        { term: 'Суміжні', text: 'спільна сторона, дві інші — одна пряма; сума $180^\\circ$', example: '$70^\\circ$ і $110^\\circ$', figure: H.adjacent },
        { term: 'Вертикальні', text: 'рівні', example: '$40^\\circ$ і $40^\\circ$', figure: H.vertical },
        { term: 'Повний оберт', text: '$360^\\circ$' },
        { term: 'Бісектриса', text: 'ділить кут навпіл', example: 'кут $80^\\circ$: дві частини по $40^\\circ$', figure: H.bisector },
      ],
    },
    {
      title: 'Паралельні прямі і січна',
      items: [
        { term: 'Відповідні', text: 'рівні', example: '$65^\\circ = 65^\\circ$', figure: H.corresponding },
        { term: 'Внутрішні різносторонні', text: 'рівні', figure: H.alternate },
        { term: 'Внутрішні односторонні', text: 'сума $180^\\circ$', example: '$65^\\circ + 115^\\circ = 180^\\circ$', figure: H.coInterior },
      ],
    },
  ],
  m27: [
    {
      title: 'Будь-який трикутник',
      items: [
        { term: 'Сума кутів', text: '$180^\\circ$', example: '$50^\\circ$ і $60^\\circ$: третій $70^\\circ$', figure: H.angleSum },
        { term: 'Рівнобедрений', text: 'кути при основі рівні', example: 'кут при вершині $40^\\circ$: при основі по $70^\\circ$', figure: H.isosceles },
        { term: 'Середня лінія', text: 'паралельна стороні і дорівнює її половині', example: 'сторона $12$: середня лінія $6$', figure: H.midline },
        { term: 'Теорема косинусів', text: '$c^2 = a^2 + b^2 - 2ab\\cos\\gamma$', figure: H.cosines },
        { term: 'Подібні', text: 'сторони пропорційні з коефіцієнтом $k$, площі — як $k^2$', example: '$k = 3$: площа у $9$ разів більша', figure: H.similar },
      ],
    },
    {
      title: 'Прямокутний трикутник',
      items: [
        { term: 'Піфагор', text: '$c^2 = a^2 + b^2$ ($c$ — гіпотенуза)', example: 'катети $6$ і $8$: $c = 10$', figure: H.pythagoras },
        { term: '$\\sin\\alpha$', text: 'протилежний катет : гіпотенуза', figure: H.trigSides },
        { term: '$\\cos\\alpha$', text: 'прилеглий катет : гіпотенуза' },
        { term: '$\\operatorname{tg}\\alpha$', text: 'протилежний катет : прилеглий' },
        { term: 'Кут $30^\\circ$', text: 'катет проти нього — половина гіпотенузи', example: 'гіпотенуза $14$: катет $7$', figure: H.angle30 },
      ],
    },
  ],
  m28: [
    {
      title: 'Види чотирикутників',
      items: [
        { term: 'Будь-який опуклий', text: 'сума кутів $360^\\circ$' },
        { term: 'Паралелограм', text: 'протилежні сторони і кути рівні; сусідні кути в сумі $180^\\circ$; діагоналі діляться навпіл', example: 'кут $70^\\circ$: сусідній $110^\\circ$', figure: H.parallelogram },
        { term: 'Прямокутник', text: 'паралелограм з прямими кутами; діагоналі рівні', example: '$6 \\times 8$: діагональ $10$', figure: H.rectangle },
        { term: 'Ромб', text: 'усі сторони рівні; діагоналі перпендикулярні і ділять кути навпіл', example: 'діагоналі $6$ і $8$: сторона $5$', figure: H.rhombus },
        { term: 'Квадрат', text: 'і прямокутник, і ромб', example: 'сторона $a$: діагональ $a\\sqrt{2}$', figure: H.square },
        { term: 'Трапеція', text: 'дві сторони паралельні (основи)', figure: H.trapezoid },
      ],
    },
    {
      title: 'Формули',
      items: [
        { term: 'Периметр прямокутника', text: '$P = 2(a + b)$', example: '$3$ і $5$: $P = 16$', figure: H.perimeter },
        { term: 'Площа ромба', text: '$S = \\dfrac{d_1 d_2}{2}$', example: '$\\dfrac{6 \\cdot 8}{2} = 24$', figure: H.rhombusArea },
        { term: 'Середня лінія трапеції', text: 'півсума основ: $\\dfrac{a + b}{2}$', example: 'основи $4$ і $10$: $7$', figure: H.trapezoidMid },
      ],
    },
  ],
  m29: [
    {
      title: 'Коло і круг',
      items: [
        { term: 'Довжина кола', text: '$C = 2\\pi R$', example: '$R = 5$: $10\\pi$', figure: H.circle },
        { term: 'Площа круга', text: '$S = \\pi R^2$', example: '$R = 5$: $25\\pi$', figure: H.disk },
        { term: 'Дуга, сектор', text: 'частка $\\dfrac{\\alpha}{360^\\circ}$ від кола чи круга', example: '$90^\\circ$, $R = 4$: сектор $\\dfrac{1}{4} \\cdot 16\\pi = 4\\pi$', figure: H.sector },
        { term: 'Вписаний кут', text: 'половина центрального, що спирається на ту саму дугу', example: 'центральний $100^\\circ$: вписаний $50^\\circ$', figure: H.inscribed },
        { term: 'Кут на діаметр', text: 'прямий' },
        { term: 'Прямокутний трикутник', text: 'центр описаного кола — середина гіпотенузи, $R = \\dfrac{c}{2}$', example: 'гіпотенуза $10$: $R = 5$', figure: H.rightInCircle },
      ],
    },
    {
      title: 'Многокутники',
      items: [
        { term: 'Сума кутів', text: '$180^\\circ(n - 2)$', example: 'шестикутник: $180^\\circ \\cdot 4 = 720^\\circ$' },
        { term: 'Правильний', text: 'кожен кут — сума : $n$', example: 'шестикутник: $720^\\circ : 6 = 120^\\circ$', figure: H.hexagon },
        { term: 'Зовнішні кути', text: 'сума завжди $360^\\circ$' },
      ],
    },
  ],
  m30: [
    {
      title: 'Площі',
      items: [
        { term: 'Прямокутник', text: '$ab$', example: '$3 \\times 7 = 21$', figure: H.areaRect },
        { term: 'Квадрат', text: '$a^2$' },
        { term: 'Паралелограм', text: '$a h_a$ або $ab\\sin\\gamma$', figure: H.areaParallelogram },
        { term: 'Трикутник', text: '$\\dfrac{1}{2} a h_a$ або $\\dfrac{1}{2} ab\\sin\\gamma$', example: 'основа $10$, висота $6$: $30$', figure: H.areaTriangle },
        { term: 'Трапеція', text: '$\\dfrac{a + b}{2} \\cdot h$', example: 'основи $4$ і $10$, висота $5$: $35$', figure: H.areaTrapezoid },
        { term: 'Круг', text: '$\\pi R^2$' },
      ],
    },
    {
      title: 'Масштаб',
      items: [{ term: 'Розміри в $k$ разів', text: 'площа змінюється в $k^2$ разів', example: 'сторони вдвічі більші — площа вчетверо', figure: H.scale }],
    },
  ],
  m31: [
    {
      title: 'Точки',
      items: [
        { term: 'Відстань', text: '$d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$', example: '$(1;\\ 2)$ і $(4;\\ 6)$: $\\sqrt{9 + 16} = 5$', figure: H.distance },
        { term: 'Середина', text: 'півсума координат кінців', example: '$(1;\\ 2)$ і $(5;\\ 8)$: $(3;\\ 5)$', figure: H.midpoint },
      ],
    },
    {
      title: 'Вектори',
      items: [
        { term: '$\\overrightarrow{AB}$', text: 'координати кінця мінус координати початку', example: '$A(1;\\ 2)$, $B(4;\\ 6)$: $(3;\\ 4)$', figure: H.vectorAB },
        { term: 'Довжина', text: '$|\\vec{a}| = \\sqrt{a_x^2 + a_y^2}$', example: '$(3;\\ 4)$: $5$' },
        { term: 'Сума, множення на число', text: 'покоординатно', example: '$(1;\\ 2) + (3;\\ -1) = (4;\\ 1)$', figure: H.vectorSum },
        { term: 'Скалярний добуток', text: '$a_x b_x + a_y b_y = |\\vec{a}||\\vec{b}|\\cos\\varphi$', example: '$(1;\\ 2) \\cdot (3;\\ 4) = 3 + 8 = 11$' },
        { term: 'Перпендикулярні', text: 'скалярний добуток $= 0$', example: '$(2;\\ 1) \\cdot (-1;\\ 2) = 0$', figure: H.perpendicular },
      ],
    },
  ],
  m32: [
    {
      title: 'Площина задається',
      items: [
        { term: 'Трьома точками', text: 'що не лежать на одній прямій' },
        { term: 'Прямою і точкою', text: 'поза нею' },
        { term: 'Двома прямими', text: 'що перетинаються або паралельні' },
      ],
    },
    {
      title: 'Дві прямі в просторі',
      items: [
        { term: 'Перетинаються', text: 'одна спільна точка', figure: H.linesCross },
        { term: 'Паралельні', text: 'в одній площині і без спільних точок', figure: H.linesParallel },
        { term: 'Мимобіжні', text: 'не лежать в одній площині', figure: H.linesSkew },
      ],
    },
    {
      title: 'Перпендикуляр і похила',
      items: [
        { term: 'Відстань до площини', text: 'довжина перпендикуляра', figure: H.slantDistance },
        { term: 'Трикутник', text: 'перпендикуляр, похила і проєкція — прямокутний трикутник (похила — гіпотенуза)', example: 'перпендикуляр $6$, проєкція $8$: похила $10$', figure: H.slant },
        { term: 'Кут з площиною', text: 'кут між похилою та її проєкцією', figure: H.slantAngle },
      ],
    },
  ],
  m33: [
    {
      title: 'Многогранники',
      items: [
        { term: 'Призма', text: 'дві рівні основи, бічні грані — паралелограми' },
        { term: 'Прямокутний паралелепіпед', text: 'усі грані — прямокутники', example: '$2 \\times 3 \\times 4$: $V = 24$', figure: H.box },
        { term: 'Куб', text: 'усі грані — квадрати', example: 'ребро $3$: $V = 27$', figure: H.cube },
        { term: 'Піраміда', text: 'основа — многокутник, бічні грані — трикутники зі спільною вершиною' },
      ],
    },
    {
      title: "Об'єми",
      items: [
        { term: 'Призма', text: '$V = S_{\\text{осн}} \\cdot h$', figure: H.prism },
        { term: 'Піраміда', text: 'утричі менше: $V = \\dfrac{1}{3} S_{\\text{осн}} \\cdot h$', example: 'основа $9$, висота $5$: $15$', figure: H.pyramid },
        { term: 'Діагональ паралелепіпеда', text: '$d = \\sqrt{a^2 + b^2 + c^2}$', example: '$2, 3, 6$: $\\sqrt{49} = 7$', figure: H.boxDiag },
      ],
    },
  ],
  m34: [
    {
      title: 'Як утворюються',
      items: [
        { term: 'Циліндр', text: 'обертання прямокутника навколо сторони', spin: 'cylinder' },
        { term: 'Конус', text: 'обертання прямокутного трикутника навколо катета', spin: 'cone' },
        { term: 'Куля', text: 'обертання півкруга навколо діаметра', spin: 'sphere' },
      ],
    },
    {
      title: "Об'єми і площі",
      items: [
        { term: 'Циліндр', text: '$V = \\pi R^2 h$', example: '$R = 2$, $h = 5$: $20\\pi$', figure: H.cylinder },
        { term: 'Конус', text: 'утричі менше: $V = \\dfrac{1}{3}\\pi R^2 h$', example: '$R = 3$, $h = 4$: $12\\pi$', figure: H.cone },
        { term: 'Куля', text: '$V = \\dfrac{4}{3}\\pi R^3$', example: '$R = 3$: $36\\pi$', figure: H.ball },
        { term: 'Сфера', text: '$S = 4\\pi R^2$', example: '$R = 3$: $36\\pi$' },
        { term: 'Відповідь', text: 'часто записують через $\\pi$, підставляти $3{,}14$ не треба' },
      ],
    },
  ],
  m35: [
    {
      title: 'Точки і вектори',
      items: [
        { term: 'Координати', text: 'три: $(x;\\ y;\\ z)$; формули ті самі, що на площині, плюс третя координата' },
        { term: 'Відстань', text: '$\\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2 + (z_2 - z_1)^2}$', example: '$(0;\\ 0;\\ 0)$ і $(2;\\ 3;\\ 6)$: $7$' },
        { term: 'Середина', text: 'півсуми координат', example: '$(1;\\ 2;\\ 3)$ і $(3;\\ 4;\\ 5)$: $(2;\\ 3;\\ 4)$' },
        { term: 'Довжина вектора', text: '$\\sqrt{a_x^2 + a_y^2 + a_z^2}$', example: '$(1;\\ 2;\\ 2)$: $3$' },
        { term: 'Скалярний добуток', text: '$a_x b_x + a_y b_y + a_z b_z$', example: '$(1;\\ 2;\\ 3) \\cdot (1;\\ 0;\\ 1) = 4$' },
      ],
    },
    {
      title: 'Симетрія точки $(1;\\ 2;\\ 3)$',
      items: [
        { term: 'Відносно початку', text: 'змінюються всі знаки', example: '$(-1;\\ -2;\\ -3)$' },
        { term: 'Відносно площини $Oxy$', text: 'змінюється одна координата — та, якої немає в назві ($z$)', example: '$(1;\\ 2;\\ -3)$' },
        { term: 'Відносно осі $Ox$', text: 'змінюються дві інші ($y$ і $z$)', example: '$(1;\\ -2;\\ -3)$' },
      ],
    },
  ],
};
