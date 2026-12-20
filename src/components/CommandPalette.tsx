import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  FlaskConical,
  FolderKanban,
  FolderOpen,
  Home,
  Languages,
  Layers,
  Mail,
  Moon,
  NotebookPen,
  Search,
  Sun,
  UserRound,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { TranslationContent } from '../data/translations';
import { UiCopy } from '../data/uiCopy';
import { Locale, PortfolioProject } from '../utils/portfolioLogic';
import { CornerNodes } from './ArchitecturalFrame';

type CommandGroup = 'sections' | 'cases' | 'actions';

interface CommandItem {
  id: string;
  group: CommandGroup;
  label: string;
  meta: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  isDark: boolean;
  locale: Locale;
  navCopy: TranslationContent['nav'];
  projects: PortfolioProject[];
  copy: UiCopy['palette'];
  onClose: () => void;
  onNavigateSection: (id: string) => void;
  onOpenCase: (id: string) => void;
  onToggleTheme: () => void;
  onChangeLocale: (next: Locale) => void;
}

const SECTION_ITEMS: Array<{
  id: string;
  labelKey: keyof Pick<
    TranslationContent['nav'],
    'home' | 'slides' | 'lab' | 'works' | 'notes' | 'approach' | 'contact'
  >;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'top', labelKey: 'home', icon: Home },
  { id: 'slides', labelKey: 'slides', icon: Layers },
  { id: 'lab', labelKey: 'lab', icon: FlaskConical },
  { id: 'works', labelKey: 'works', icon: FolderKanban },
  { id: 'notes', labelKey: 'notes', icon: NotebookPen },
  { id: 'approach', labelKey: 'approach', icon: UserRound },
  { id: 'contact', labelKey: 'contact', icon: Mail },
];

const LANGUAGE_OPTIONS: { code: Locale; label: string; nativeName: string }[] = [
  { code: 'en', label: 'EN', nativeName: 'English' },
  { code: 'uk', label: 'UA', nativeName: 'Українська' },
  { code: 'ru', label: 'RU', nativeName: 'Русский' },
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  isDark,
  locale,
  navCopy,
  projects,
  copy,
  onClose,
  onNavigateSection,
  onOpenCase,
  onToggleTheme,
  onChangeLocale,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<Element | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const items = useMemo<CommandItem[]>(() => {
    const sectionItems: CommandItem[] = SECTION_ITEMS.map((section) => ({
      id: `section-${section.id}`,
      group: 'sections',
      label: navCopy[section.labelKey],
      meta: copy.groups.sections,
      keywords: `${navCopy[section.labelKey]} ${section.id} section jump navigate`,
      icon: section.icon,
      run: () => onNavigateSection(section.id),
    }));

    const caseItems: CommandItem[] = projects.map((project) => ({
      id: `case-${project.id}`,
      group: 'cases',
      label: project.title,
      meta: `${project.index} · ${project.categoryLabel}`,
      keywords: `${project.title} ${project.subtitle} ${project.categoryLabel} case study project work`,
      icon: FolderOpen,
      run: () => onOpenCase(project.id),
    }));

    const actionItems: CommandItem[] = [
      {
        id: 'action-theme',
        group: 'actions',
        label: isDark ? copy.themeToLight : copy.themeToDark,
        meta: isDark ? 'Dark → Light' : 'Light → Dark',
        keywords: `theme appearance dark light mode ${copy.themeToDark} ${copy.themeToLight}`,
        icon: isDark ? Sun : Moon,
        run: onToggleTheme,
      },
      ...LANGUAGE_OPTIONS.map<CommandItem>((option) => ({
        id: `language-${option.code}`,
        group: 'actions',
        label: `${copy.languageLabel} · ${option.nativeName}`,
        meta: option.code === locale ? `${option.label} · Active` : option.label,
        keywords: `language locale ${option.nativeName} ${option.label} ${option.code}`,
        icon: Languages,
        run: () => onChangeLocale(option.code),
      })),
    ];

    return [...sectionItems, ...caseItems, ...actionItems];
  }, [
    copy.groups.sections,
    copy.languageLabel,
    copy.themeToDark,
    copy.themeToLight,
    isDark,
    locale,
    navCopy,
    onChangeLocale,
    onNavigateSection,
    onOpenCase,
    onToggleTheme,
    projects,
  ]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) => `${item.label} ${item.keywords}`.toLowerCase().includes(needle));
  }, [items, query]);

  const activeItem = filtered[activeIndex];

  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement;
    setQuery('');
    setActiveIndex(0);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      if (restoreFocusRef.current instanceof HTMLElement) {
        restoreFocusRef.current.focus();
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open || !activeItem) return;
    document
      .getElementById(`palette-option-${activeItem.id}`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeItem, open]);

  const runItem = (item: CommandItem) => {
    item.run();
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (filtered.length ? (index + 1) % filtered.length : 0));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) =>
        filtered.length ? (index - 1 + filtered.length) % filtered.length : 0
      );
      return;
    }
    if (event.key === 'Enter' && activeItem) {
      event.preventDefault();
      runItem(activeItem);
      return;
    }
    if (event.key === 'Tab' && panelRef.current) {
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'input, button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const groupLabels: Record<CommandGroup, string> = {
    sections: copy.groups.sections,
    cases: copy.groups.cases,
    actions: copy.groups.actions,
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="command-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
          className="fixed inset-0 z-[60] flex items-start justify-center bg-black/65 backdrop-blur-sm px-3 pt-[12vh] sm:pt-[16vh]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={copy.dialogLabel}
            data-testid="command-palette"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.18,
              ease: [0.16, 1, 0.3, 1],
            }}
            onKeyDown={handleKeyDown}
            className="relative w-full max-w-xl border border-[#101915]/25 dark:border-[#ECF4EF]/25 bg-[#F4F7F5] dark:bg-[#070C0A] text-[#0E1A15] dark:text-[#ECF4EF] shadow-2xl overflow-hidden"
          >
            <CornerNodes variant="mint-iris" />

            <div className="flex items-center gap-3 border-b border-[#101915]/14 dark:border-[#ECF4EF]/14 px-4 sm:px-5">
              <Search
                aria-hidden="true"
                className="w-4 h-4 shrink-0 text-[#147D5B] dark:text-[#6CE6BC]"
              />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-palette-listbox"
                aria-autocomplete="list"
                aria-activedescendant={
                  activeItem ? `palette-option-${activeItem.id}` : undefined
                }
                aria-label={copy.dialogLabel}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={copy.placeholder}
                data-testid="command-palette-input"
                autoComplete="off"
                spellCheck={false}
                className="w-full min-h-14 bg-transparent text-sm outline-none placeholder:text-[#0E1A15]/68 dark:placeholder:text-[#ECF4EF]/68 text-[#0E1A15] dark:text-[#ECF4EF]"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.closeAria}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-[#101915]/18 dark:border-[#ECF4EF]/18 bg-[#FAFDFB] dark:bg-[#0D1512] text-[#0E1A15] dark:text-[#ECF4EF] hover:border-[#147D5B] dark:hover:border-[#6CE6BC] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div
              id="command-palette-listbox"
              role="listbox"
              aria-label={copy.dialogLabel}
              className="max-h-[56vh] overflow-y-auto p-2 sm:p-3"
            >
              {filtered.length === 0 ? (
                <p
                  role="status"
                  className="px-3 py-8 text-center text-sm text-[#0E1A15]/72 dark:text-[#ECF4EF]/72"
                >
                  {copy.empty}
                </p>
              ) : (
                (['sections', 'cases', 'actions'] as const).map((group) => {
                  const groupItems = filtered.filter((item) => item.group === group);
                  if (groupItems.length === 0) return null;
                  return (
                    <div
                      key={group}
                      role="group"
                      aria-labelledby={`palette-group-${group}`}
                      className="py-1"
                    >
                      <div
                        id={`palette-group-${group}`}
                        className="px-3 py-2 font-mono-code text-[10px] uppercase tracking-[0.12em] text-[#0E1A15]/68 dark:text-[#ECF4EF]/68"
                      >
                        {groupLabels[group]}
                      </div>
                      {groupItems.map((item) => {
                        const optionIndex = filtered.indexOf(item);
                        const isActive = optionIndex === activeIndex;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            id={`palette-option-${item.id}`}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            tabIndex={-1}
                            onMouseEnter={() => setActiveIndex(optionIndex)}
                            onClick={() => runItem(item)}
                            className={`flex w-full min-h-11 items-center gap-3 px-3 py-2 text-left transition-colors cursor-pointer focus-visible:outline-none ${
                              isActive
                                ? 'bg-[#C5AEFF]/28 dark:bg-[#C5AEFF]/22'
                                : 'hover:bg-[#C5AEFF]/14 dark:hover:bg-[#C5AEFF]/10'
                            }`}
                          >
                            <Icon
                              aria-hidden="true"
                              className={`w-4 h-4 shrink-0 ${
                                item.group === 'cases'
                                  ? 'text-[#6746C4] dark:text-[#C5AEFF]'
                                  : 'text-[#147D5B] dark:text-[#6CE6BC]'
                              }`}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">
                                {item.label}
                              </span>
                              <span className="block truncate font-mono-code text-[10px] text-[#0E1A15]/68 dark:text-[#ECF4EF]/68">
                                {item.meta}
                              </span>
                            </span>
                            {isActive && (
                              <ArrowUpRight
                                aria-hidden="true"
                                className="w-3.5 h-3.5 shrink-0 text-[#147D5B] dark:text-[#6CE6BC]"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#101915]/14 dark:border-[#ECF4EF]/14 px-4 sm:px-5 py-3 font-mono-code text-[10px] text-[#0E1A15]/68 dark:text-[#ECF4EF]/68">
              <span>
                <kbd className="mr-1 border border-[#101915]/18 dark:border-[#ECF4EF]/18 px-1">
                  ↑
                </kbd>
                <kbd className="mr-1.5 border border-[#101915]/18 dark:border-[#ECF4EF]/18 px-1">
                  ↓
                </kbd>
                {copy.hints.navigate}
              </span>
              <span>
                <kbd className="mr-1.5 border border-[#101915]/18 dark:border-[#ECF4EF]/18 px-1">
                  ↵
                </kbd>
                {copy.hints.select}
              </span>
              <span>
                <kbd className="mr-1.5 border border-[#101915]/18 dark:border-[#ECF4EF]/18 px-1">
                  esc
                </kbd>
                {copy.hints.close}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
