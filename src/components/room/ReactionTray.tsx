import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ReactionType } from '../../types/overflow';

export interface ReactionButtonDef {
  type: ReactionType;
  label: string;
  emoji: string;
}

export const REACTION_BUTTONS: ReactionButtonDef[] = [
  { type: 'Amen', label: 'Amen', emoji: '🙏' },
  { type: 'Hallelujah', label: 'Hallelujah', emoji: '🙌' },
  { type: 'Praise', label: 'Praise', emoji: '👏' },
  { type: 'Love', label: 'Love', emoji: '❤️' },
  { type: 'Prayer', label: 'Prayer', emoji: '🔥' },
];

interface TrayBurst {
  id: string;
  type: ReactionType;
  emoji: string;
}

const TRAY_PARTICLES = [
  { x: -24, y: -32, color: '#F3DC86', size: 5 },
  { x: 22, y: -34, color: '#D4AF37', size: 5 },
  { x: -32, y: -12, color: '#34D399', size: 4 },
  { x: 30, y: -14, color: '#FFF7D6', size: 4 },
  { x: 0, y: -42, color: '#F3DC86', size: 6 },
];

interface ReactionTrayProps {
  counts: Record<ReactionType, number>;
  onReact: (type: ReactionType, emoji: string) => void;
  compactMobile?: boolean;
}

export const ReactionTray: React.FC<ReactionTrayProps> = ({
  counts,
  onReact,
  compactMobile = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [bursts, setBursts] = useState<TrayBurst[]>([]);
  const [activeType, setActiveType] = useState<ReactionType | null>(null);

  const handlePress = (reaction: ReactionButtonDef) => {
    onReact(reaction.type, reaction.emoji);
    setActiveType(reaction.type);

    const burstId = `${reaction.type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setBursts((prev) => [...prev.slice(-8), { id: burstId, type: reaction.type, emoji: reaction.emoji }]);

    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 850);

    window.setTimeout(() => {
      setActiveType((prev) => (prev === reaction.type ? null : prev));
    }, 320);
  };

  return (
    <div
      className={
        compactMobile
          ? 'flex items-center gap-2 overflow-x-auto pb-1 pt-2'
          : 'inline-flex flex-wrap items-center gap-1.5 rounded-full border border-[#D4AF37]/25 bg-[#051F18]/75 p-1.5 shadow-lg backdrop-blur-md'
      }
      role="group"
      aria-label="Live prayer reaction tray"
    >
      {REACTION_BUTTONS.map((reaction) => {
        const isActive = activeType === reaction.type;
        const buttonBursts = bursts.filter((b) => b.type === reaction.type);

        return (
          <div key={reaction.type} className="relative shrink-0">
            {/* Local Tray Particle Burst + Rising Mini Emoji */}
            <AnimatePresence>
              {!prefersReducedMotion &&
                buttonBursts.map((burst) => (
                  <React.Fragment key={burst.id}>
                    {/* Expanding golden halo ring */}
                    <motion.span
                      aria-hidden="true"
                      initial={{ opacity: 0.75, scale: 0.8 }}
                      animate={{ opacity: 0, scale: 1.5 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#F3DC86]"
                    />

                    {/* Rising mini emoji launching straight from the tray */}
                    <motion.span
                      aria-hidden="true"
                      initial={{ opacity: 1, y: 0, scale: 0.85 }}
                      animate={{ opacity: 0, y: -46, scale: 1.35 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 16 }}
                      className="pointer-events-none absolute left-3 top-0 z-30 text-sm"
                    >
                      {burst.emoji}
                    </motion.span>

                    {/* Radial spark particles */}
                    {TRAY_PARTICLES.map((p, idx) => (
                      <motion.span
                        key={`${burst.id}-p-${idx}`}
                        aria-hidden="true"
                        initial={{ opacity: 1, x: 0, y: 0, scale: 0.5 }}
                        animate={{
                          opacity: [1, 0.9, 0],
                          x: p.x,
                          y: p.y,
                          scale: [0.5, 1.15, 0.15],
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                          x: { type: 'spring', stiffness: 200, damping: 15, delay: idx * 0.015 },
                          y: { type: 'spring', stiffness: 200, damping: 15, delay: idx * 0.015 },
                          opacity: { duration: 0.65, ease: 'easeOut', delay: idx * 0.015 },
                          scale: { duration: 0.65, ease: 'easeOut', delay: idx * 0.015 },
                        }}
                        className="pointer-events-none absolute left-1/2 top-1/2 z-30 rounded-full"
                        style={{
                          width: p.size,
                          height: p.size,
                          backgroundColor: p.color,
                          boxShadow: `0 0 6px ${p.color}`,
                        }}
                      />
                    ))}
                  </React.Fragment>
                ))}
            </AnimatePresence>

            <motion.button
              type="button"
              whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
              animate={
                isActive && !prefersReducedMotion
                  ? {
                      scale: 1.08,
                      transition: { type: 'spring', stiffness: 460, damping: 14 },
                    }
                  : {
                      scale: 1,
                      transition: { type: 'spring', stiffness: 460, damping: 18 },
                    }
              }
              onClick={() => handlePress(reaction)}
              className={`relative inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-[#D4AF37] bg-[#D4AF37]/25 text-[#F3DC86] shadow-[0_0_14px_rgba(212,175,55,0.3)]'
                  : 'border-white/15 bg-[#064735]/85 text-white hover:border-[#D4AF37]/60 hover:bg-[#064735]'
              }`}
            >
              <motion.span
                className="text-sm leading-none"
                aria-hidden="true"
                animate={
                  isActive && !prefersReducedMotion
                    ? { rotate: [0, -14, 12, 0], scale: [1, 1.25, 1] }
                    : { rotate: 0, scale: 1 }
                }
                transition={{ duration: 0.34, ease: 'easeInOut' }}
              >
                {reaction.emoji}
              </motion.span>
              <span>{reaction.label}</span>
              <span className="text-[11px] text-[#F3DC86]/90 tabular-nums">
                {counts[reaction.type].toLocaleString()}
              </span>
            </motion.button>
          </div>
        );
      })}
    </div>
  );
};
