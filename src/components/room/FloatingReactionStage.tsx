import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { FloatingReaction, ReactionType } from '../../types/overflow';

interface FloatingReactionStageProps {
  reactions: FloatingReaction[];
}

const PARTICLE_OFFSETS = [
  { x: -38, y: -30, size: 6, color: '#F3DC86' },
  { x: 34, y: -26, size: 5, color: '#D4AF37' },
  { x: -24, y: 20, size: 4, color: '#FFF7D6' },
  { x: 30, y: 16, size: 5, color: '#34D399' },
  { x: 0, y: -44, size: 6, color: '#F3DC86' },
  { x: -46, y: -4, size: 4, color: '#D4AF37' },
  { x: 42, y: -6, size: 4, color: '#FFF7D6' },
];

const SECONDARY_SPARKS: Record<ReactionType, [string, string]> = {
  Amen: ['✨', '🙏'],
  Hallelujah: ['🕊️', '✨'],
  Praise: ['✨', '👏'],
  Love: ['💛', '✨'],
  Prayer: ['🙏', '🔥'],
};

export const FloatingReactionStage: React.FC<FloatingReactionStageProps> = ({
  reactions,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="pointer-events-none absolute bottom-16 right-4 z-20 flex flex-col items-end gap-2 sm:right-6"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {reactions.map((r) => {
          const [sparkA, sparkB] = SECONDARY_SPARKS[r.type];
          return (
            <motion.div
              key={r.id}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 28, x: r.driftX * 0.4, scale: 0.6, rotate: r.tiltDeg }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : {
                      opacity: [0, 1, 1, 0],
                      y: [28, -14, -92, -148],
                      x: [r.driftX * 0.4, r.driftX, -r.driftX * 0.55, r.driftX * 0.25],
                      scale: [0.6, 1.1, 1, 0.9],
                      rotate: [r.tiltDeg, 0, -r.tiltDeg * 0.4, 0],
                    }
              }
              exit={{ opacity: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0.25 : 2.35,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative flex items-center"
            >
              {/* Radial Particle Burst */}
              {!prefersReducedMotion &&
                PARTICLE_OFFSETS.map((p, idx) => (
                  <motion.span
                    key={idx}
                    aria-hidden="true"
                    initial={{ opacity: 0.95, x: 0, y: 0, scale: 0.4 }}
                    animate={{
                      opacity: [0.95, 0.9, 0],
                      x: p.x,
                      y: p.y,
                      scale: [0.4, 1.2, 0.2],
                    }}
                    transition={{
                      x: { type: 'spring', stiffness: 150, damping: 13, delay: idx * 0.02 },
                      y: { type: 'spring', stiffness: 150, damping: 13, delay: idx * 0.02 },
                      opacity: { duration: 0.72, ease: 'easeOut', delay: idx * 0.02 },
                      scale: { duration: 0.72, ease: 'easeOut', delay: idx * 0.02 },
                    }}
                    className="pointer-events-none absolute left-4 top-1/2 rounded-full"
                    style={{
                      width: p.size,
                      height: p.size,
                      backgroundColor: p.color,
                      boxShadow: `0 0 8px ${p.color}`,
                    }}
                  />
                ))}

              {/* Dual Secondary Floating Spark Emojis */}
              {!prefersReducedMotion && (
                <>
                  <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
                    animate={{
                      opacity: [0, 1, 0],
                      x: r.driftX > 0 ? -28 : 26,
                      y: -38,
                      scale: [0.5, 1.1, 0.7],
                    }}
                    transition={{
                      x: { type: 'spring', stiffness: 180, damping: 16 },
                      y: { type: 'spring', stiffness: 180, damping: 16 },
                      opacity: { duration: 0.85, ease: 'easeOut' },
                      scale: { duration: 0.85, ease: 'easeOut' },
                    }}
                    className="pointer-events-none absolute left-2 top-0 text-xs"
                  >
                    {sparkA}
                  </motion.span>
                  <motion.span
                    aria-hidden="true"
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                    animate={{
                      opacity: [0, 0.95, 0],
                      x: r.driftX > 0 ? 22 : -22,
                      y: -26,
                      scale: [0.4, 0.95, 0.6],
                    }}
                    transition={{
                      x: { type: 'spring', stiffness: 160, damping: 15, delay: 0.08 },
                      y: { type: 'spring', stiffness: 160, damping: 15, delay: 0.08 },
                      opacity: { duration: 0.85, ease: 'easeOut', delay: 0.08 },
                      scale: { duration: 0.85, ease: 'easeOut', delay: 0.08 },
                    }}
                    className="pointer-events-none absolute right-2 top-0 text-[11px]"
                  >
                    {sparkB}
                  </motion.span>
                </>
              )}

              {/* Reaction Capsule */}
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#082D23]/92 px-3.5 py-1.5 text-xs font-medium text-[#F3DC86] shadow-xl backdrop-blur-md">
                <motion.span
                  initial={prefersReducedMotion ? false : { scale: 1.45 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 440, damping: 14 }}
                  className="text-base leading-none"
                >
                  {r.emoji}
                </motion.span>
                <span>
                  {r.type} · {r.senderName.split(' ')[0]}
                </span>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
