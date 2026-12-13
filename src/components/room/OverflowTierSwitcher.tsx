import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Layers, Radio, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { OverflowAssignment, OverflowTierSummary } from '../../types/overflow';

interface OverflowTierSwitcherProps {
  currentAssignment: OverflowAssignment;
  tiers: OverflowTierSummary[];
  onSwitchTier: (tier: OverflowTierSummary) => void;
  compact?: boolean;
}

export const OverflowTierSwitcher: React.FC<OverflowTierSwitcherProps> = ({
  currentAssignment,
  tiers,
  onSwitchTier,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Switch overflow tier (current: ${currentAssignment.overflowDesignation})`}
        className={`inline-flex items-center gap-1.5 rounded-full border transition-colors whitespace-nowrap shrink-0 ${
          compact
            ? 'min-h-[34px] border-[#D4AF37]/45 bg-[#064735] px-2.5 py-1 text-[11px] font-semibold text-[#F3DC86] hover:border-[#D4AF37]'
            : 'min-h-[34px] border-[#D4AF37]/45 bg-[#064735] px-3 py-1 text-xs font-semibold text-[#F3DC86] hover:border-[#D4AF37]'
        }`}
      >
        <Layers className="h-3.5 w-3.5 shrink-0" />
        <span>{currentAssignment.overflowDesignation}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            role="dialog"
            aria-label="Active overflow tiers"
            className={`fixed inset-x-3 top-16 z-50 rounded-2xl border border-[#D4AF37]/30 bg-[#082D23] p-3.5 text-white shadow-2xl sm:absolute sm:inset-x-auto sm:top-full sm:mt-2 sm:w-80 ${
              compact ? 'sm:right-0' : 'sm:left-0'
            }`}
          >
            <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
              <div>
                <p className="text-xs font-semibold text-white">Active Overflow Tiers</p>
                <p className="text-[11px] text-white/65">
                  Jump between open tiers without leaving the live audio session
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#064735] px-2 py-0.5 text-[10px] font-medium text-[#F3DC86]">
                <Radio className="h-3 w-3" />
                Synced
              </span>
            </div>

            {tiers.length === 0 ? (
              <div className="mt-3 rounded-xl border border-white/10 bg-[#051F18] p-3 text-xs text-white/80">
                <p className="font-semibold text-[#F3DC86]">
                  {currentAssignment.overflowDesignation} Active
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-white/70">
                  Additional overflow tiers (Overflow 01, Overflow 02) activate automatically when
                  Main Room capacity reaches 10,000 participants.
                </p>
              </div>
            ) : (
              <div className="mt-2.5 space-y-2" role="listbox" aria-label="Overflow rooms">
                {tiers.map((tier) => {
                  const isCurrent = tier.overflowRoomId === currentAssignment.overflowRoomId;
                  const pct = Math.min(
                    100,
                    Math.round((tier.currentParticipants / Math.max(1, tier.capacityLimit)) * 100),
                  );
                  const canSelect = tier.isAcceptingMembers && !isCurrent;

                  return (
                    <button
                      key={tier.overflowRoomId}
                      type="button"
                      role="option"
                      aria-selected={isCurrent}
                      disabled={!tier.isAcceptingMembers && !isCurrent}
                      onClick={() => {
                        if (canSelect) {
                          onSwitchTier(tier);
                        }
                        setOpen(false);
                      }}
                      className={`w-full rounded-xl border p-2.5 text-left transition-colors ${
                        isCurrent
                          ? 'border-[#D4AF37] bg-[#064735]'
                          : tier.isAcceptingMembers
                            ? 'border-white/12 bg-[#051F18]/85 hover:border-[#D4AF37]/60 hover:bg-[#051F18]'
                            : 'cursor-not-allowed border-white/10 bg-[#051F18]/50 opacity-65'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xs font-semibold text-white truncate">
                            {tier.designation}
                          </span>
                          {isCurrent ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37] px-2 py-0.5 text-[10px] font-bold text-[#082D23]">
                              <Check className="h-3 w-3" />
                              Current
                            </span>
                          ) : tier.isAcceptingMembers ? (
                            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                              Open
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                              At Capacity
                            </span>
                          )}
                        </div>

                        <span className="inline-flex items-center gap-1 text-[11px] text-white/75 tabular-nums shrink-0">
                          <Users className="h-3 w-3 text-[#F3DC86]" />
                          {tier.currentParticipants.toLocaleString()} /{' '}
                          {tier.capacityLimit.toLocaleString()}
                        </span>
                      </div>

                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full ${
                            tier.isAcceptingMembers ? 'bg-[#D4AF37]' : 'bg-amber-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
