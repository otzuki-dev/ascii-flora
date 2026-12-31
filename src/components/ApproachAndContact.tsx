import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Copy, Plus, Send } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TranslationContent } from '../data/translations';
import { assetUrl } from '../utils/assetUrl';
import { validateContactBrief } from '../utils/portfolioLogic';
import {
  BotanicalDivider,
  HellenicFloralMark,
  OliveLaurelMark,
  ZeroGravityCard,
} from './ArchitecturalFrame';
import { DitheredMediaCanvas } from './DitheredMediaCanvas';

interface ApproachAndContactProps {
  isDark: boolean;
  approachCopy: TranslationContent['approachSection'];
  contactCopy: TranslationContent['contactSection'];
}

export const ApproachAndContact: React.FC<ApproachAndContactProps> = ({
  isDark,
  approachCopy,
  contactCopy,
}) => {
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [quoteIdx, setQuoteIdx] = useState<number>(0);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [scope, setScope] = useState('brand-web');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);

  const activeTestimonial =
    approachCopy.testimonials[quoteIdx % approachCopy.testimonials.length];
  const activeScopeLabel =
    contactCopy.form.scopes.find((s) => s.value === scope)?.label ?? scope;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('arshak@otzuki.design');
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateContactBrief(
      { name, email, scope, message },
      contactCopy.form.errors
    );
    if (!result.valid) {
      setErrors(result.errors as Record<string, string>);
      setSubmitted(false);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  return (
    <>
      {/* About, Practice Pillars & Client Feedback */}
      <section
        id="approach"
        className="relative scroll-mt-24 py-20 md:py-28 border-t border-[#101915]/12 dark:border-[#ECF4EF]/12"
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Designer Profile Column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-6"
            >
              <div className="flex items-center gap-2 font-mono-code text-xs text-[#147D5B] dark:text-[#6CE6BC]">
                <HellenicFloralMark className="w-4 h-4 text-[#6746C4] dark:text-[#C5AEFF]" />
                <span>{approachCopy.eyebrow}</span>
              </div>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl md:text-[2.35rem] font-semibold tracking-[-0.025em] leading-[1.08] text-[#0E1A15] dark:text-[#ECF4EF]">
                {approachCopy.title}
              </h2>
              <p className="text-sm md:text-[15px] text-[#0E1A15]/74 dark:text-[#ECF4EF]/74 leading-relaxed">
                {approachCopy.bio}
              </p>

              <ZeroGravityCard
                tiltMax={6}
                liftY={-7}
                accentTone="mint-iris"
                className="border border-[#6746C4]/25 dark:border-[#C5AEFF]/25 bg-[#FAFDFB]/95 dark:bg-[#0D1512]/95 p-5 flex items-center gap-5"
              >
                <div className="relative z-20 w-24 h-24 shrink-0 overflow-hidden bg-[#101C16] border border-[#101915]/20 dark:border-[#ECF4EF]/20">
                  <DitheredMediaCanvas
                    src={assetUrl('/src/assets/images/creator_studio_portrait_1796998666939.jpg')}
                    alt={approachCopy.portraitAlt}
                    isDark={isDark}
                    seed={9}
                    algorithm="atkinson"
                    mode="interactive-lens"
                  />
                </div>
                <div className="relative z-20 space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-serif-editorial text-base md:text-lg font-semibold tracking-[-0.02em] text-[#0E1A15] dark:text-[#ECF4EF]">
                      {approachCopy.authorName}
                    </p>
                    <HellenicFloralMark className="w-3.5 h-3.5 text-[#6746C4] dark:text-[#C5AEFF] shrink-0" />
                  </div>
                  <p className="text-xs text-[#0E1A15]/70 dark:text-[#ECF4EF]/70">
                    {approachCopy.roleLabel}
                  </p>
                  <p className="font-mono-code text-[11px] text-[#147D5B] dark:text-[#6CE6BC]">
                    {approachCopy.studioLabel}
                  </p>
                </div>
              </ZeroGravityCard>
            </motion.div>

            {/* Right Hairline FAQ Accordion */}
            <div className="lg:col-span-7 border-t border-[#101915]/18 dark:border-[#ECF4EF]/18">
              {approachCopy.questions.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="border-b border-[#101915]/18 dark:border-[#ECF4EF]/18"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-5 pr-2 flex items-center justify-between gap-6 text-left cursor-pointer group rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                    >
                      <span
                        className={`font-serif-editorial text-sm md:text-[1.06rem] font-semibold tracking-[-0.015em] transition-all duration-200 group-hover:translate-x-1.5 ${
                          isOpen
                            ? 'text-[#0E1A15] dark:text-[#ECF4EF]'
                            : 'text-[#0E1A15]/74 dark:text-[#ECF4EF]/74 group-hover:text-[#0E1A15] dark:group-hover:text-[#ECF4EF]'
                        }`}
                      >
                        {item.question}
                      </span>
                      <span
                        className={`btn-notched shrink-0 inline-flex items-center justify-center w-8 h-8 border border-[#101915]/15 dark:border-[#ECF4EF]/15 transition-transform duration-300 ${
                          isOpen
                            ? 'rotate-45 text-[#147D5B] dark:text-[#6CE6BC] border-[#6CE6BC]/60'
                            : 'text-[#0E1A15]/68 dark:text-[#ECF4EF]/68 group-hover:text-[#6746C4] dark:group-hover:text-[#C5AEFF]'
                        }`}
                      >
                        <Plus className="w-4 h-4" />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="pb-6 text-sm text-[#0E1A15]/72 dark:text-[#ECF4EF]/72 leading-relaxed max-w-2xl">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3 Approach Pillars + Client Perspective */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
            <div className="lg:col-span-7">
              <ZeroGravityCard
                tiltMax={3.5}
                liftY={-6}
                accentTone="mint-iris"
                className="h-full border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#FAFDFB]/95 dark:bg-[#0D1512]/95"
              >
                <div className="relative z-20 grid grid-cols-1 sm:grid-cols-3 h-full divide-y sm:divide-y-0 sm:divide-x divide-[#101915]/15 dark:divide-[#ECF4EF]/15">
                  {approachCopy.pillars.map((pillar, idx) => {
                    const isPurple = idx === 1;
                    return (
                      <div
                        key={pillar.index}
                        className={`p-6 space-y-3 transition-colors duration-200 border-t-2 ${
                          isPurple
                            ? 'border-t-[#6746C4] dark:border-t-[#C5AEFF] hover:bg-[#C5AEFF]/[0.07]'
                            : 'border-t-[#147D5B] dark:border-t-[#6CE6BC] hover:bg-[#6CE6BC]/[0.07]'
                        }`}
                      >
                        <span
                          className={`font-mono-code text-xs ${
                            isPurple
                              ? 'text-[#6746C4] dark:text-[#C5AEFF]'
                              : 'text-[#147D5B] dark:text-[#6CE6BC]'
                          }`}
                        >
                          {pillar.index}
                        </span>
                        <h3 className="font-serif-editorial text-base md:text-[1.15rem] font-semibold leading-[1.15] tracking-[-0.02em] text-[#0E1A15] dark:text-[#ECF4EF]">
                          {pillar.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#0E1A15]/70 dark:text-[#ECF4EF]/70 leading-relaxed">
                          {pillar.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </ZeroGravityCard>
            </div>

            <div className="lg:col-span-5">
              <ZeroGravityCard
                tiltMax={5}
                liftY={-7}
                accentTone="mint-iris"
                className="h-full border border-[#6746C4]/25 dark:border-[#C5AEFF]/25 bg-[#FAFDFB]/95 dark:bg-[#0D1512]/95 p-6 md:p-7 flex flex-col justify-between gap-6"
              >
                <div className="relative z-20 flex items-center justify-between gap-4">
                  <span className="inline-flex items-center gap-1.5 font-mono-code text-xs text-[#6746C4] dark:text-[#C5AEFF]">
                    <HellenicFloralMark className="w-3.5 h-3.5 text-[#147D5B] dark:text-[#6CE6BC]" />
                    <span>
                      {String(quoteIdx + 1).padStart(2, '0')} /{' '}
                      {String(approachCopy.testimonials.length).padStart(2, '0')} ·{' '}
                      {activeTestimonial.metric}
                    </span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setQuoteIdx(
                          (prev) =>
                            (prev - 1 + approachCopy.testimonials.length) %
                            approachCopy.testimonials.length
                        )
                      }
                      aria-label={approachCopy.prevQuoteAria}
                      className="btn-notched inline-flex items-center justify-center w-9 h-9 border border-[#101915]/20 dark:border-[#ECF4EF]/20 hover:border-[#147D5B] dark:hover:border-[#6CE6BC] text-[#0E1A15] dark:text-[#ECF4EF] transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setQuoteIdx((prev) => (prev + 1) % approachCopy.testimonials.length)
                      }
                      aria-label={approachCopy.nextQuoteAria}
                      className="btn-notched inline-flex items-center justify-center w-9 h-9 border border-[#101915]/20 dark:border-[#ECF4EF]/20 hover:border-[#6746C4] dark:hover:border-[#C5AEFF] text-[#0E1A15] dark:text-[#ECF4EF] transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.blockquote
                    key={activeTestimonial.author}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-20 space-y-4"
                  >
                    <p className="font-serif-editorial text-base md:text-[1.1rem] font-medium tracking-[-0.015em] text-[#0E1A15] dark:text-[#ECF4EF] leading-[1.35]">
                      “{activeTestimonial.quote}”
                    </p>
                    <footer className="text-xs text-[#0E1A15]/68 dark:text-[#ECF4EF]/68">
                      <strong className="font-semibold text-[#0E1A15] dark:text-[#ECF4EF]">
                        {activeTestimonial.author}
                      </strong>{' '}
                      · {activeTestimonial.role}
                    </footer>
                  </motion.blockquote>
                </AnimatePresence>
              </ZeroGravityCard>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-10 pt-4 pb-2">
        <BotanicalDivider tone="mint-iris" />
      </div>

      {/* Contact Section */}
      <section id="contact" className="scroll-mt-24 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-2 font-mono-code text-xs text-[#6746C4] dark:text-[#C5AEFF]">
                <HellenicFloralMark className="w-4 h-4 text-[#147D5B] dark:text-[#6CE6BC]" />
                <span>{contactCopy.eyebrow}</span>
              </div>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl md:text-[2.35rem] font-semibold tracking-[-0.025em] leading-[1.08] text-[#0E1A15] dark:text-[#ECF4EF]">
                {contactCopy.title}
              </h2>
              <p className="text-sm md:text-[15px] text-[#0E1A15]/74 dark:text-[#ECF4EF]/74 leading-relaxed max-w-md">
                {contactCopy.subtitle}
              </p>

              <div className="pt-4 space-y-3">
                <p className="text-xs text-[#147D5B] dark:text-[#6CE6BC] font-mono-code">
                  {contactCopy.directEmail}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono-code text-sm font-medium text-[#0E1A15] dark:text-[#ECF4EF]">
                    arshak@otzuki.design
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="btn-notched inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-11 border border-[#6746C4]/35 dark:border-[#C5AEFF]/35 bg-[#FAFDFB] dark:bg-[#0D1512] text-xs font-medium text-[#0E1A15] dark:text-[#ECF4EF] hover:border-[#147D5B] dark:hover:border-[#6CE6BC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#147D5B] dark:text-[#6CE6BC]" />
                        <span>{contactCopy.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{contactCopy.copyAddress}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="pt-3 flex items-center gap-2.5 text-xs text-[#0E1A15]/72 dark:text-[#ECF4EF]/72">
                  <OliveLaurelMark className="w-20 h-6 shrink-0" />
                  <span className="font-mono-code text-[#6746C4] dark:text-[#C5AEFF]">
                    {contactCopy.studioTag}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ZeroGravityCard
                tiltMax={2.8}
                liftY={-5}
                accentTone="mint-iris"
                className="border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#FAFDFB]/95 dark:bg-[#0D1512]/95"
              >
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="relative z-20 p-6 md:p-8"
                  data-testid="contact-brief-form"
                >
                  <div className="space-y-5">
                    {submitted ? (
                      <div
                        className="py-10 text-center space-y-4"
                        data-testid="contact-success-state"
                      >
                        <p className="font-mono-code text-xs text-[#147D5B] dark:text-[#6CE6BC]">
                          {contactCopy.form.successTag}
                        </p>
                        <h3 className="font-serif-editorial text-2xl font-medium text-[#0E1A15] dark:text-[#ECF4EF]">
                          {contactCopy.form.successTitle(name)}
                        </h3>
                        <p className="text-sm text-[#0E1A15]/72 dark:text-[#ECF4EF]/72 max-w-md mx-auto">
                          {contactCopy.form.successBody(activeScopeLabel, email)}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSubmitted(false);
                            setName('');
                            setEmail('');
                            setMessage('');
                          }}
                          className="btn-notched px-5 py-2.5 min-h-11 border border-[#101915]/20 dark:border-[#ECF4EF]/20 text-xs font-medium hover:border-[#6CE6BC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                        >
                          {contactCopy.form.sendAnother}
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="brief-name"
                              className="block text-xs font-medium text-[#0E1A15]/82 dark:text-[#ECF4EF]/82"
                            >
                              {contactCopy.form.nameLabel}
                            </label>
                            <input
                              id="brief-name"
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder={contactCopy.form.namePlaceholder}
                              className="w-full px-4 py-2.5 min-h-[44px] border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#F4F7F5] dark:bg-[#070C0A] text-sm text-[#0E1A15] dark:text-[#ECF4EF] focus:outline-none focus:ring-2 focus:ring-[#6CE6BC]"
                            />
                            {errors.name && (
                              <p className="text-xs text-[#6746C4] dark:text-[#C5AEFF]">
                                {errors.name}
                              </p>
                            )}
                          </div>

                          <div className="space-y-1.5">
                            <label
                              htmlFor="brief-email"
                              className="block text-xs font-medium text-[#0E1A15]/82 dark:text-[#ECF4EF]/82"
                            >
                              {contactCopy.form.emailLabel}
                            </label>
                            <input
                              id="brief-email"
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder={contactCopy.form.emailPlaceholder}
                              className="w-full px-4 py-2.5 min-h-[44px] border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#F4F7F5] dark:bg-[#070C0A] text-sm text-[#0E1A15] dark:text-[#ECF4EF] focus:outline-none focus:ring-2 focus:ring-[#6CE6BC]"
                            />
                            {errors.email && (
                              <p className="text-xs text-[#6746C4] dark:text-[#C5AEFF]">
                                {errors.email}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="brief-scope"
                            className="block text-xs font-medium text-[#0E1A15]/82 dark:text-[#ECF4EF]/82"
                          >
                            {contactCopy.form.scopeLabel}
                          </label>
                          <select
                            id="brief-scope"
                            value={scope}
                            onChange={(e) => setScope(e.target.value)}
                            className="w-full px-4 py-2.5 min-h-[44px] border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#F4F7F5] dark:bg-[#070C0A] text-sm text-[#0E1A15] dark:text-[#ECF4EF] focus:outline-none focus:ring-2 focus:ring-[#6CE6BC]"
                          >
                            {contactCopy.form.scopes.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          {errors.scope && (
                            <p className="text-xs text-[#6746C4] dark:text-[#C5AEFF]">
                              {errors.scope}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="brief-message"
                            className="block text-xs font-medium text-[#0E1A15]/82 dark:text-[#ECF4EF]/82"
                          >
                            {contactCopy.form.notesLabel}
                          </label>
                          <textarea
                            id="brief-message"
                            rows={4}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder={contactCopy.form.notesPlaceholder}
                            className="w-full px-4 py-3 border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#F4F7F5] dark:bg-[#070C0A] text-sm text-[#0E1A15] dark:text-[#ECF4EF] focus:outline-none focus:ring-2 focus:ring-[#C5AEFF]"
                          />
                          {errors.message && (
                            <p className="text-xs text-[#6746C4] dark:text-[#C5AEFF]">
                              {errors.message}
                            </p>
                          )}
                        </div>

                        <button
                          type="submit"
                          className="btn-notched font-display-arch inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] bg-[#C5AEFF] hover:bg-[#B294FF] text-[#140B2E] text-xs md:text-sm font-semibold tracking-[-0.01em] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CE6BC]"
                        >
                          <Send className="w-4 h-4" />
                          <span>{contactCopy.form.submitBtn}</span>
                        </button>
                      </>
                    )}
                  </div>
                </form>
              </ZeroGravityCard>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
