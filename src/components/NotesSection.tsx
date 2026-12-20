import React from 'react';
import { ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import { NotesSectionCopy } from '../data/notes';
import { CornerNodes, HellenicFloralMark } from './ArchitecturalFrame';

interface NotesSectionProps {
  copy: NotesSectionCopy;
}

export const NotesSection: React.FC<NotesSectionProps> = ({ copy }) => {
  return (
    <section
      id="notes"
      aria-labelledby="notes-title"
      className="relative scroll-mt-24 py-20 md:py-28 border-t border-[#101915]/12 dark:border-[#ECF4EF]/12"
    >
      <div className="max-w-5xl mx-auto px-6 md:px-10 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3 max-w-2xl"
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
        </motion.div>

        <div className="space-y-3">
          {copy.articles.map((article, idx) => (
            <motion.article
              key={article.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
            >
              <details
                name="devlog-notes"
                data-testid={`note-${article.id}`}
                className="note-card group relative border border-[#101915]/18 dark:border-[#ECF4EF]/18 bg-[#FAFDFB]/92 dark:bg-[#0D1512]/92 open:border-[#147D5B]/45 dark:open:border-[#6CE6BC]/45 transition-colors"
              >
                <CornerNodes variant="mint-iris" />
                <summary className="relative z-20 list-none cursor-pointer p-5 md:p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC] [&::-webkit-details-marker]:hidden">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-code text-[11px] text-[#0E1A15]/70 dark:text-[#ECF4EF]/70">
                        <span className="text-[#147D5B] dark:text-[#6CE6BC]">{article.index}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#6746C4] dark:text-[#C5AEFF]">{article.tag}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readTime}</span>
                      </div>
                      <h3 className="font-serif-editorial text-lg md:text-[1.35rem] font-semibold leading-[1.18] tracking-[-0.02em] text-[#0E1A15] dark:text-[#ECF4EF]">
                        {article.title}
                      </h3>
                      <p className="text-sm text-[#0E1A15]/74 dark:text-[#ECF4EF]/74 leading-relaxed max-w-3xl">
                        {article.excerpt}
                      </p>
                    </div>
                    <span className="mt-0.5 inline-flex min-h-11 shrink-0 items-center gap-2 border border-[#101915]/18 dark:border-[#ECF4EF]/18 px-3 font-mono-code text-[11px] text-[#0E1A15]/75 dark:text-[#ECF4EF]/75">
                      <span>{copy.readLabel}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className="note-chevron w-3.5 h-3.5 text-[#147D5B] dark:text-[#6CE6BC] transition-transform duration-200"
                      />
                    </span>
                  </div>
                </summary>

                <div className="note-body relative z-20 px-5 pb-6 md:px-6 md:pb-7 md:pr-16 border-t border-[#101915]/12 dark:border-[#ECF4EF]/12 pt-5 space-y-4">
                  {article.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 24)}
                      className="text-sm md:text-[15px] text-[#0E1A15]/78 dark:text-[#ECF4EF]/78 leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}
                  <p className="border-l-2 border-[#6746C4] dark:border-[#C5AEFF] pl-4 font-serif-editorial text-sm md:text-base leading-snug text-[#0E1A15] dark:text-[#ECF4EF]">
                    {article.takeaway}
                  </p>
                </div>
              </details>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
