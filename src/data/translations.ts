import { DitherAlgorithm } from '../utils/imageDitherEngine';
import { Locale, PortfolioProject, ProjectCategory } from '../utils/portfolioLogic';

export interface HeroWordToken {
  text: string;
  accent?: 'mint' | 'iris';
}

export interface TranslationContent {
  htmlTitle: string;
  nav: {
    home: string;
    slides: string;
    lab: string;
    works: string;
    notes: string;
    approach: string;
    contact: string;
    sayHello: string;
    navAria: string;
    spineAria: string;
    jumpToPrefix: string;
  };
  hero: {
    conceptStudy: string;
    studioBrand: string;
    portfolioPiece: string;
    switchToLight: string;
    switchToDark: string;
    lightLabel: string;
    darkLabel: string;
    localeAria: string;
    words: HeroWordToken[];
    bio: string;
    exploreCases: string;
    caseStudyBtn: string;
    scrollLabel: string;
    scrollAria: string;
    plateCaption: string;
    plateHint: string;
    plateAlt: string;
  };
  metrics: { value: string; label: string }[];
  marqueePhrases: string[];
  disciplineTiles: { title: string; note: string }[];
  slidesSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    prevAria: string;
    nextAria: string;
    openCase: string;
    viewSlide: string;
    activePrefix: string;
  };
  labSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    contrastLabel: string;
    hoverHint: string;
    defaultAlt: string;
    customAlt: string;
    algoAria: string;
    algorithms: { id: DitherAlgorithm; label: string; note: string }[];
    pipeline: { index: string; title: string; detail: string }[];
    controls: {
      uploadBtn: string;
      replaceBtn: string;
      resetBtn: string;
      filterOffBtn: string;
      compareBtn: string;
      originalBadge: string;
      compareAria: string;
      filterOffNote: string;
      downloadPng: string;
      copyAscii: string;
      saveAsciiTxt: string;
      dropHint: string;
      uploadedLabel: string;
      statusPng: string;
      statusAsciiCopied: string;
      statusAsciiSaved: string;
      invalidTypeError: string;
      fileTooLargeError: string;
      loadError: string;
    };
  };
  worksSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    filterAria: string;
    filters: { id: ProjectCategory; label: string }[];
    openBtn: string;
    caseStudyLink: string;
    openCaseAriaPrefix: string;
  };
  approachSection: {
    eyebrow: string;
    title: string;
    bio: string;
    portraitAlt: string;
    authorName: string;
    roleLabel: string;
    studioLabel: string;
    questions: { question: string; answer: string }[];
    pillars: { index: string; title: string; description: string }[];
    testimonials: { quote: string; author: string; role: string; metric: string }[];
    prevQuoteAria: string;
    nextQuoteAria: string;
  };
  contactSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    directEmail: string;
    copyAddress: string;
    copied: string;
    studioTag: string;
    form: {
      successTag: string;
      successTitle: (name: string) => string;
      successBody: (scopeLabel: string, email: string) => string;
      sendAnother: string;
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      scopeLabel: string;
      scopes: { value: string; label: string }[];
      notesLabel: string;
      notesPlaceholder: string;
      submitBtn: string;
      errors: {
        name: string;
        email: string;
        scope: string;
        message: string;
      };
    };
  };
  footer: {
    authorName: string;
    studioBrand: string;
    showcase: string;
    visualLab: string;
    work: string;
    about: string;
  };
  modal: {
    caseLabel: string;
    closeAria: string;
    tabAria: string;
    tabComparison: string;
    tabStory: string;
    splitLabel: (percent: number) => string;
    originalPhoto: string;
    ditherLayer: string;
    ditherAltSuffix: string;
    theBrief: string;
    approachBuild: string;
    toolsStack: string;
    prevCase: string;
    nextCase: string;
  };
  projects: PortfolioProject[];
}

export const LOCALE_OPTIONS: { code: Locale; label: string; nativeName: string }[] = [
  { code: 'en', label: 'EN', nativeName: 'English' },
  { code: 'uk', label: 'UA', nativeName: 'Українська' },
  { code: 'ru', label: 'RU', nativeName: 'Русский' },
];

export const TRANSLATIONS: Record<Locale, TranslationContent> = {
  en: {
    htmlTitle: 'Arshak Akopian — Digital Designer & Frontend Developer · OTZUKI',
    nav: {
      home: 'Home',
      slides: 'Showcase',
      lab: 'Visual Lab',
      works: 'Work',
      notes: 'Notes',
      approach: 'About',
      contact: 'Contact',
      sayHello: 'Say Hello',
      navAria: 'Primary navigation',
      spineAria: 'Section scroll indicator',
      jumpToPrefix: 'Jump to',
    },
    hero: {
      conceptStudy: 'Concept Study',
      studioBrand: 'Design & Development — OTZUKI',
      portfolioPiece: 'Portfolio Piece',
      switchToLight: 'Switch to light limestone theme',
      switchToDark: 'Switch to dark verdigris theme',
      lightLabel: 'Limestone Light',
      darkLabel: 'Verdigris Dark',
      localeAria: 'Choose website language',
      words: [
        { text: 'Portfolio' },
        { text: 'concept' },
        { text: 'in' },
        { text: 'code,' },
        { text: 'flora', accent: 'mint' },
        { text: '&' },
        { text: 'ASCII.', accent: 'iris' },
      ],
      bio: 'Hi, I’m Arshak Akopian — designer and developer behind OTZUKI. I built this site as an interactive portfolio concept to explore ASCII meadows, monochrome dithering, and tactile UI. Every client project starts fresh from its own brief, not a single fixed formula.',
      exploreCases: 'Explore Cases',
      caseStudyBtn: 'Case Study · 01',
      scrollLabel: 'Scroll',
      scrollAria: 'Scroll down to featured showcase',
      plateCaption: 'Study 00 · Marble & Wildflowers',
      plateHint: 'Move cursor to reveal',
      plateAlt: 'Classical marble portrait study adorned with botanical stems and wildflowers',
    },
    metrics: [
      { value: 'Concept 01', label: 'Portfolio Piece · OTZUKI' },
      { value: 'ASCII Engine', label: 'Interactive Wildflower Field' },
      { value: '5 Filters', label: 'Live Halftone & Raster Lab' },
      { value: 'Dual Mood', label: 'Dark Verdigris & Limestone' },
    ],
    marqueePhrases: [
      'portfolio concept work · otzuki',
      'arshak akopian · design & development',
      'ascii meadow & monochrome dithering study',
      'each project built from its own brief',
      'hand-coded in react, canvas & type',
    ],
    disciplineTiles: [
      { title: 'ASCII Meadow', note: 'Wildflowers drawn in live monospace glyphs' },
      { title: 'Hover Reveal', note: 'Monochrome grain that opens full color' },
      { title: 'Two Atmospheres', note: 'Deep dark green paired with sunlit limestone' },
      { title: 'Botanical Detail', note: 'Subtle Greek & floral edges around frames' },
      { title: 'Light Footprint', note: 'Pure Canvas graphics instead of heavy video' },
      { title: 'No One Formula', note: 'Every real client site gets its own direction' },
    ],
    slidesSection: {
      eyebrow: '01 · Concept Showcase',
      title: 'Selected Portfolio Studies',
      subtitle:
        'Real client websites alongside personal experiments. Each one takes a different shape depending on the brief—hover any monochrome frame to peek at the full-color image.',
      prevAria: 'Previous slide',
      nextAria: 'Next slide',
      openCase: 'Open Case',
      viewSlide: 'View Slide',
      activePrefix: 'Case',
    },
    labSection: {
      eyebrow: '02 · Visual Sandbox',
      title: 'Inside This Visual Experiment',
      subtitle:
        'Photos convert live into ASCII glyphs and vintage halftone dots. Switch algorithms, upload your own photo, and export crisp PNG plates or plain ASCII art.',
      contrastLabel: 'Contrast',
      hoverHint: 'Hover or drop a photo here',
      defaultAlt:
        'Architectural colonnade atrium with wildflowers rendered in interactive blue-noise and ASCII modes',
      customAlt: 'Uploaded photo processed through the live dithering and ASCII canvas engine',
      algoAria: 'Select dithering algorithm',
      algorithms: [
        {
          id: 'atkinson',
          label: 'Atkinson 1984',
          note: 'Crisp threshold diffusion preserving bright highlights and clean negative space.',
        },
        {
          id: 'blue-noise',
          label: 'Blue Noise',
          note: 'Organic film-grain screen free of repeating patterns or moiré artifacts.',
        },
        {
          id: 'floyd-steinberg',
          label: 'Floyd-Steinberg',
          note: 'High-detail tonal diffusion suited for architectural depth and stone texture.',
        },
        {
          id: 'bayer8',
          label: 'Bayer 8×8',
          note: 'Structured ordered halftone matrix inspired by classic print grids.',
        },
        {
          id: 'ascii',
          label: 'Photo-to-ASCII',
          note: 'Maps luminance and directional edges directly into live monospace glyphs.',
        },
      ],
      pipeline: [
        {
          index: '01',
          title: 'Background Meadow',
          detail:
            'The hero backdrop turns a field of wildflowers into shifting characters that respond softly to your cursor.',
        },
        {
          index: '02',
          title: 'Upload & Export',
          detail:
            'Drop in your own portrait or architecture shot to test every halftone filter and export PNG or ASCII text.',
        },
        {
          index: '03',
          title: 'Hover Aperture',
          detail:
            'Every monochrome plate uncovers the original full-color photograph right beneath your pointer.',
        },
        {
          index: '04',
          title: 'Light Canvas',
          detail:
            'Everything renders live in Canvas 2D without heavy video loops, so scrolling stays quick anywhere.',
        },
      ],
      controls: {
        uploadBtn: 'Upload Photo',
        replaceBtn: 'Change Photo',
        resetBtn: 'Reset Plate',
        filterOffBtn: 'Filter Off',
        compareBtn: 'Compare Original',
        originalBadge: 'Original',
        compareAria: 'Compare original photo and filtered canvas',
        filterOffNote: 'Filter turned off — showing the raw unprocessed photograph.',
        downloadPng: 'Download PNG',
        copyAscii: 'Copy ASCII',
        saveAsciiTxt: 'Save .TXT',
        dropHint: 'Drop image to test filter',
        uploadedLabel: 'Custom',
        statusPng: 'PNG saved',
        statusAsciiCopied: 'ASCII copied',
        statusAsciiSaved: '.TXT saved',
        invalidTypeError: 'Please pick an image file (PNG, JPG, WebP, or GIF).',
        fileTooLargeError: 'Please choose an image under 15 MB.',
        loadError: 'Could not read that image. Try another photo.',
      },
    },
    worksSection: {
      eyebrow: '03 · Work Archive',
      title: 'Different Needs, Different Forms',
      subtitle:
        'From quiet financial tools with zero visual noise to playful browser exhibitions—every project is shaped around what actually fits it best.',
      filterAria: 'Filter project archive',
      filters: [
        { id: 'all', label: 'All Work' },
        { id: 'products', label: 'Websites' },
        { id: 'systems', label: 'Systems' },
        { id: 'experiments', label: 'Concepts' },
      ],
      openBtn: 'Open',
      caseStudyLink: 'Case Study',
      openCaseAriaPrefix: 'Open case study for',
    },
    approachSection: {
      eyebrow: '04 · About Me',
      title: 'Behind This Concept',
      bio: 'I’m Arshak Akopian (Design & Development — OTZUKI). I put this site together as an open sandbox mixing botanical imagery with web code. On real projects, I don’t stick to one house style—I adapt layout and tone to fit the brief.',
      portraitAlt: 'Portrait of Arshak Akopian in his workspace',
      authorName: 'Arshak Akopian',
      roleLabel: 'Designer & Frontend Developer',
      studioLabel: 'Design & Development — OTZUKI',
      questions: [
        {
          question: 'Why did you design this portfolio site like this?',
          answer:
            'I wanted a personal concept work where botanical photography, ASCII textures, and crisp digital type could sit side by side—something memorable rather than another standard grid of mockups.',
        },
        {
          question: 'Do all your real projects use ASCII graphics and flowers?',
          answer:
            'Not at all. This website is an experimental concept piece showing one playful direction. A B2B dashboard, brand store, or editorial site gets its own tone, structure, and logic from scratch.',
        },
        {
          question: 'Did you design and build this entire concept yourself?',
          answer:
            'Yes. From typography and custom SVG botanical frames to the offscreen dithering engine and dark/light modes, everything here was designed and coded directly in the browser.',
        },
        {
          question: 'Does the background animation slow down laptops or phones?',
          answer:
            'It’s built to stay light. Characters are pre-rendered into an offscreen sprite sheet once, while scroll and hover motion rely on smooth GPU transforms.',
        },
        {
          question: 'Can we collaborate on an upcoming website or product?',
          answer:
            'Definitely. Whether you’re looking for a clean commercial website, an interactive launch page, or UI support on a product, send a short note below.',
        },
      ],
      pillars: [
        {
          index: '01',
          title: 'No Single Formula',
          description:
            'Every project starts fresh around its own audience and content—never squeezed into one fixed studio style.',
        },
        {
          index: '02',
          title: 'Design Meets Code',
          description:
            'Designing and coding side by side keeps spacing, contrast, and motion feeling right on real screens.',
        },
        {
          index: '03',
          title: 'Room to Experiment',
          description:
            'Personal concept sites like OTZUKI are where I test bold ideas with ASCII, motion, and typography.',
        },
      ],
      testimonials: [
        {
          quote:
            'Arshak didn’t try to force a trendy template onto us—he watched how people actually browse architectural work and built something calm, fast, and genuinely ours.',
          author: 'Daniel Lindholm',
          role: 'Product Lead, Krono Labs',
          metric: 'Studio Flagship',
        },
        {
          quote:
            'Collaborating on the Raum concept was super easy. He wrote the custom ASCII visual engine from scratch and kept the site responsive everywhere.',
          author: 'Sora Takahashi',
          role: 'Curator, Raum Digital',
          metric: 'Exhibition Concept',
        },
      ],
      prevQuoteAria: 'Previous testimonial',
      nextQuoteAria: 'Next testimonial',
    },
    contactSection: {
      eyebrow: '05 · Say Hello',
      title: 'Have an Idea in Mind?',
      subtitle:
        'Whether you want to chat about this portfolio concept, collaborate on a custom website, or just say hi—send a note below or reach out directly.',
      directEmail: 'Direct Email',
      copyAddress: 'Copy Address',
      copied: 'Copied',
      studioTag: 'Design & Development — OTZUKI',
      form: {
        successTag: 'Message Sent',
        successTitle: (name) => `Thank you, ${name}.`,
        successBody: (scopeLabel, email) =>
          `Your note about ${scopeLabel} is received. Expect a reply at ${email} within one business day.`,
        sendAnother: 'Send Another Note',
        nameLabel: 'Your Name',
        namePlaceholder: 'Jonas Weber',
        emailLabel: 'Email Address',
        emailPlaceholder: 'jonas@company.com',
        scopeLabel: 'Project Type',
        scopes: [
          { value: 'brand-web', label: 'Custom Brand Website' },
          { value: 'portfolio-concept', label: 'Interactive Portfolio / Concept' },
          { value: 'design-system', label: 'Design System & UI' },
          { value: 'creative-dev', label: 'Creative Direction & Dev' },
        ],
        notesLabel: 'Project Notes',
        notesPlaceholder:
          'Share a quick note about your idea, visual goals, or target timeline...',
        submitBtn: 'Send Note',
        errors: {
          name: 'Please enter your name (at least 2 characters).',
          email: 'Please enter a valid email address.',
          scope: 'Please select an engagement scope.',
          message: 'Please share a bit more context (at least 12 characters).',
        },
      },
    },
    footer: {
      authorName: 'Arshak Akopian',
      studioBrand: 'Design & Development — OTZUKI',
      showcase: 'Showcase',
      visualLab: 'Visual Lab',
      work: 'Work',
      about: 'About',
    },
    modal: {
      caseLabel: 'Case Study',
      closeAria: 'Close project portal',
      tabAria: 'Case study inspection mode',
      tabComparison: 'Visual Comparison',
      tabStory: 'Story & Tech',
      splitLabel: (percent) => `Reveal Split · Artwork vs. Dither Plate (${percent}%)`,
      originalPhoto: 'Original Photo',
      ditherLayer: 'Dither Layer',
      ditherAltSuffix: 'serpentine Atkinson dither matrix',
      theBrief: 'The Brief',
      approachBuild: 'Approach & Build',
      toolsStack: 'Tools & Stack',
      prevCase: 'Previous Case',
      nextCase: 'Next Case',
    },
    projects: [
      {
        id: 'krono-spatial-os',
        index: '01',
        title: 'Krono Studio',
        subtitle: 'Clean architectural website built around interactive 3D project previews',
        category: 'products',
        categoryLabel: 'Website',
        year: '2026',
        client: 'Krono Labs',
        role: 'Design & Frontend',
        summary:
          'An uncluttered website for an architectural studio, replacing scattered PDF decks with a single interactive space where visitors browse spatial models smoothly.',
        challenge:
          'Their engineering studies were trapped inside heavy presentation files that took minutes to download and looked cramped on smaller screens.',
        solution:
          'Kept the interface calm and airy with keyboard navigation, plain typography, and fast-loading 3D views—zero unnecessary decorative effects.',
        image: '/src/assets/images/portal_architectural_os_1796998664742.jpg',
        imageAlt: 'Krono Studio workstation displaying a geometric architectural model',
        layoutSpan: 'wide',
        asciiSeed: 17,
        architectureStack: ['React 19', 'TypeScript', 'WebGL', 'Motion', 'CSS Tokens'],
        metrics: [
          { label: 'Load Time', value: '0.6 s' },
          { label: 'Client Inquiries', value: '+44%' },
          { label: 'Screens Built', value: '18' },
        ],
        liveDomain: 'krono-studio.design',
      },
      {
        id: 'raum-kinetic-type',
        index: '02',
        title: 'Raum Digital',
        subtitle: 'Interactive online exhibition turning gallery spaces into ASCII plates',
        category: 'experiments',
        categoryLabel: 'Concept',
        year: '2026',
        client: 'Kunsthalle Wing',
        role: 'Creative Development',
        summary:
          'A conceptual browser exhibition translating architectural photography into reactive ASCII character matrices and cursor-driven halftone layers.',
        challenge:
          'Give remote visitors a reason to explore and play with exhibition photography instead of passively scrolling through a flat gallery.',
        solution:
          'Built custom Canvas rendering filters paired with gentle scroll pacing that reveals original full-color museum shots whenever you hover.',
        image: '/src/assets/images/portal_kinetic_type_1796998664943.jpg',
        imageAlt: 'Typographic light projection inside a concrete gallery room',
        layoutSpan: 'standard',
        asciiSeed: 31,
        architectureStack: ['ASCII Canvas', 'Canvas 2D', 'Motion', 'Custom Grid'],
        metrics: [
          { label: 'Avg. Visit', value: '6m 40s' },
          { label: 'Frame Rate', value: '60 FPS' },
          { label: 'Curated Plates', value: '240' },
        ],
        liveDomain: 'raum-digital.art',
      },
      {
        id: 'aurora-modular-dsp',
        index: '03',
        title: 'Aurora Audio',
        subtitle: 'Interactive launch site letting musicians audition modular sound patches',
        category: 'products',
        categoryLabel: 'Website',
        year: '2025',
        client: 'Aurora Acoustics',
        role: 'Web Design & UI',
        summary:
          'A hands-on launch site for a boutique audio synth maker, letting buyers test real synthesizer tones and tweak hardware knobs right inside the page.',
        challenge:
          'Musicians couldn’t tell how tactile and responsive the hardware felt from standard studio photographs and bullet lists alone.',
        solution:
          'Added a playable WebAudio signal strip beside clean product photography, keeping navigation straightforward from sound check to checkout.',
        image: '/src/assets/images/portal_synth_audio_1796998664995.jpg',
        imageAlt: 'Brushed aluminum modular hardware synthesizer on a studio desk',
        layoutSpan: 'standard',
        asciiSeed: 43,
        architectureStack: ['WebAudio API', 'TypeScript', 'Canvas 2D', 'Tailwind CSS'],
        metrics: [
          { label: 'Audio Response', value: '3.1 ms' },
          { label: 'Pre-orders', value: '4,800+' },
          { label: 'Buyer Rating', value: '4.9 / 5' },
        ],
        liveDomain: 'aurora-dsp.audio',
      },
      {
        id: 'monolith-design-system',
        index: '04',
        title: 'Monolith UI',
        subtitle: 'Shared web components & light/dark tokens for twelve product teams',
        category: 'systems',
        categoryLabel: 'Design System',
        year: '2025',
        client: 'Nordic Digital Group',
        role: 'Design Systems',
        summary:
          'A practical UI library and color token system uniting twelve independent web apps without making every product look rigid or cookie-cutter.',
        challenge:
          'Teams spent weeks rebuilding the same buttons, forms, and dark-mode fixes differently on every release.',
        solution:
          'Created clean core primitives with flexible typography slots so teams launch faster while keeping each brand’s own personality intact.',
        image: '/src/assets/images/portal_spatial_archive_1796998665594.jpg',
        imageAlt: 'Concrete architectural atrium with sharp natural light beams',
        layoutSpan: 'wide',
        asciiSeed: 59,
        architectureStack: ['React', 'Design Tokens', 'Playwright', 'Type Scale'],
        metrics: [
          { label: 'Teams Using It', value: '12' },
          { label: 'Build Speed', value: '2.4x' },
          { label: 'A11y Checks', value: '98%' },
        ],
        liveDomain: 'monolith.systems',
      },
      {
        id: 'meridian-terminal',
        index: '05',
        title: 'Meridian Desk',
        subtitle: 'Quiet, zero-distraction finance app built for long desktop reading',
        category: 'systems',
        categoryLabel: 'Web App',
        year: '2024',
        client: 'Meridian Capital',
        role: 'Product Designer',
        summary:
          'A stripped-back research interface built intentionally without flashy animation or visual clutter, prioritizing readability for analysts working all day.',
        challenge:
          'Existing tools overloaded users with bright alert badges, cramped columns, and heavy visual noise that caused eye strain.',
        solution:
          'Went completely minimal: crisp tabular numbers, generous margins, and clear keyboard shortcuts tailored to how analysts actually work.',
        image: '/src/assets/images/portal_fintech_terminal_1796998666512.jpg',
        imageAlt: 'Desktop monitor displaying quiet monochrome analytical charts',
        layoutSpan: 'standard',
        asciiSeed: 71,
        architectureStack: ['TypeScript', 'SVG Charts', 'Keyboard Nav', 'Minimal UI'],
        metrics: [
          { label: 'Input Errors', value: '-61%' },
          { label: 'Daily Readers', value: '19,200' },
          { label: 'Render Speed', value: '60 FPS' },
        ],
        liveDomain: 'meridian-desk.io',
      },
    ],
  },

  uk: {
    htmlTitle: 'Аршак Акопян — Вебдизайн і фронтенд · OTZUKI',
    nav: {
      home: 'Початок',
      slides: 'Вітрина',
      lab: 'Лабораторія',
      works: 'Проєкти',
      notes: 'Нотатки',
      approach: 'Підхід',
      contact: 'Контакт',
      sayHello: 'Написати',
      navAria: 'Основна навігація',
      spineAria: 'Індикатор розділів сторінки',
      jumpToPrefix: 'Перейти до',
    },
    hero: {
      conceptStudy: 'Концепт-робота',
      studioBrand: 'Дизайн і розробка — OTZUKI',
      portfolioPiece: 'Портфоліо',
      switchToLight: 'Увімкнути світлу вапнякову тему',
      switchToDark: 'Увімкнути темну тему вердигрис',
      lightLabel: 'Світла тема',
      darkLabel: 'Темна тема',
      localeAria: 'Обрати мову сайту',
      words: [
        { text: 'Концепт-портфоліо' },
        { text: 'у' },
        { text: 'коді,' },
        { text: 'флорі', accent: 'mint' },
        { text: 'та' },
        { text: 'ASCII.', accent: 'iris' },
      ],
      bio: 'Привіт, я Аршак Акопян — дизайнер і фронтенд-розробник за OTZUKI. Цей сайт створено як живий портфоліо-концепт про ASCII-поля, монохромний дизеринг і тактильний інтерфейс. Проте кожен реальний проєкт починається з власного завдання, а не з єдиного шаблону.',
      exploreCases: 'Дивитись кейси',
      caseStudyBtn: 'Кейс · 01',
      scrollLabel: 'Гортати',
      scrollAria: 'Перейти до вітрини проєктів',
      plateCaption: 'Етюд 00 · Мармур і польові квіти',
      plateHint: 'Наведіть курсор',
      plateAlt: 'Класичний мармуровий портрет, прикрашений стеблами та польовими квітами',
    },
    metrics: [
      { value: 'Концепт 01', label: 'Портфоліо-робота · OTZUKI' },
      { value: 'ASCII-рушій', label: 'Живе поле польових квітів' },
      { value: '5 фільтрів', label: 'Растр і ASCII в реальному часі' },
      { value: 'Дві теми', label: 'Темний вердигрис і вапняк' },
    ],
    marqueePhrases: [
      'концепт-портфоліо · otzuki',
      'аршак акопян · дизайн і розробка',
      'етюд з ascii-флорою та монохромним растром',
      'кожен проєкт — під власну задачу',
      'зроблено в react, canvas та типографіці',
    ],
    disciplineTiles: [
      { title: 'ASCII-поле', note: 'Польові квіти з живих моноширинних символів' },
      { title: 'Живе відкриття', note: 'Монохромний растр розкриває колір під курсором' },
      { title: 'Дві атмосфери', note: 'Глибокий темний зелений і світлий вапняк' },
      { title: 'Ботанічні краї', note: 'Делікатні античні та квіткові деталі на рамках' },
      { title: 'Легкий рушій', note: 'Чистий Canvas 2D замість важких відеофайлів' },
      { title: 'Без одного шаблону', note: 'Під кожен клієнтський запит — свій візуал' },
    ],
    slidesSection: {
      eyebrow: '01 · Вітрина концепту',
      title: 'Обрані роботи та експерименти',
      subtitle:
        'Комерційні сайти поруч із візуальними пошуками. Кожен проєкт має свій характер — наведіть курсор на будь-яку монохромну картку, щоб відкрити кольорову світлину.',
      prevAria: 'Попередній слайд',
      nextAria: 'Наступний слайд',
      openCase: 'Відкрити кейс',
      viewSlide: 'Обрати слайд',
      activePrefix: 'Кейс',
    },
    labSection: {
      eyebrow: '02 · Візуальна пісочниця',
      title: 'Як працює візуальний експеримент',
      subtitle:
        'Світлини наживо перетворюються на ASCII-символи та растрові сітки. Перемикайте алгоритми, завантажуйте власне фото й зберігайте готовий PNG або ASCII-текст.',
      contrastLabel: 'Контраст',
      hoverHint: 'Наведіть або перетягніть фото',
      defaultAlt:
        'Архітектурний атріум із квітами в інтерактивних режимах blue-noise та ASCII',
      customAlt: 'Завантажене фото, оброблене в рушії дизерингу та ASCII',
      algoAria: 'Обрати алгоритм обробки',
      algorithms: [
        {
          id: 'atkinson',
          label: 'Atkinson 1984',
          note: 'Чітка дифузія помилки, що береже світлі акценти й чистий простір.',
        },
        {
          id: 'blue-noise',
          label: 'Blue Noise',
          note: 'Органічне зерно без повторюваних візерунків та муару.',
        },
        {
          id: 'floyd-steinberg',
          label: 'Floyd-Steinberg',
          note: 'Детальний перехід тонів для архітектури та кам’яних фактур.',
        },
        {
          id: 'bayer8',
          label: 'Bayer 8×8',
          note: 'Впорядкована матриця півтонів у дусі друкарської графіки.',
        },
        {
          id: 'ascii',
          label: 'Фото-в-ASCII',
          note: 'Перетворює яскравість і контури безпосередньо на живі символи.',
        },
      ],
      pipeline: [
        {
          index: '01',
          title: 'Живе тло',
          detail:
            'На першому екрані луг із польових квітів збирається із символів і м’яко реагує на рух курсора.',
        },
        {
          index: '02',
          title: 'Своє фото та експорт',
          detail:
            'Завантажте власний кадр, перевірте його у п’яти фільтрах і заберіть PNG або текстовий ASCII-файл.',
        },
        {
          index: '03',
          title: 'Лінза кольору',
          detail:
            'Під вказівником миші крізь графічний растр миттєво проступає вихідна кольорова фотографія.',
        },
        {
          index: '04',
          title: 'Швидкий Canvas',
          detail:
            'Уся графіка рендериться в Canvas 2D без важкого відео, тому сайт плавно працює на будь-якому екрані.',
        },
      ],
      controls: {
        uploadBtn: 'Завантажити фото',
        replaceBtn: 'Інше фото',
        resetBtn: 'Скинути',
        filterOffBtn: 'Без фільтра',
        compareBtn: 'Порівняти',
        originalBadge: 'Оригінал',
        compareAria: 'Порівняння оригіналу та фільтра',
        filterOffNote: 'Фільтр вимкнено — показано вихідну фотографію без обробки.',
        downloadPng: 'Завантажити PNG',
        copyAscii: 'Копіювати ASCII',
        saveAsciiTxt: 'Зберегти .TXT',
        dropHint: 'Відпустіть фото для обробки',
        uploadedLabel: 'Своє фото',
        statusPng: 'PNG збережено',
        statusAsciiCopied: 'ASCII скопійовано',
        statusAsciiSaved: '.TXT збережено',
        invalidTypeError: 'Оберіть файл зображення (PNG, JPG, WebP або GIF).',
        fileTooLargeError: 'Розмір зображення має бути до 15 МБ.',
        loadError: 'Не вдалося прочитати файл. Спробуйте інше фото.',
      },
    },
    worksSection: {
      eyebrow: '03 · Архів робіт',
      title: 'Різні задачі — різна форма',
      subtitle:
        'Від стриманих аналітичних інтерфейсів без зайвого шуму до інтерактивних виставок у браузері — кожен формат підібраний під реальну мету.',
      filterAria: 'Фільтрувати проєкти',
      filters: [
        { id: 'all', label: 'Усі роботи' },
        { id: 'products', label: 'Сайти' },
        { id: 'systems', label: 'Системи' },
        { id: 'experiments', label: 'Концепти' },
      ],
      openBtn: 'Відкрити',
      caseStudyLink: 'Кейс',
      openCaseAriaPrefix: 'Відкрити кейс для',
    },
    approachSection: {
      eyebrow: '04 · Про мене',
      title: 'Ідея цього концепту',
      bio: 'Я Аршак Акопян (Design & Development — OTZUKI). Зібрав цей сайт як відкритий майданчик на стику ботанічних образів і веброзробки. У клієнтських роботах не тримаюся за один стиль — логіку й подачу щоразу підбираю під продукт.',
      portraitAlt: 'Портрет Аршака Акопяна за робочим столом',
      authorName: 'Аршак Акопян',
      roleLabel: 'Вебдизайнер і фронтенд-розробник',
      studioLabel: 'Дизайн і розробка — OTZUKI',
      questions: [
        {
          question: 'Чому сайт-портфоліо зроблений саме в такій естетиці?',
          answer:
            'Хотілося створити концепт-роботу, де польові квіти, ASCII-текстури та точна цифрова типографіка працюють разом — щоб портфоліо запам’ятовувалося, а не виглядало як чергова сітка мокапів.',
        },
        {
          question: 'Усі реальні проєкти теж робляться з ASCII та квітами?',
          answer:
            'Звісно, ні. Цей сайт — авторський експеримент і демонстрація можливостей. Комерційний лендинг, магазин чи робочий продукт отримують власний тон, структуру та візуал.',
        },
        {
          question: 'Дизайн і код виконані самостійно?',
          answer:
            'Так. Від підбору шрифтів і векторних ботанічних рамок до рушія дизерингу на Canvas та перемикання тем — усе спроєктовано і написано вручну.',
        },
        {
          question: 'Чи не перевантажує фонова анімація ноутбук або телефон?',
          answer:
            'Ні. Символи запікаються один раз у буфері поза екраном, а взаємодія та прокрутка працюють через легкі GPU-трансформації.',
        },
        {
          question: 'Чи можна попрацювати разом над сайтом або продуктом?',
          answer:
            'Так, із радістю. Якщо вам потрібен виразний сайт, промо-сторінка чи інтерфейс продукту — напишіть коротко у формі нижче.',
        },
      ],
      pillars: [
        {
          index: '01',
          title: 'Жодних шаблонів',
          description:
            'Кожен проєкт будується навколо своєї аудиторії та змісту, без нав’язування єдиного візуального штампу.',
        },
        {
          index: '02',
          title: 'Дизайн + код',
          description:
            'Робота одразу в коді дозволяє точно вивірити ритм, контраст і поведінку анімацій на живих пристроях.',
        },
        {
          index: '03',
          title: 'Простір для пошуку',
          description:
            'Власні концепти на кшталт OTZUKI — місце для сміливих ідей із графікою, текстом і мікровзаємодіями.',
        },
      ],
      testimonials: [
        {
          quote:
            'Аршак не намагався натягнути на нас модний шаблон — він розібрався, як люди дивляться архітектурні проєкти, і зробив спокійний та швидкий сайт.',
          author: 'Даніель Ліндгольм',
          role: 'Product Lead, Krono Labs',
          metric: 'Флагман студії',
        },
        {
          quote:
            'Працювати над концептом Raum було легко. Він з нуля написав кастомний ASCII-рушій і зберіг чітку роботу сайту на всіх екранах.',
          author: 'Сора Такахасі',
          role: 'Куратор, Raum Digital',
          metric: 'Концепт виставки',
        },
      ],
      prevQuoteAria: 'Попередній відгук',
      nextQuoteAria: 'Наступний відгук',
    },
    contactSection: {
      eyebrow: '05 · Написати мені',
      title: 'Є ідея або проєкт?',
      subtitle:
        'Якщо хочете обговорити цей концепт, запустити новий сайт або просто привітатися — заповніть коротку форму чи напишіть напряму.',
      directEmail: 'Пряма пошта',
      copyAddress: 'Скопіювати пошту',
      copied: 'Скопійовано',
      studioTag: 'Дизайн і розробка — OTZUKI',
      form: {
        successTag: 'Повідомлення надіслано',
        successTitle: (name) => `Дякую, ${name}.`,
        successBody: (scopeLabel, email) =>
          `Запит щодо напряму «${scopeLabel}» отримано. Відповідь надійде на ${email} протягом робочого дня.`,
        sendAnother: 'Надіслати ще одне',
        nameLabel: 'Ваше ім’я',
        namePlaceholder: 'Олег Коваленко',
        emailLabel: 'Електронна пошта',
        emailPlaceholder: 'oleg@company.com',
        scopeLabel: 'Формат задачі',
        scopes: [
          { value: 'brand-web', label: 'Сайт для бренду чи продукту' },
          { value: 'portfolio-concept', label: 'Інтерактивний концепт / портфоліо' },
          { value: 'design-system', label: 'Дизайн-система та UI' },
          { value: 'creative-dev', label: 'Арт-дирекшн і фронтенд' },
        ],
        notesLabel: 'Деталі проєкту',
        notesPlaceholder:
          'Опишіть коротко ідею, візуальні орієнтири або бажані терміни...',
        submitBtn: 'Надіслати лист',
        errors: {
          name: 'Будь ласка, вкажіть ім’я (мінімум 2 символи).',
          email: 'Введіть коректну електронну адресу.',
          scope: 'Оберіть формат задачі.',
          message: 'Додайте трохи більше деталей (від 12 символів).',
        },
      },
    },
    footer: {
      authorName: 'Аршак Акопян',
      studioBrand: 'Дизайн і розробка — OTZUKI',
      showcase: 'Вітрина',
      visualLab: 'Лабораторія',
      work: 'Проєкти',
      about: 'Підхід',
    },
    modal: {
      caseLabel: 'Кейс',
      closeAria: 'Закрити картку проєкту',
      tabAria: 'Режим перегляду кейсу',
      tabComparison: 'Порівняння шарів',
      tabStory: 'Історія та стек',
      splitLabel: (percent) => `Порівняння · Оригінал і растр (${percent}%)`,
      originalPhoto: 'Оригінал фото',
      ditherLayer: 'Шар дизерингу',
      ditherAltSuffix: 'матриця дизерингу Аткінсона',
      theBrief: 'Задача',
      approachBuild: 'Рішення та реалізація',
      toolsStack: 'Інструменти і стек',
      prevCase: 'Попередній кейс',
      nextCase: 'Наступний кейс',
    },
    projects: [
      {
        id: 'krono-spatial-os',
        index: '01',
        title: 'Krono Studio',
        subtitle: 'Стриманий архітектурний сайт з інтерактивним переглядом 3D-моделей',
        category: 'products',
        categoryLabel: 'Вебсайт',
        year: '2026',
        client: 'Krono Labs',
        role: 'Дизайн і фронтенд',
        summary:
          'Чистий сайт для архітектурної студії, що замінив важкі PDF-презентації на єдиний інтерактивний простір із плавним оглядом моделей.',
        challenge:
          'Проєктні дослідження ховалися у важких презентаціях, які довго завантажувалися й погано читалися з телефонів.',
        solution:
          'Зібрав спокійний інтерфейс із навігацією з клавіатури, чистою типографікою та швидким 3D-переглядом без зайвого візуального декору.',
        image: '/src/assets/images/portal_architectural_os_1796998664742.jpg',
        imageAlt: 'Робоча станція Krono Studio з геометричною архітектурною моделлю',
        layoutSpan: 'wide',
        asciiSeed: 17,
        architectureStack: ['React 19', 'TypeScript', 'WebGL', 'Motion', 'CSS Tokens'],
        metrics: [
          { label: 'Завантаження', value: '0.6 с' },
          { label: 'Запити клієнтів', value: '+44%' },
          { label: 'Екранів', value: '18' },
        ],
        liveDomain: 'krono-studio.design',
      },
      {
        id: 'raum-kinetic-type',
        index: '02',
        title: 'Raum Digital',
        subtitle: 'Онлайн-виставка, що перетворює залу галереї на живий ASCII-растр',
        category: 'experiments',
        categoryLabel: 'Концепт',
        year: '2026',
        client: 'Kunsthalle Wing',
        role: 'Креативна розробка',
        summary:
          'Експериментальна вебвиставка, яка перекладає архітектурні фотографії у реактивні ASCII-матриці та півтонові шари.',
        challenge:
          'Дати онлайн-відвідувачам живий спосіб досліджувати експозицію замість нудного прокручування звичайної галереї.',
        solution:
          'Написав власні Canvas-фільтри з м’якою прокруткою: при наведенні на будь-який фрагмент проявляється оригінальне музейне фото.',
        image: '/src/assets/images/portal_kinetic_type_1796998664943.jpg',
        imageAlt: 'Світлова типографічна проєкція всередині бетонної галереї',
        layoutSpan: 'standard',
        asciiSeed: 31,
        architectureStack: ['ASCII Canvas', 'Canvas 2D', 'Motion', 'Custom Grid'],
        metrics: [
          { label: 'Сер. візит', value: '6хв 40с' },
          { label: 'Кадрів/сек', value: '60 FPS' },
          { label: 'Експонатів', value: '240' },
        ],
        liveDomain: 'raum-digital.art',
      },
      {
        id: 'aurora-modular-dsp',
        index: '03',
        title: 'Aurora Audio',
        subtitle: 'Промо-сайт синтезатора з можливістю тестувати звук прямо на сторінці',
        category: 'products',
        categoryLabel: 'Вебсайт',
        year: '2025',
        client: 'Aurora Acoustics',
        role: 'Вебдизайн та UI',
        summary:
          'Інтерактивний запуск для бутікового виробника синтезаторів, де музиканти одразу крутять ручки параметрів і слухають живі тембри.',
        challenge:
          'Звичайні фото й таблиці характеристик не передавали характеру звучання та тактильності залізного інструмента.',
        solution:
          'Інтегрував легкий WebAudio-блок поруч із предметною зйомкою та простим шляхом до передзамовлення.',
        image: '/src/assets/images/portal_synth_audio_1796998664995.jpg',
        imageAlt: 'Модульний синтезатор з матового алюмінію на студійному столі',
        layoutSpan: 'standard',
        asciiSeed: 43,
        architectureStack: ['WebAudio API', 'TypeScript', 'Canvas 2D', 'Tailwind CSS'],
        metrics: [
          { label: 'Відгук аудіо', value: '3.1 мс' },
          { label: 'Передзамовлення', value: '4,800+' },
          { label: 'Оцінка', value: '4.9 / 5' },
        ],
        liveDomain: 'aurora-dsp.audio',
      },
      {
        id: 'monolith-design-system',
        index: '04',
        title: 'Monolith UI',
        subtitle: 'Бібліотека компонентів і токенів для дванадцяти продуктових команд',
        category: 'systems',
        categoryLabel: 'Дизайн-система',
        year: '2025',
        client: 'Nordic Digital Group',
        role: 'Дизайн-системи',
        summary:
          'Практична система компонентів і колірних токенів, що об’єднала дванадцять вебсервісів без втрати індивідуальності кожного бренду.',
        challenge:
          'Команди щоразу витрачали тижні на повторну верстку однакових кнопок, форм і правок для темної теми.',
        solution:
          'Створив базові примітиви з гнучкими слотами типографіки — релізи пришвидшилися, а продукти зберегли власне обличчя.',
        image: '/src/assets/images/portal_spatial_archive_1796998665594.jpg',
        imageAlt: 'Бетонний архітектурний атріум із чіткими променями денного світла',
        layoutSpan: 'wide',
        asciiSeed: 59,
        architectureStack: ['React', 'Design Tokens', 'Playwright', 'Type Scale'],
        metrics: [
          { label: 'Команд у системі', value: '12' },
          { label: 'Швидкість релізів', value: '2.4x' },
          { label: 'Доступність', value: '98%' },
        ],
        liveDomain: 'monolith.systems',
      },
      {
        id: 'meridian-terminal',
        index: '05',
        title: 'Meridian Desk',
        subtitle: 'Тихий робочий фінансовий інтерфейс без візуального шуму',
        category: 'systems',
        categoryLabel: 'Вебзастосунок',
        year: '2024',
        client: 'Meridian Capital',
        role: 'Продуктовий дизайн',
        summary:
          'Стриманий дослідницький інструмент, свідомо побудований без яскравих ефектів, аби аналітикам було комфортно працювати весь день.',
        challenge:
          'Попередній сервіс перевантажував екран кислотними бейджами, тісними колонками й дрібним текстом.',
        solution:
          'Повністю прибрав зайве: табличні цифри, вільні поля, швидкі клавіатурні скорочення та висока контрастність.',
        image: '/src/assets/images/portal_fintech_terminal_1796998666512.jpg',
        imageAlt: 'Монітор із лаконічними монохромними аналітичними графіками',
        layoutSpan: 'standard',
        asciiSeed: 71,
        architectureStack: ['TypeScript', 'SVG Charts', 'Keyboard Nav', 'Minimal UI'],
        metrics: [
          { label: 'Помилки вводу', value: '-61%' },
          { label: 'Читачів щодня', value: '19,200' },
          { label: 'Швидкодія', value: '60 FPS' },
        ],
        liveDomain: 'meridian-desk.io',
      },
    ],
  },

  ru: {
    htmlTitle: 'Аршак Акопян — Веб-дизайн и фронтенд · OTZUKI',
    nav: {
      home: 'Начало',
      slides: 'Витрина',
      lab: 'Лаборатория',
      works: 'Работы',
      notes: 'Заметки',
      approach: 'Подход',
      contact: 'Контакт',
      sayHello: 'Написать',
      navAria: 'Основная навигация',
      spineAria: 'Индикатор разделов страницы',
      jumpToPrefix: 'Перейти к',
    },
    hero: {
      conceptStudy: 'Концепт-работа',
      studioBrand: 'Дизайн и разработка — OTZUKI',
      portfolioPiece: 'Портфолио',
      switchToLight: 'Включить светлую известняковую тему',
      switchToDark: 'Включить тёмную тему вердигрис',
      lightLabel: 'Светлая тема',
      darkLabel: 'Тёмная тема',
      localeAria: 'Выбрать язык сайта',
      words: [
        { text: 'Концепт-портфолио' },
        { text: 'в' },
        { text: 'коде,' },
        { text: 'флоре', accent: 'mint' },
        { text: 'и' },
        { text: 'ASCII.', accent: 'iris' },
      ],
      bio: 'Привет, я Аршак Акопян — дизайнер и фронтенд-разработчик за OTZUKI. Этот сайт сделан как живой портфолио-концепт про ASCII-поля, монохромный дизеринг и тактильный UI. Но каждый реальный проект начинается со своей задачи, а не по одной жёсткой схеме.',
      exploreCases: 'Смотреть кейсы',
      caseStudyBtn: 'Кейс · 01',
      scrollLabel: 'Листать',
      scrollAria: 'Перейти к витрине проектов',
      plateCaption: 'Этюд 00 · Мрамор и полевые цветы',
      plateHint: 'Наведите курсор',
      plateAlt: 'Классический мраморный бюст, украшенный стеблями и полевыми цветами',
    },
    metrics: [
      { value: 'Концепт 01', label: 'Портфолио-работа · OTZUKI' },
      { value: 'ASCII-движок', label: 'Живое поле полевых цветов' },
      { value: '5 фильтров', label: 'Растр и ASCII в реальном времени' },
      { value: 'Две темы', label: 'Тёмный вердигрис и известняк' },
    ],
    marqueePhrases: [
      'концепт-портфолио · otzuki',
      'аршак акопян · дизайн и разработка',
      'этюд с ascii-флорой и монохромным растром',
      'каждый проект — под свою задачу',
      'собрано в react, canvas и типографике',
    ],
    disciplineTiles: [
      { title: 'ASCII-поле', note: 'Полевые цветы из живых моноширинных символов' },
      { title: 'Живое раскрытие', note: 'Монохромный растр открывает цвет под курсором' },
      { title: 'Две атмосферы', note: 'Глубокий тёмный зелёный и светлый известняк' },
      { title: 'Ботаника по краям', note: 'Тонкие античные и цветочные детали на рамках' },
      { title: 'Лёгкий движок', note: 'Чистый Canvas 2D вместо тяжёлых видеороликов' },
      { title: 'Без одного шаблона', note: 'Под каждый клиентский запрос — своя подача' },
    ],
    slidesSection: {
      eyebrow: '01 · Витрина концепта',
      title: 'Избранные проекты и этюды',
      subtitle:
        'Коммерческие сайты рядом с визуальными экспериментами. Каждый проект устроен по-своему под задачу — наведите курсор на любую монохромную карточку, чтобы увидеть цветной кадр.',
      prevAria: 'Предыдущий слайд',
      nextAria: 'Следующий слайд',
      openCase: 'Открыть кейс',
      viewSlide: 'Выбрать слайд',
      activePrefix: 'Кейс',
    },
    labSection: {
      eyebrow: '02 · Визуальная песочница',
      title: 'Как устроен визуальный эксперимент',
      subtitle:
        'Фотографии на лету превращаются в ASCII-символы и винтажный растр. Переключайте фильтры, загружайте своё фото и скачивайте готовый PNG или чистый ASCII-текст.',
      contrastLabel: 'Контраст',
      hoverHint: 'Наведите или перетащите фото',
      defaultAlt:
        'Архитектурный атриум с цветами в интерактивных режимах blue-noise и ASCII',
      customAlt: 'Загруженное фото в живом движке дизеринга и ASCII',
      algoAria: 'Выбрать алгоритм обработки',
      algorithms: [
        {
          id: 'atkinson',
          label: 'Atkinson 1984',
          note: 'Резкая диффузия ошибки, сохраняющая светлые блики и чистый воздух.',
        },
        {
          id: 'blue-noise',
          label: 'Blue Noise',
          note: 'Мягкое плёночное зерно без повторяющейся сетки и муара.',
        },
        {
          id: 'floyd-steinberg',
          label: 'Floyd-Steinberg',
          note: 'Детальная передача полутонов для архитектуры и текстур камня.',
        },
        {
          id: 'bayer8',
          label: 'Bayer 8×8',
          note: 'Упорядоченная матрица в духе классической печатной графики.',
        },
        {
          id: 'ascii',
          label: 'Фото-в-ASCII',
          note: 'Переводит яркость и контуры напрямую в живые моноширинные знаки.',
        },
      ],
      pipeline: [
        {
          index: '01',
          title: 'Живой фон',
          detail:
            'На первом экране луг с полевыми цветами собирается из символов и мягко откликается на движение мыши.',
        },
        {
          index: '02',
          title: 'Своё фото и экспорт',
          detail:
            'Загрузите собственный кадр, прогоните через пять растровых фильтров и заберите PNG или ASCII-текст.',
        },
        {
          index: '03',
          title: 'Линза цвета',
          detail:
            'Под указателем сквозь монохромный растр мгновенно проступает исходная цветная фотография.',
        },
        {
          index: '04',
          title: 'Лёгкий Canvas',
          detail:
            'Вся графика рисуется в Canvas 2D без тяжёлых видео — скролл и анимация остаются плавными везде.',
        },
      ],
      controls: {
        uploadBtn: 'Загрузить фото',
        replaceBtn: 'Другое фото',
        resetBtn: 'Сбросить',
        filterOffBtn: 'Без фильтра',
        compareBtn: 'Сравнить',
        originalBadge: 'Оригинал',
        compareAria: 'Сравнение оригинала и фильтра',
        filterOffNote: 'Фильтр отключён — показана исходная фотография без обработки.',
        downloadPng: 'Скачать PNG',
        copyAscii: 'Копировать ASCII',
        saveAsciiTxt: 'Сохранить .TXT',
        dropHint: 'Отпустите фото для обработки',
        uploadedLabel: 'Своё фото',
        statusPng: 'PNG сохранён',
        statusAsciiCopied: 'ASCII скопирован',
        statusAsciiSaved: '.TXT сохранён',
        invalidTypeError: 'Выберите файл изображения (PNG, JPG, WebP или GIF).',
        fileTooLargeError: 'Размер файла не должен превышать 15 МБ.',
        loadError: 'Не удалось прочитать изображение. Попробуйте другой файл.',
      },
    },
    worksSection: {
      eyebrow: '03 · Архив работ',
      title: 'Разные задачи — разная форма',
      subtitle:
        'От спокойных рабочих систем без лишнего шума до смелых выставок в браузере — формат всегда рождается из смысла проекта.',
      filterAria: 'Фильтровать проекты',
      filters: [
        { id: 'all', label: 'Все работы' },
        { id: 'products', label: 'Сайты' },
        { id: 'systems', label: 'Системы' },
        { id: 'experiments', label: 'Концепты' },
      ],
      openBtn: 'Открыть',
      caseStudyLink: 'Кейс',
      openCaseAriaPrefix: 'Открыть кейс',
    },
    approachSection: {
      eyebrow: '04 · Обо мне',
      title: 'Идея этого концепта',
      bio: 'Я Аршак Акопян (Design & Development — OTZUKI). Собрал этот сайт как открытую площадку на стыке ботанических образов и веб-кода. В реальных клиентских проектах я не привязываюсь к одному стилю — структура и подача всегда свои.',
      portraitAlt: 'Портрет Аршака Акопяна в рабочей студии',
      authorName: 'Аршак Акопян',
      roleLabel: 'Веб-дизайнер и фронтенд-разработчик',
      studioLabel: 'Дизайн и разработка — OTZUKI',
      questions: [
        {
          question: 'Почему это портфолио сделано именно так?',
          answer:
            'Хотелось собрать авторскую концепт-работу, где полевая флора, ASCII-текстуры и точная цифровая типографика живут рядом — чтобы сайт запоминался, а не выглядел как очередная сетка мокапов.',
        },
        {
          question: 'Все клиентские проекты тоже с цветами и ASCII?',
          answer:
            'Конечно нет. Этот сайт — экспериментальный концепт и витрина приёмов. Рабочему продукту, интернет-магазину или сервису подбираются свой визуал, темп и логика с нуля.',
        },
        {
          question: 'Дизайн и код сделаны самостоятельно?',
          answer:
            'Да. От типографики и векторных ботанических рамок до движка дизеринга на Canvas и переключения тем — всё придумано и написано вручную.',
        },
        {
          question: 'Фоновая анимация не тормозит на ноутбуке или телефоне?',
          answer:
            'Нет. Символы один раз запекаются во внеэкранный буфер, а скролл и наведение работают на лёгких GPU-трансформациях.',
        },
        {
          question: 'Можно поработать вместе над сайтом или интерфейсом?',
          answer:
            'Да, с радостью. Если нужен выразительный сайт, запуск продукта или аккуратный интерфейс — оставьте пару строк в форме ниже.',
        },
      ],
      pillars: [
        {
          index: '01',
          title: 'Никаких штампов',
          description:
            'Каждый проект собирается вокруг своей аудитории и контента, без попытки загнать всё в один фирменный стиль.',
        },
        {
          index: '02',
          title: 'Дизайн + код',
          description:
            'Проектирование сразу в коде помогает поймать правильный ритм, контраст и ощущение от движений на живом экране.',
        },
        {
          index: '03',
          title: 'Место для смелых идей',
          description:
            'Собственные концепты вроде OTZUKI — это лаборатория для экспериментов с ASCII, шрифтами и микровзаимодействиями.',
        },
      ],
      testimonials: [
        {
          quote:
            'Аршак не стал навязывать модный шаблон — он посмотрел, как люди реально изучают архитектурные проекты, и сделал спокойный и быстрый сайт.',
          author: 'Даниэль Линдхольм',
          role: 'Product Lead, Krono Labs',
          metric: 'Флагман студии',
        },
        {
          quote:
            'Делать концепт Raum было легко и приятно. Он с нуля написал кастомный ASCII-движок и сохранил отзывчивость на любом устройстве.',
          author: 'Сора Такахаси',
          role: 'Куратор, Raum Digital',
          metric: 'Концепт выставки',
        },
      ],
      prevQuoteAria: 'Предыдущий отзыв',
      nextQuoteAria: 'Следующий отзыв',
    },
    contactSection: {
      eyebrow: '05 · Написать мне',
      title: 'Есть идея или задача?',
      subtitle:
        'Если хотите обсудить этот концепт, сделать нестандартный сайт или просто познакомиться — оставьте заметку ниже или напишите напрямую.',
      directEmail: 'Прямая почта',
      copyAddress: 'Скопировать почту',
      copied: 'Скопировано',
      studioTag: 'Дизайн и разработка — OTZUKI',
      form: {
        successTag: 'Сообщение отправлено',
        successTitle: (name) => `Спасибо, ${name}.`,
        successBody: (scopeLabel, email) =>
          `Запрос по направлению «${scopeLabel}» получен. Отвечу на ${email} в течение рабочего дня.`,
        sendAnother: 'Отправить ещё одно',
        nameLabel: 'Ваше имя',
        namePlaceholder: 'Илья Соколов',
        emailLabel: 'Электронная почта',
        emailPlaceholder: 'ilya@company.com',
        scopeLabel: 'Тип задачи',
        scopes: [
          { value: 'brand-web', label: 'Сайт для бренда или продукта' },
          { value: 'portfolio-concept', label: 'Интерактивный концепт / портфолио' },
          { value: 'design-system', label: 'Дизайн-система и UI' },
          { value: 'creative-dev', label: 'Арт-дирекшн и фронтенд' },
        ],
        notesLabel: 'Детали задачи',
        notesPlaceholder:
          'Пару слов об идее, визуальных ориентирах или желаемых сроках...',
        submitBtn: 'Отправить письмо',
        errors: {
          name: 'Пожалуйста, укажите имя (минимум 2 символа).',
          email: 'Введите корректный адрес электронной почты.',
          scope: 'Выберите подходящий тип задачи.',
          message: 'Напишите чуть подробнее о задаче (от 12 символов).',
        },
      },
    },
    footer: {
      authorName: 'Аршак Акопян',
      studioBrand: 'Дизайн и разработка — OTZUKI',
      showcase: 'Витрина',
      visualLab: 'Лаборатория',
      work: 'Работы',
      about: 'Подход',
    },
    modal: {
      caseLabel: 'Кейс',
      closeAria: 'Закрыть карточку проекта',
      tabAria: 'Режим просмотра кейса',
      tabComparison: 'Сравнение слоёв',
      tabStory: 'История и стек',
      splitLabel: (percent) => `Сравнение · Оригинал и растр (${percent}%)`,
      originalPhoto: 'Оригинал фото',
      ditherLayer: 'Слой дизеринга',
      ditherAltSuffix: 'матрица дизеринга Аткинсона',
      theBrief: 'Задача',
      approachBuild: 'Подход и сборка',
      toolsStack: 'Инструменты и стек',
      prevCase: 'Предыдущий кейс',
      nextCase: 'Следующий кейс',
    },
    projects: [
      {
        id: 'krono-spatial-os',
        index: '01',
        title: 'Krono Studio',
        subtitle: 'Спокойный архитектурный сайт с интерактивным просмотром 3D-моделей',
        category: 'products',
        categoryLabel: 'Веб-сайт',
        year: '2026',
        client: 'Krono Labs',
        role: 'Дизайн и фронтенд',
        summary:
          'Лаконичный сайт для архитектурного бюро, который заменил тяжёлые PDF-альбомы на единое пространство с плавным просмотром моделей.',
        challenge:
          'Инженерные проработки лежали в громоздких файлах, которые долго скачивались и плохо читались на мобильных экранах.',
        solution:
          'Собрал чистый интерфейс с управлением с клавиатуры, точной типографикой и быстрой загрузкой 3D-сцен без лишнего визуального шума.',
        image: '/src/assets/images/portal_architectural_os_1796998664742.jpg',
        imageAlt: 'Рабочая станция Krono Studio с геометрической архитектурной моделью',
        layoutSpan: 'wide',
        asciiSeed: 17,
        architectureStack: ['React 19', 'TypeScript', 'WebGL', 'Motion', 'CSS Tokens'],
        metrics: [
          { label: 'Загрузка', value: '0.6 с' },
          { label: 'Заявки клиентов', value: '+44%' },
          { label: 'Экранов', value: '18' },
        ],
        liveDomain: 'krono-studio.design',
      },
      {
        id: 'raum-kinetic-type',
        index: '02',
        title: 'Raum Digital',
        subtitle: 'Онлайн-выставка, переводящая залы галереи в живой ASCII-растр',
        category: 'experiments',
        categoryLabel: 'Концепт',
        year: '2026',
        client: 'Kunsthalle Wing',
        role: 'Креативная разработка',
        summary:
          'Концептуальная веб-выставка, превращающая архитектурную фотографию в реактивные ASCII-матрицы и полутоновые слои.',
        challenge:
          'Дать онлайн-зрителям живой повод взаимодействовать с экспозицией вместо монотонного скролла обычной фотоленты.',
        solution:
          'Написал собственные Canvas-фильтры с мягким скроллом — при наведении на любой кадр сразу проявляется цветная музейная съёмка.',
        image: '/src/assets/images/portal_kinetic_type_1796998664943.jpg',
        imageAlt: 'Типографическая световая проекция внутри бетонного зала галереи',
        layoutSpan: 'standard',
        asciiSeed: 31,
        architectureStack: ['ASCII Canvas', 'Canvas 2D', 'Motion', 'Custom Grid'],
        metrics: [
          { label: 'Средний визит', value: '6м 40с' },
          { label: 'Частота кадров', value: '60 FPS' },
          { label: 'Экспонатов', value: '240' },
        ],
        liveDomain: 'raum-digital.art',
      },
      {
        id: 'aurora-modular-dsp',
        index: '03',
        title: 'Aurora Audio',
        subtitle: 'Лендинг модульного синтезатора с живым тестом звука прямо на сайте',
        category: 'products',
        categoryLabel: 'Веб-сайт',
        year: '2025',
        client: 'Aurora Acoustics',
        role: 'Веб-дизайн и UI',
        summary:
          'Интерактивный запуск для бутикового производителя синтезаторов, где музыканты сразу крутят ручки и слушают реальный тембр прибора.',
        challenge:
          'Обычные студийные фото и сухие характеристики не передавали характер звука и тактильность металлического корпуса.',
        solution:
          'Встроил отзывчивую панель WebAudio рядом с предметной съёмкой и простым сценарием оформления предзаказа.',
        image: '/src/assets/images/portal_synth_audio_1796998664995.jpg',
        imageAlt: 'Модульный синтезатор из шлифованного алюминия на студийном столе',
        layoutSpan: 'standard',
        asciiSeed: 43,
        architectureStack: ['WebAudio API', 'TypeScript', 'Canvas 2D', 'Tailwind CSS'],
        metrics: [
          { label: 'Отклик звука', value: '3.1 мс' },
          { label: 'Предзаказы', value: '4,800+' },
          { label: 'Оценка', value: '4.9 / 5' },
        ],
        liveDomain: 'aurora-dsp.audio',
      },
      {
        id: 'monolith-design-system',
        index: '04',
        title: 'Monolith UI',
        subtitle: 'Библиотека компонентов и цветовых токенов для двенадцати команд',
        category: 'systems',
        categoryLabel: 'Дизайн-система',
        year: '2025',
        client: 'Nordic Digital Group',
        role: 'Дизайн-системы',
        summary:
          'Практичная система компонентов и токенов, объединившая двенадцать веб-продуктов без превращения их в безликие клоны.',
        challenge:
          'Команды каждый релиз тратили недели на пересборку одинаковых кнопок, форм и правок тёмной темы.',
        solution:
          'Собрал единые примитивы с гибкими слотами типографики — разработка ускорилась, а у каждого сервиса остался свой голос.',
        image: '/src/assets/images/portal_spatial_archive_1796998665594.jpg',
        imageAlt: 'Бетонный архитектурный атриум с резкими лучами дневного света',
        layoutSpan: 'wide',
        asciiSeed: 59,
        architectureStack: ['React', 'Design Tokens', 'Playwright', 'Type Scale'],
        metrics: [
          { label: 'Команд', value: '12' },
          { label: 'Скорость сборки', value: '2.4x' },
          { label: 'Доступность', value: '98%' },
        ],
        liveDomain: 'monolith.systems',
      },
      {
        id: 'meridian-terminal',
        index: '05',
        title: 'Meridian Desk',
        subtitle: 'Тихий аналитический интерфейс для долгой работы без лишнего шума',
        category: 'systems',
        categoryLabel: 'Веб-сервис',
        year: '2024',
        client: 'Meridian Capital',
        role: 'Продуктовый дизайн',
        summary:
          'Сдержанный рабочий интерфейс, намеренно лишённый ярких эффектов, чтобы аналитикам было комфортно читать данные часами.',
        challenge:
          'Старые инструменты перегружали экран яркими значками, тесными столбцами и визуальным шумом, утомляющим глаза.',
        solution:
          'Убрал всё лишнее: табличные цифры, свободные поля, быстрые клавиши и спокойный контраст.',
        image: '/src/assets/images/portal_fintech_terminal_1796998666512.jpg',
        imageAlt: 'Настольный монитор с лаконичными монохромными аналитическими графиками',
        layoutSpan: 'standard',
        asciiSeed: 71,
        architectureStack: ['TypeScript', 'SVG Charts', 'Keyboard Nav', 'Minimal UI'],
        metrics: [
          { label: 'Ошибки ввода', value: '-61%' },
          { label: 'Читателей в день', value: '19,200' },
          { label: 'Скорость', value: '60 FPS' },
        ],
        liveDomain: 'meridian-desk.io',
      },
    ],
  },
};
