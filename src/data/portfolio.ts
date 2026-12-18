import { PortfolioProject } from '../utils/portfolioLogic';

export const PORTFOLIO_METRICS = [
  { value: 'Concept 01', label: 'Portfolio Piece · OTZUKI' },
  { value: 'ASCII Engine', label: 'Interactive Wildflower Field' },
  { value: '5 Filters', label: 'Live Halftone & Raster Lab' },
  { value: 'Dual Mood', label: 'Dark Verdigris & Limestone' },
];

export const DISCIPLINE_TILES = [
  { title: 'ASCII Meadow', note: 'Wildflowers drawn in live monospace glyphs' },
  { title: 'Hover Reveal', note: 'Monochrome grain that opens full color' },
  { title: 'Two Atmospheres', note: 'Deep dark green paired with sunlit limestone' },
  { title: 'Botanical Detail', note: 'Subtle Greek & floral edges around frames' },
  { title: 'Light Footprint', note: 'Pure Canvas graphics instead of heavy video' },
  { title: 'No One Formula', note: 'Every real client site gets its own direction' },
];

export const STUDIO_QUESTIONS = [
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
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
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
];

export const APPROACH_PILLARS = [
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
];

export const TESTIMONIALS = [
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
];

export const MARQUEE_PHRASES = [
  'portfolio concept work · otzuki',
  'arshak akopian · design & development',
  'ascii meadow & monochrome dithering study',
  'each project built from its own brief',
  'hand-coded in react, canvas & type',
];
