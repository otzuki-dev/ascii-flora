import { Locale } from '../utils/portfolioLogic';

export interface NoteEntry {
  id: string;
  index: string;
  tag: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  paragraphs: string[];
  takeaway: string;
}

export interface NotesSectionCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  readLabel: string;
  collapseLabel: string;
  expandHint: string;
  articles: NoteEntry[];
}

export const NOTES_COPY: Record<Locale, NotesSectionCopy> = {
  en: {
    eyebrow: '04 · Notes & Devlog',
    title: 'How This Place Is Made',
    subtitle:
      'Short field notes from building the portfolio itself — the ASCII meadow, the lightweight dithering pipeline, and the choices that keep the interface calm.',
    readLabel: 'Read full note',
    collapseLabel: 'Collapse note',
    expandHint: 'Click any note to expand the full entry',
    articles: [
      {
        id: 'living-ascii-field',
        index: '01',
        tag: 'Canvas · Type',
        title: 'Drawing a meadow with glyphs instead of video',
        excerpt:
          'The backdrop is one canvas, a coarse character grid, and a cached bitmap of wildflower glyphs.',
        date: 'Feb 2026',
        readTime: '4 min read',
        paragraphs: [
          'Each source photo is sampled at a low resolution. Pixels are grouped into four semantic tones — stems, iris, rose and champagne highlights — so the drawing loop knows which glyph family belongs where. The hero uses a deliberately coarse 4×5 lattice; every other scene steps up to 5×7 or 6×7 for a finer texture.',
          'Glyphs are rendered once into an offscreen atlas for each tone and brightness tier, then copied to the visible canvas with smoothing disabled. That keeps edges crisp without re-rasterising text for every character on every frame, and it keeps the whole scene on a single 2D canvas rather than a video element.',
        ],
        takeaway:
          'A smaller grid and a reusable glyph atlas do more for the look than adding more characters or higher resolution.',
      },
      {
        id: 'dithering-light',
        index: '02',
        tag: 'Dithering · Perf',
        title: 'Dithering that stays light on a busy machine',
        excerpt:
          'Ordered blue-noise thresholds, small cached decisions, and a redraw budget instead of a 60fps tax.',
        date: 'Feb 2026',
        readTime: '3 min read',
        paragraphs: [
          'The blue-noise tile is generated once from a compact hash function and reused as a repeating threshold field. The lab supports four more algorithms — Atkinson, Floyd–Steinberg, Bayer 8×8 and direct ASCII — but every one shares the same bounded pipeline, so changing modes never rebuilds the page.',
          'The ambient stage only redraws when a scene changes, the theme flips, or the pointer disturbs the meadow, and it caps idle painting at a little under ten frames per second. Wind, pointer movement and floating petals are all derived from a handful of preallocated arrays, which keeps the garbage collector out of the animation loop.',
        ],
        takeaway:
          'A slow-looking effect does not need to redraw quickly; it needs to redraw only what changed.',
      },
      {
        id: 'motion-with-an-exit',
        index: '03',
        tag: 'Interaction · A11y',
        title: 'Motion should have an exit door',
        excerpt:
          'Ink transitions, a keyboard-first command palette, and explicit reduced-motion fallbacks.',
        date: 'Feb 2026',
        readTime: '3 min read',
        paragraphs: [
          'Scene changes and theme flips are masked by a short ink-and-hatch wash rather than an abrupt repaint. When the system asks for reduced motion, that wash is removed completely and the state changes land immediately; nothing important depends on the animation finishing.',
          'The same discipline shapes navigation. A command palette exposes sections, case studies, theme and language from ⌘K or Ctrl+K, every control has a visible keyboard focus, and the UI copy ships in English, Ukrainian and Russian without changing the layout.',
        ],
        takeaway: 'If an effect is only decoration, it should be easy to switch off without losing the plot.',
      },
    ],
  },
  uk: {
    eyebrow: '04 · Нотатки та девлог',
    title: 'Як зроблено цей простір',
    subtitle:
      'Короткі польові нотатки про створення самого портфоліо — ASCII-луг, легкий конвеєр дизерингу й рішення, що зберігають інтерфейс спокійним.',
    readLabel: 'Читати повністю',
    collapseLabel: 'Згорнути нотатку',
    expandHint: 'Натисніть на нотатку, щоб розгорнути повний текст',
    articles: [
      {
        id: 'living-ascii-field',
        index: '01',
        tag: 'Canvas · Шрифт',
        title: 'Малюємо луг гліфами замість відео',
        excerpt:
          'Фон — це один canvas, груба сітка символів і закешований растровий атлас квіткових гліфів.',
        date: 'Лют 2026',
        readTime: '4 хв читання',
        paragraphs: [
          'Кожне вихідне фото семплується в низькій роздільності. Пікселі групуються в чотири семантичні тони — стебла, ірис, троянда й шампанські відблиски — тож цикл малювання знає, яке сімейство гліфів куди ставити. Для героя використовується навмисно груба решітка 4×5; інші сцени переходять на 5×7 або 6×7 заради дрібнішої текстури.',
          'Гліфи один раз малюються в позаекранний атлас для кожного тону й рівня яскравості, а потім копіюються на видимий canvas без згладжування. Це зберігає чіткі краї без повторної растеризації тексту для кожного символу на кожному кадрі та залишає всю сцену на одному 2D-canvas замість відеоелемента.',
        ],
        takeaway:
          'Менша сітка й повторно використаний атлас гліфів дають більше для вигляду, ніж додаткові символи чи вища роздільність.',
      },
      {
        id: 'dithering-light',
        index: '02',
        tag: 'Дизеринг · Швидкість',
        title: 'Дизеринг, що не перевантажує машину',
        excerpt:
          'Упорядковані blue-noise пороги, невеликі кешовані рішення й бюджет перемальовування замість податку в 60 fps.',
        date: 'Лют 2026',
        readTime: '3 хв читання',
        paragraphs: [
          'Тайл blue-noise генерується один раз із компактної хеш-функції та повторно використовується як поле порогів. Лабораторія підтримує ще чотири алгоритми — Atkinson, Floyd–Steinberg, Bayer 8×8 і прямий ASCII — але всі вони проходять той самий обмежений конвеєр, тож зміна режиму ніколи не перебудовує сторінку.',
          'Фонова сцена перемальовується лише тоді, коли змінюється сцена, тема або вказівник торкається лугу, і обмежує малювання у спокої трохи менш ніж десятьма кадрами за секунду. Вітер, рух вказівника й пелюстки походять із кількох попередньо виділених масивів, тож збирач сміття не потрапляє в цикл анімації.',
        ],
        takeaway:
          'Повільний на вигляд ефект не має перемальовуватися швидко; йому достатньо перемальовувати лише змінене.',
      },
      {
        id: 'motion-with-an-exit',
        index: '03',
        tag: 'Взаємодія · Доступність',
        title: 'У анімації має бути вихід',
        excerpt:
          'Чорнильні переходи, командова палітра з клавіатури й явні відмови для зменшеного руху.',
        date: 'Лют 2026',
        readTime: '3 хв читання',
        paragraphs: [
          'Зміни сцени й теми прикриває коротка чорнильно-штрихова заливка замість різкого перемальовування. Коли система просить зменшити рух, ця заливка зникає повністю, а стан змінюється миттєво; ніщо важливе не залежить від завершення анімації.',
          'Та сама дисципліна формує навігацію. Командова палітра відкриває секції, кейси, тему й мову через ⌘K або Ctrl+K, кожен елемент керування має видимий фокус клавіатури, а тексти інтерфейсу доступні англійською, українською та російською без зміни макета.',
        ],
        takeaway:
          'Якщо ефект лише декоративний, його має бути легко вимкнути без втрати суті.',
      },
    ],
  },
  ru: {
    eyebrow: '04 · Заметки и девлог',
    title: 'Как устроено это место',
    subtitle:
      'Короткие полевые заметки о создании самого портфолио — ASCII-луг, лёгкий конвейер дизеринга и решения, сохраняющие интерфейс спокойным.',
    readLabel: 'Читать полностью',
    collapseLabel: 'Свернуть заметку',
    expandHint: 'Нажмите на заметку, чтобы развернуть полный текст',
    articles: [
      {
        id: 'living-ascii-field',
        index: '01',
        tag: 'Canvas · Шрифт',
        title: 'Рисуем луг глифами вместо видео',
        excerpt:
          'Фон — это один canvas, грубая сетка символов и закешированный растровый атлас цветочных глифов.',
        date: 'Фев 2026',
        readTime: '4 мин чтения',
        paragraphs: [
          'Каждое исходное фото сэмплируется в низком разрешении. Пиксели группируются в четыре смысловых тона — стебли, ирис, роза и шампанские блики, — поэтому цикл отрисовки знает, какое семейство глифов куда ставить. Для героя используется намеренно грубая решётка 4×5; остальные сцены переходят на 5×7 или 6×7 ради более тонкой текстуры.',
          'Глифы один раз рисуются в закадровый атлас для каждого тона и уровня яркости, а затем копируются на видимый canvas без сглаживания. Это сохраняет чёткие края без повторной растеризации текста для каждого символа на каждом кадре и оставляет всю сцену на одном 2D-canvas вместо видеоэлемента.',
        ],
        takeaway:
          'Меньшая сетка и переиспользуемый атлас глифов дают для вида больше, чем дополнительные символы или более высокое разрешение.',
      },
      {
        id: 'dithering-light',
        index: '02',
        tag: 'Дизеринг · Скорость',
        title: 'Дизеринг, который не нагружает машину',
        excerpt:
          'Упорядоченные blue-noise пороги, небольшие кешированные решения и бюджет перерисовки вместо налога в 60 fps.',
        date: 'Фев 2026',
        readTime: '3 мин чтения',
        paragraphs: [
          'Тайл blue-noise генерируется один раз из компактной хеш-функции и переиспользуется как поле порогов. Лаборатория поддерживает ещё четыре алгоритма — Atkinson, Floyd–Steinberg, Bayer 8×8 и прямой ASCII, — но все они проходят один и тот же ограниченный конвейер, поэтому смена режима никогда не перестраивает страницу.',
          'Фоновая сцена перерисовывается только при смене сцены, темы или касании указателем луга и ограничивает отрисовку в покое чуть меньше чем десятью кадрами в секунду. Ветер, движение указателя и лепестки происходят из нескольких заранее выделенных массивов, так что сборщик мусора не попадает в цикл анимации.',
        ],
        takeaway:
          'Медленно выглядящему эффекту не нужно перерисовываться часто; ему достаточно перерисовывать только изменившееся.',
      },
      {
        id: 'motion-with-an-exit',
        index: '03',
        tag: 'Взаимодействие · Доступность',
        title: 'У анимации должна быть дверь наружу',
        excerpt:
          'Чернильные переходы, командная палитра с клавиатуры и явные отказы для уменьшенного движения.',
        date: 'Фев 2026',
        readTime: '3 мин чтения',
        paragraphs: [
          'Смену сцены и темы маскирует короткая чернильно-штриховая заливка вместо резкой перерисовки. Когда система просит уменьшить движение, эта заливка исчезает полностью, а состояние меняется мгновенно; ничто важное не зависит от завершения анимации.',
          'Та же дисциплина формирует навигацию. Командная палитра открывает секции, кейсы, тему и язык через ⌘K или Ctrl+K, у каждого элемента управления есть видимый фокус клавиатуры, а тексты интерфейса доступны на английском, украинском и русском без изменения макета.',
        ],
        takeaway:
          'Если эффект только декоративный, его должно быть легко отключить без потери смысла.',
      },
    ],
  },
};
