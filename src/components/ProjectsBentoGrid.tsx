import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import {
  filterProjects,
  PortfolioProject,
  ProjectCategory,
} from '../utils/portfolioLogic';
import { TranslationContent } from '../data/translations';
import { assetUrl } from '../utils/assetUrl';
import { BotanicalDivider, HellenicFloralMark, ZeroGravityCard } from './ArchitecturalFrame';
import { DitheredMediaCanvas } from './DitheredMediaCanvas';

interface ProjectsBentoGridProps {
  projects: readonly PortfolioProject[];
  isDark: boolean;
  onOpenPortal: (project: PortfolioProject) => void;
  copy: TranslationContent['worksSection'];
}

export const ProjectsBentoGrid: React.FC<ProjectsBentoGridProps> = ({
  projects,
  isDark,
  onOpenPortal,
  copy,
}) => {
  const [category, setCategory] = useState<ProjectCategory>('all');

  const visibleProjects = useMemo(
    () => filterProjects(projects, category),
    [projects, category]
  );

  return (
    <section
      id="works"
      className="scroll-mt-24 py-20 md:py-28 border-t border-[#101915]/12 dark:border-[#ECF4EF]/12"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <BotanicalDivider className="mb-12" tone="mint-iris" />

        {/* Section Header + Category Filters */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-12"
        >
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center gap-2 font-mono-code text-xs text-[#6746C4] dark:text-[#C5AEFF]">
              <HellenicFloralMark className="w-4 h-4 text-[#147D5B] dark:text-[#6CE6BC]" />
              <span>{copy.eyebrow}</span>
            </div>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl md:text-[2.35rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#0E1A15] dark:text-[#ECF4EF]">
              {copy.title}
            </h2>
            <p className="text-sm md:text-[15px] text-[#0E1A15]/74 dark:text-[#ECF4EF]/74 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1.5 self-start xl:self-auto shrink-0"
            role="group"
            aria-label={copy.filterAria}
          >
            {copy.filters.map((item) => {
              const active = category === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setCategory(item.id)}
                  className={`btn-notched font-display-arch px-4 py-2 min-h-11 text-[11px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6746C4] dark:focus-visible:ring-[#C5AEFF] ${
                    active
                      ? 'bg-[#C5AEFF] text-[#140B2E] font-semibold'
                      : 'border border-[#6746C4]/25 dark:border-[#C5AEFF]/25 bg-[#FAFDFB]/90 dark:bg-[#0D1512]/90 text-[#0E1A15]/78 dark:text-[#ECF4EF]/78 hover:border-[#147D5B] dark:hover:border-[#6CE6BC]'
                  }`}
                >
                  {item.label}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Flush 12-Column Asymmetric Architectural Bento Mosaic */}
        <div
          className="grid grid-cols-1 md:grid-cols-12 gap-6"
          data-testid="projects-bento-grid"
          data-count={visibleProjects.length}
        >
          {visibleProjects.map((project, idx) => {
            let spanClass = 'md:col-span-6';
            let mediaClass = 'aspect-[16/10] min-h-[240px]';
            let isHorizontalFeature = false;

            if (category === 'all') {
              if (idx === 0) {
                spanClass = 'md:col-span-7 md:row-span-2';
                mediaClass = 'aspect-[16/10] min-h-[260px] md:flex-1 md:min-h-[540px]';
              } else if (idx === 1 || idx === 2) {
                spanClass = 'md:col-span-5';
                mediaClass = 'aspect-[16/9] min-h-[220px]';
              } else if (idx === 3) {
                spanClass = 'md:col-span-5';
                mediaClass = 'aspect-[4/3] min-h-[240px]';
              } else if (idx === 4) {
                spanClass = 'md:col-span-7';
                mediaClass = 'aspect-[16/10] min-h-[240px] md:h-full md:min-h-[300px]';
                isHorizontalFeature = true;
              }
            }

            const isPurple = idx % 2 === 1;
            const badgeBorder = isPurple ? 'border-[#C5AEFF]/65' : 'border-[#6CE6BC]/65';
            const iconColor = isPurple ? 'text-[#C5AEFF]' : 'text-[#6CE6BC]';
            const titleHover = isPurple
              ? 'group-hover:text-[#6746C4] dark:group-hover:text-[#C5AEFF]'
              : 'group-hover:text-[#147D5B] dark:group-hover:text-[#6CE6BC]';
            const ctaColor = isPurple
              ? 'text-[#6746C4] dark:text-[#C5AEFF]'
              : 'text-[#147D5B] dark:text-[#6CE6BC]';

            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.5,
                  delay: Math.min(idx * 0.06, 0.24),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={spanClass}
              >
                <ZeroGravityCard
                  tiltMax={4.5}
                  liftY={-8}
                  accentTone="mint-iris"
                  className="h-full border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#FAFDFB]/95 dark:bg-[#0D1512]/95 flex flex-col justify-between transition-colors duration-200"
                >
                  <button
                    type="button"
                    onClick={() => onOpenPortal(project)}
                    aria-label={`${copy.openCaseAriaPrefix} ${project.title}`}
                    className={`relative z-20 text-left w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#6CE6BC] ${
                      isHorizontalFeature
                        ? 'grid grid-cols-1 lg:grid-cols-12 items-stretch'
                        : 'flex flex-col justify-between'
                    }`}
                  >
                    <div
                      className={`relative w-full overflow-hidden bg-[#101C16] ${
                        isHorizontalFeature ? `lg:col-span-6 ${mediaClass}` : mediaClass
                      }`}
                    >
                      <DitheredMediaCanvas
                        src={assetUrl(project.image)}
                        alt={project.imageAlt}
                        isDark={isDark}
                        seed={project.asciiSeed}
                        algorithm="atkinson"
                        mode="interactive-lens"
                      />

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"
                      />

                      <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs font-mono-code text-white">
                        <span>{project.liveDomain}</span>
                        <span className={`btn-notched inline-flex items-center gap-1 bg-[#070E0B]/88 border ${badgeBorder} px-2.5 py-1`}>
                          <span>{copy.openBtn}</span>
                          <ArrowUpRight className={`w-3.5 h-3.5 ${iconColor}`} />
                        </span>
                      </div>
                    </div>

                    <div
                      className={`p-6 md:p-7 flex flex-col justify-between gap-4 ${
                        isHorizontalFeature
                          ? 'lg:col-span-6 flex-1'
                          : idx === 0
                          ? 'shrink-0'
                          : 'flex-1'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#0E1A15]/68 dark:text-[#ECF4EF]/68">
                          <span className={`font-mono-code ${ctaColor}`}>
                            {project.index}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#6746C4] dark:text-[#C5AEFF]">
                            {project.categoryLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{project.client}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-code text-[#0E1A15]/68 dark:text-[#ECF4EF]/68">
                            {project.year}
                          </span>
                        </div>

                        <h3 className={`font-serif-editorial text-lg md:text-[1.42rem] font-semibold leading-[1.12] tracking-[-0.02em] text-[#0E1A15] dark:text-[#ECF4EF] ${titleHover} transition-colors duration-150`}>
                          {project.title}
                        </h3>

                        <p
                          className={`text-sm text-[#0E1A15]/72 dark:text-[#ECF4EF]/72 leading-relaxed ${
                            idx === 0 || isHorizontalFeature ? '' : 'line-clamp-2'
                          }`}
                        >
                          {project.summary}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#101915]/12 dark:border-[#ECF4EF]/12 flex items-center justify-between text-xs text-[#0E1A15]/70 dark:text-[#ECF4EF]/70">
                        <span className="inline-flex items-center gap-1.5 font-mono-code">
                          <HellenicFloralMark className={`w-3 h-3 ${ctaColor} shrink-0`} />
                          <span>
                            {project.metrics[0]?.label}:{' '}
                            <strong className="font-semibold text-[#0E1A15] dark:text-[#ECF4EF]">
                              {project.metrics[0]?.value}
                            </strong>
                          </span>
                        </span>
                        <span className={`inline-flex items-center gap-1 font-medium ${ctaColor} group-hover:translate-x-0.5 transition-transform duration-200`}>
                          <span>{copy.caseStudyLink}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </button>
                </ZeroGravityCard>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
