import React from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { NotesSectionCopy, NoteEntry } from '../data/notes';
import {
  BotanicalDivider,
  CornerNodes,
  HellenicFloralMark,
  OliveLaurelMark,
} from './ArchitecturalFrame';

interface NotesSectionProps {
  copy: NotesSectionCopy;
}

export const NotesSection: React.FC<NotesSectionProps> = ({ copy }) => {
  const [featuredNote, ...sideNotes] = copy.articles;

  const renderNote = (article: NoteEntry, idx: number, featured: boolean) => {
    const accentIsIris = idx % 2 === 1;
    const accent = {
      text: accentIsIris
        ? 'text-[#6746C4] dark:text-[#C5AEFF]'
        : 'text-[#147D5B] dark:text-[#6CE6BC]',
      border: accentIsIris
        ? 'border-t-[#6746C4] dark:border-t-[#C5AEFF]'
        : 'border-t-[#147D5B] dark:border-t-[#6CE6BC]',
      hover: accentIsIris
        ? 'group-hover:text-[#6746C4] dark:group-hover:text-[#C5AEFF]'
        : 'group-hover:text-[#147D5B] dark:group-hover:text-[#6CE6BC]',
    };

    return (
      <motion.article
        id={`note-${article.id}`}
        key={article.id}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.55, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
        className="flex w-full scroll-mt-28"
      >
        <details
          name="devlog-notes"
          data-testid={`note-${article.id}`}
          data-accent={accentIsIris ? 'iris' : 'mint'}
          className={`note-card group relative flex w-full flex-col border border-[#101915]/20 dark:border-[#ECF4EF]/20 border-t-2 bg-[#FAFDFB]/95 dark:bg-[#0D1512]/95 backdrop-blur-[2px] open:border-[#147D5B]/45 dark:open:border-[#6CE6BC]/45 ${accent.border}`}
        >
          <CornerNodes variant="mint-iris" />
          <summary className="relative z-20 flex flex-1 cursor-pointer list-none flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC] [&::-webkit-details-marker]:hidden">
            {featured && (
              <div
                aria-hidden="true"
                className="relative flex h-32 md:h-44 lg:h-auto lg:min-h-[176px] lg:flex-1 shrink-0 overflow-hidden border-b border-[#101915]/12 dark:border-[#ECF4EF]/12 bg-[#EEF6F0] dark:bg-[#08110D]"
              >
                <div
                  className="absolute inset-0 opacity-70 dark:opacity-55"
                  style={{
                    backgroundImage: 'radial-gradient(rgba(20,125,91,0.4) 0.8px, transparent 0.8px)',
                    backgroundSize: '6px 6px',
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#FAFDFB]/35 via-transparent to-[#C5AEFF]/25 dark:from-[#0D1512]/25 dark:via-transparent dark:to-[#C5AEFF]/10" />
                <div className="absolute left-1/2 top-1/2 h-36 w-36 md:h-48 md:w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#147D5B]/15 dark:border-[#6CE6BC]/15" />
                <div className="absolute left-1/2 top-1/2 h-52 w-52 md:h-64 md:w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#6746C4]/12 dark:border-[#C5AEFF]/12" />
                <div className="absolute inset-0 flex items-center justify-center gap-4 px-6">
                  <span className="h-px flex-1 max-w-44 bg-gradient-to-r from-transparent to-[#147D5B]/45 dark:to-[#6CE6BC]/45" />
                  <OliveLaurelMark className="w-32 h-10 md:w-44 md:h-14 shrink-0" />
                  <span className="h-px flex-1 max-w-44 bg-gradient-to-l from-transparent to-[#6746C4]/45 dark:to-[#C5AEFF]/45" />
                </div>
              </div>
            )}

            <div
              className={
                featured
                  ? 'flex flex-col p-6 md:p-8'
                  : 'flex flex-1 flex-col p-5 md:p-6'
              }
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-code text-[11px] text-[#0E1A15]/68 dark:text-[#ECF4EF]/68">
                <span className={accent.text}>{article.index}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#6746C4] dark:text-[#C5AEFF]">{article.tag}</span>
                <span aria-hidden="true">·</span>
                <span>{article.date}</span>
              </div>

              <h3
                className={`font-serif-editorial font-semibold text-[#0E1A15] dark:text-[#ECF4EF] transition-colors duration-200 ${accent.hover} ${
                  featured
                    ? 'mt-4 text-2xl sm:text-[1.85rem] md:text-[2.15rem] leading-[1.08] tracking-[-0.025em]'
                    : 'mt-3.5 text-lg md:text-[1.35rem] leading-[1.15] tracking-[-0.02em]'
                }`}
              >
                {article.title}
              </h3>

              <p
                className={`text-[#0E1A15]/74 dark:text-[#ECF4EF]/74 leading-relaxed ${
                  featured ? 'mt-3 text-sm md:text-[15px] max-w-2xl' : 'mt-2.5 text-sm'
                }`}
              >
                {article.excerpt}
              </p>

              <div className="mt-auto">
                <div
                  className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[#101915]/12 dark:border-[#ECF4EF]/12 ${
                    featured ? 'mt-6 pt-4' : 'mt-5 pt-3.5'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 font-mono-code text-[11px] text-[#0E1A15]/68 dark:text-[#ECF4EF]/68">
                    <HellenicFloralMark className={`w-3.5 h-3.5 shrink-0 ${accent.text}`} />
                    <span>{article.readTime}</span>
                  </span>
                  <span
                    className={`note-cta inline-flex items-center gap-1.5 font-mono-code text-[11px] font-medium ${accent.text}`}
                  >
                    <span className="note-cta-closed">{copy.readLabel}</span>
                    <span className="note-cta-open">{copy.collapseLabel}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className="note-chevron w-3.5 h-3.5 transition-transform duration-300"
                    />
                  </span>
                </div>
              </div>
            </div>
          </summary>

          <div
            className={`note-body relative z-20 border-t border-[#101915]/12 dark:border-[#ECF4EF]/12 space-y-4 ${
              featured ? 'px-6 md:px-8 py-5 md:py-7' : 'px-5 md:px-6 py-5 md:py-6'
            }`}
          >
            {article.paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 24)}
                className="text-sm md:text-[15px] text-[#0E1A15]/78 dark:text-[#ECF4EF]/78 leading-relaxed"
              >
                {paragraph}
              </p>
            ))}
            <p className="border-l-2 border-[#6746C4] dark:border-[#C5AEFF] bg-[#C5AEFF]/[0.07] dark:bg-[#C5AEFF]/[0.05] px-4 py-3 font-serif-editorial text-sm md:text-base leading-snug text-[#0E1A15] dark:text-[#ECF4EF]">
              {article.takeaway}
            </p>
          </div>
        </details>
      </motion.article>
    );
  };

  return (
    <section
      id="notes"
      aria-labelledby="notes-title"
      className="relative scroll-mt-24 py-20 md:py-28 border-t border-[#101915]/12 dark:border-[#ECF4EF]/12"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <BotanicalDivider tone="mint-iris" className="mb-12" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3 max-w-2xl mb-10 md:mb-12"
        >
          <div className="flex items-center gap-2 font-mono-code text-xs text-[#147D5B] dark:text-[#6CE6BC]">
            <HellenicFloralMark className="w-4 h-4 text-[#6746C4] dark:text-[#C5AEFF]" />
            <span>{copy.eyebrow}</span>
          </div>
          <h2
            id="notes-title"
            className="font-serif-editorial text-2xl sm:text-3xl md:text-[2.35rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#0E1A15] dark:text-[#ECF4EF]"
          >
            {copy.title}
          </h2>
          <p className="text-sm md:text-[15px] text-[#0E1A15]/74 dark:text-[#ECF4EF]/74 leading-relaxed">
            {copy.subtitle}
          </p>
          <p className="flex items-start gap-2 font-mono-code text-[11px] leading-relaxed text-[#0E1A15]/60 dark:text-[#ECF4EF]/60">
            <Plus
              aria-hidden="true"
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#147D5B] dark:text-[#6CE6BC]"
            />
            <span>{copy.expandHint}</span>
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {featuredNote && (
            <div className="flex lg:col-span-7 lg:min-h-[572px] xl:min-h-[528px]">
              {renderNote(featuredNote, 0, true)}
            </div>
          )}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {sideNotes.map((article, idx) => (
              <div key={article.id} className="flex lg:flex-1">
                {renderNote(article, idx + 1, false)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
