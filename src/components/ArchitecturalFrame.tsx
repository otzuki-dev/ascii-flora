import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

export type FrameAccentTone = 'mint-iris' | 'rose-mint' | 'iris-ochre' | 'rose-iris';

interface CornerNodesProps {
  className?: string;
  variant?: FrameAccentTone;
}

const CORNER_PAIR_CLASSES: Record<FrameAccentTone, { first: string; second: string }> = {
  'mint-iris': {
    first:
      'border-[#147D5B] dark:border-[#6CE6BC] group-hover:border-[#6746C4] dark:group-hover:border-[#C5AEFF]',
    second:
      'border-[#6746C4] dark:border-[#C5AEFF] group-hover:border-[#B85A8A] dark:group-hover:border-[#F2B5D4]',
  },
  'rose-mint': {
    first:
      'border-[#B85A8A] dark:border-[#F2B5D4] group-hover:border-[#147D5B] dark:group-hover:border-[#6CE6BC]',
    second:
      'border-[#147D5B] dark:border-[#6CE6BC] group-hover:border-[#6746C4] dark:group-hover:border-[#C5AEFF]',
  },
  'iris-ochre': {
    first:
      'border-[#6746C4] dark:border-[#C5AEFF] group-hover:border-[#B47B38] dark:group-hover:border-[#E8C688]',
    second:
      'border-[#B47B38] dark:border-[#E8C688] group-hover:border-[#B85A8A] dark:group-hover:border-[#F2B5D4]',
  },
  'rose-iris': {
    first:
      'border-[#B85A8A] dark:border-[#F2B5D4] group-hover:border-[#6746C4] dark:group-hover:border-[#C5AEFF]',
    second:
      'border-[#6746C4] dark:border-[#C5AEFF] group-hover:border-[#147D5B] dark:group-hover:border-[#6CE6BC]',
  },
};

/**
 * Corner registration marks pinned accurately to all 4 outer corners of any `relative`
 * non-scrolling frame, tinted across Zelyonka Mint, Iris Purple, Rose Quartz & Ochre accents.
 */
export const CornerNodes: React.FC<CornerNodesProps> = ({
  className = '',
  variant = 'mint-iris',
}) => {
  const baseNode =
    'pointer-events-none absolute w-2 h-2 rotate-45 border bg-[#F4F7F5] dark:bg-[#070C0A] transition-transform duration-300 ease-out group-hover:rotate-[135deg] group-hover:scale-125';
  const palette = CORNER_PAIR_CLASSES[variant];

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-30 ${className}`}>
      <span className={`${baseNode} ${palette.first} top-0 left-0 -translate-x-1/2 -translate-y-1/2`} />
      <span className={`${baseNode} ${palette.second} top-0 right-0 translate-x-1/2 -translate-y-1/2`} />
      <span className={`${baseNode} ${palette.second} bottom-0 left-0 -translate-x-1/2 translate-y-1/2`} />
      <span className={`${baseNode} ${palette.first} bottom-0 right-0 translate-x-1/2 translate-y-1/2`} />
    </div>
  );
};

/**
 * Delicate 4-petal botanical cosmos rosette & Iris center mark.
 */
export const HellenicFloralMark: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M12 2C13.6 6.2 15.8 8.4 20 10C15.8 11.6 13.6 13.8 12 18C10.4 13.8 8.2 11.6 4 10C8.2 8.4 10.4 6.2 12 2Z"
      stroke="currentColor"
      strokeWidth="1.25"
    />
    <path
      d="M6.4 4.4C9.2 6.8 10.6 8.2 12 10C13.4 8.2 14.8 6.8 17.6 4.4M6.4 15.6C9.2 13.2 10.6 11.8 12 10C13.4 11.8 14.8 13.2 17.6 15.6"
      stroke="currentColor"
      strokeWidth="0.7"
      opacity="0.55"
    />
    <circle cx="12" cy="10" r="1.8" fill="#F2B5D4" stroke="currentColor" strokeWidth="0.95" />
  </svg>
);

/**
 * Original classical emblem preserved intact, accented with directional botanical
 * wild-iris blossoms and pendant rosebuds blooming cleanly along the branch tips.
 */
export const OliveLaurelMark: React.FC<{ className?: string }> = ({
  className = 'w-24 h-8',
}) => {
  const renderDirectionalIris = (cx: number, cy: number, side: -1 | 1) => (
    <g transform={`translate(${cx}, ${cy}) scale(${side * 0.82}, 0.82) rotate(-26)`}>
      {/* Sweeping slender outer petals */}
      <path
        d="M0 0 C1.6 -2.6 4.4 -3.8 6.8 -3.1 C5.3 -1.2 2.8 -0.2 0 0 Z"
        className="fill-[#6746C4]/22 dark:fill-[#C5AEFF]/24 stroke-[#6746C4] dark:stroke-[#C5AEFF]"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      <path
        d="M0 0 C1.6 2.6 4.4 3.8 6.8 3.1 C5.3 1.2 2.8 0.2 0 0 Z"
        className="fill-[#6746C4]/22 dark:fill-[#C5AEFF]/24 stroke-[#6746C4] dark:stroke-[#C5AEFF]"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      {/* Central pointed corolla petal */}
      <path
        d="M0.4 0 C2.6 -1.4 5.8 -1.5 8.1 0 C5.8 1.5 2.6 1.4 0.4 0 Z"
        className="fill-[#B85A8A]/20 dark:fill-[#F2B5D4]/26 stroke-[#6746C4] dark:stroke-[#C5AEFF]"
        strokeWidth="1.05"
        strokeLinejoin="round"
      />
      {/* Hairline calyx & glowing rose-quartz stamen */}
      <path
        d="M1.2 0 H4.5"
        className="stroke-[#147D5B] dark:stroke-[#6CE6BC]"
        strokeWidth="0.75"
        strokeLinecap="round"
      />
      <circle cx="4.8" cy="0" r="0.95" className="fill-[#F2B5D4]" />
    </g>
  );

  const renderPendantBud = (cx: number, cy: number, side: -1 | 1) => (
    <g transform={`translate(${cx}, ${cy}) scale(${side * 0.8}, 0.8) rotate(14)`}>
      {/* Two delicate outer bud petals */}
      <path
        d="M0 0 C1.5 -1.6 3.5 -2.1 5.0 -1.2 C3.8 -0.1 2.0 0.2 0 0 Z"
        className="fill-[#B85A8A]/26 dark:fill-[#F2B5D4]/30 stroke-[#B85A8A] dark:stroke-[#F2B5D4]"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <path
        d="M0 0 C1.4 1.6 3.4 2.2 4.9 1.4 C3.7 0.2 1.9 -0.1 0 0 Z"
        className="fill-[#B85A8A]/26 dark:fill-[#F2B5D4]/30 stroke-[#B85A8A] dark:stroke-[#F2B5D4]"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      {/* Inner closed petal & mint sepal */}
      <path
        d="M0.6 0 C2.0 -0.8 4.0 -0.8 5.5 0 C4.0 0.8 2.0 0.8 0.6 0 Z"
        className="fill-[#C5AEFF]/30 stroke-[#B85A8A] dark:stroke-[#F2B5D4]"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <circle cx="0.2" cy="0" r="0.85" className="fill-[#147D5B] dark:fill-[#6CE6BC]" />
    </g>
  );

  return (
    <svg viewBox="-12 -6 88 32" fill="none" aria-hidden="true" className={className}>
      {/* Left & Right Mint Sprigs spaced cleanly with ~1.5px breathing room from the diamond tips */}
      <path
        d="M18.8 10C13 10 7 8 1.5 5M14.5 10C11.8 6.8 8.3 5.4 5.2 5.7M10.8 9.5C8 12.2 5.1 13 2.4 12.2"
        className="stroke-[#147D5B] dark:stroke-[#6CE6BC]"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M45.2 10C51 10 57 8 62.5 5M49.5 10C52.2 6.8 55.7 5.4 58.8 5.7M53.2 9.5C56 12.2 58.9 13 61.6 12.2"
        className="stroke-[#147D5B] dark:stroke-[#6CE6BC]"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Directional Wild-Iris Blossoms & Pendant Rosebuds on Outer Branch Tips */}
      {renderDirectionalIris(1.3, 4.9, -1)}
      {renderPendantBud(2.3, 12.2, -1)}
      {renderDirectionalIris(62.7, 4.9, 1)}
      {renderPendantBud(61.7, 12.2, 1)}

      {/* Balanced Prominent 4-Point Diamond Star & Center Gem */}
      <path
        d="M32 0.8C33.9 6.7 36.1 8.8 42.2 10C36.1 11.2 33.9 13.3 32 19.2C30.1 13.3 27.9 11.2 21.8 10C27.9 8.8 30.1 6.7 32 0.8Z"
        className="fill-[#6746C4]/10 dark:fill-[#C5AEFF]/12 stroke-[#6746C4] dark:stroke-[#C5AEFF]"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle
        cx="32"
        cy="10"
        r="2"
        className="fill-[#F2B5D4] stroke-[#6746C4] dark:stroke-[#C5AEFF]"
        strokeWidth="0.95"
      />
    </svg>
  );
};

/**
 * Architectural hairline divider with classical Greek Meander key-fret motif, olive laurel & cosmos rosette.
 */
export const BotanicalDivider: React.FC<{
  className?: string;
  tone?: 'mint-iris' | 'rose-mint' | 'iris-ochre';
}> = ({ className = '', tone = 'mint-iris' }) => {
  const leftLine =
    tone === 'rose-mint'
      ? 'from-transparent via-[#B85A8A]/35 dark:via-[#F2B5D4]/38 to-[#147D5B]/45 dark:to-[#6CE6BC]/45'
      : tone === 'iris-ochre'
      ? 'from-transparent via-[#6746C4]/35 dark:via-[#C5AEFF]/38 to-[#B47B38]/45 dark:to-[#E8C688]/45'
      : 'from-transparent via-[#147D5B]/35 dark:via-[#6CE6BC]/35 to-[#6746C4]/45 dark:to-[#C5AEFF]/45';
  const rightLine =
    tone === 'rose-mint'
      ? 'from-[#147D5B]/45 dark:from-[#6CE6BC]/45 via-[#C5AEFF]/35 to-transparent'
      : tone === 'iris-ochre'
      ? 'from-[#B47B38]/45 dark:from-[#E8C688]/45 via-[#F2B5D4]/35 to-transparent'
      : 'from-[#6746C4]/45 dark:from-[#C5AEFF]/45 via-[#F2B5D4]/35 to-transparent';
  const fretTone =
    tone === 'rose-mint'
      ? 'text-[#B85A8A]/65 dark:text-[#F2B5D4]/65'
      : tone === 'iris-ochre'
      ? 'text-[#B47B38]/65 dark:text-[#E8C688]/65'
      : 'text-[#6746C4]/65 dark:text-[#C5AEFF]/65';

  return (
    <div
      aria-hidden="true"
      className={`w-full flex items-center gap-3 pointer-events-none select-none ${className}`}
    >
      <div className={`h-[1px] flex-1 bg-gradient-to-r ${leftLine}`} />
      <svg
        viewBox="0 0 36 12"
        fill="none"
        className={`w-8 h-3 ${fretTone} shrink-0 hidden sm:block`}
      >
        <path
          d="M1 10H9V2H3V6H6M13 10H21V2H15V6H18M25 10H33V2H27V6H30"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="square"
        />
      </svg>
      <OliveLaurelMark className="w-24 h-8 shrink-0" />
      <svg
        viewBox="0 0 36 12"
        fill="none"
        className={`w-8 h-3 ${fretTone} shrink-0 hidden sm:block`}
      >
        <path
          d="M35 10H27V2H33V6H30M23 10H15V2H21V6H18M11 10H3V2H9V6H6"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="square"
        />
      </svg>
      <div className={`h-[1px] flex-1 bg-gradient-to-r ${rightLine}`} />
    </div>
  );
};

interface ZeroGravityCardProps {
  children: React.ReactNode;
  className?: string;
  tiltMax?: number;
  liftY?: number;
  withCorners?: boolean;
  ambientGlow?: boolean;
  accentTone?: FrameAccentTone;
}

const HOVER_GLOW_COLORS: Record<FrameAccentTone, { c1: string; c2: string; sheen: string; shadow: string }> = {
  'mint-iris': {
    c1: 'rgba(197, 174, 255, 0.11)',
    c2: 'rgba(108, 230, 188, 0.08)',
    sheen: 'border-[#6746C4]/55 dark:border-[#C5AEFF]/65',
    shadow: 'shadow-[0_24px_52px_-16px_rgba(197,174,255,0.28),0_12px_32px_-12px_rgba(108,230,188,0.22)]',
  },
  'rose-mint': {
    c1: 'rgba(242, 181, 212, 0.12)',
    c2: 'rgba(108, 230, 188, 0.08)',
    sheen: 'border-[#B85A8A]/55 dark:border-[#F2B5D4]/65',
    shadow: 'shadow-[0_24px_52px_-16px_rgba(242,181,212,0.28),0_12px_32px_-12px_rgba(108,230,188,0.20)]',
  },
  'iris-ochre': {
    c1: 'rgba(232, 198, 136, 0.12)',
    c2: 'rgba(197, 174, 255, 0.08)',
    sheen: 'border-[#B47B38]/55 dark:border-[#E8C688]/65',
    shadow: 'shadow-[0_24px_52px_-16px_rgba(232,198,136,0.26),0_12px_32px_-12px_rgba(197,174,255,0.20)]',
  },
  'rose-iris': {
    c1: 'rgba(242, 181, 212, 0.12)',
    c2: 'rgba(197, 174, 255, 0.09)',
    sheen: 'border-[#B85A8A]/55 dark:border-[#F2B5D4]/65',
    shadow: 'shadow-[0_24px_52px_-16px_rgba(242,181,212,0.28),0_12px_32px_-12px_rgba(197,174,255,0.24)]',
  },
};

/**
 * Weightless Zero-Gravity Hover Physics Frame:
 * Smooth spring 3D tilt, buoyant vertical lift, cursor-tracked pastel prism aura, and corner marks.
 */
export const ZeroGravityCard: React.FC<ZeroGravityCardProps> = ({
  children,
  className = '',
  tiltMax = 5.5,
  liftY = -8,
  withCorners = true,
  ambientGlow = true,
  accentTone = 'mint-iris',
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springCfg = { stiffness: 210, damping: 22, mass: 0.7 };
  const smoothX = useSpring(mouseX, springCfg);
  const smoothY = useSpring(mouseY, springCfg);

  const rotateX = useTransform(smoothY, [0, 1], [tiltMax, -tiltMax]);
  const rotateY = useTransform(smoothX, [0, 1], [-tiltMax, tiltMax]);
  const spotX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const spotY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    mouseX.set(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    mouseY.set(Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)));
  };

  const handlePointerLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const toneTokens = HOVER_GLOW_COLORS[accentTone];

  return (
    <div style={{ perspective: '1150px' }} className="relative h-full">
      <motion.div
        ref={cardRef}
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX,
          rotateY,
        }}
        whileHover={{
          y: liftY,
          scale: 1.012,
        }}
        transition={{ type: 'spring', stiffness: 240, damping: 20 }}
        className={`relative group will-change-transform transition-shadow duration-300 ${
          hovered ? toneTokens.shadow : ''
        } ${className}`}
      >
        {withCorners && <CornerNodes variant={accentTone} />}

        {/* Subtle Localized Pastel Prism Hover Aura */}
        {ambientGlow && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-300"
            style={{
              opacity: hovered ? 1 : 0,
              background: useTransform(
                [spotX, spotY],
                ([x, y]) =>
                  `radial-gradient(210px circle at ${x} ${y}, ${toneTokens.c1}, ${toneTokens.c2} 44%, transparent 72%)`
              ),
            }}
          />
        )}

        {/* Holographic Edge Sheen on Hover */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 border transition-opacity duration-300 ${
            hovered ? 'opacity-100' : 'opacity-0'
          } ${toneTokens.sheen}`}
        />

        {children}
      </motion.div>
    </div>
  );
};
