import React, { useEffect, useRef, useState } from 'react';
import { Check, Sliders, Sparkles, Mic2, Music, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { AcousticMode } from '../../types/overflow';

interface AudioEqualizerToggleProps {
  enabled: boolean;
  onToggleEnabled: () => void;
  mode: AcousticMode;
  onChangeMode: (mode: AcousticMode) => void;
  compact?: boolean;
}

export const ACOUSTIC_PRESETS: Record<
  AcousticMode,
  {
    label: string;
    subtitle: string;
    bands: [number, number, number, number, number]; // percentages 0-100 for 60Hz, 230Hz, 910Hz, 3.6kHz, 12kHz
    badge: string;
    icon: React.FC<{ className?: string }>;
  }
> = {
  speech: {
    label: 'Speech',
    subtitle: 'Vocal presence boost for prayer leaders & scripture reading',
    bands: [34, 48, 72, 90, 62],
    badge: '+3dB Vocal',
    icon: Mic2,
  },
  worship: {
    label: 'Worship',
    subtitle: 'Warm sanctuary bass and airy harmonic shimmer for choir & altar',
    bands: [84, 68, 56, 76, 88],
    badge: 'Full Range',
    icon: Music,
  },
  intercession: {
    label: 'Intercession',
    subtitle: 'Gentle midrange warmth with softened highs for extended watches',
    bands: [58, 78, 82, 52, 36],
    badge: 'Soft Sustain',
    icon: Flame,
  },
};

const BAND_LABELS = ['60Hz', '230Hz', '910Hz', '3.6k', '12k'];

export const AudioEqualizerToggle: React.FC<AudioEqualizerToggleProps> = ({
  enabled,
  onToggleEnabled,
  mode,
  onChangeMode,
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

  const currentPreset = ACOUSTIC_PRESETS[mode];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={`Audio equalizer (${enabled ? currentPreset.label : 'Off'})`}
        className={`inline-flex items-center gap-2 rounded-full border transition-colors whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[38px] px-2.5 py-1.5 text-[11px]' : 'min-h-[36px] px-3.5 py-1.5 text-xs'
        } ${
          enabled
            ? 'border-[#D4AF37]/50 bg-[#064735] text-white hover:border-[#D4AF37]'
            : 'border-white/15 bg-white/5 text-white/75 hover:bg-white/10'
        }`}
      >
        {/* Mini 3-bar EQ glyph */}
        <span className="flex h-3.5 items-end gap-0.5" aria-hidden="true">
          <motion.span
            className="w-0.5 rounded-full bg-[#F3DC86]"
            animate={{ height: enabled ? (mode === 'worship' ? 13 : 8) : 4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          />
          <motion.span
            className="w-0.5 rounded-full bg-[#F3DC86]"
            animate={{ height: enabled ? (mode === 'intercession' ? 14 : 11) : 4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          />
          <motion.span
            className="w-0.5 rounded-full bg-[#F3DC86]"
            animate={{ height: enabled ? (mode === 'speech' ? 14 : 9) : 4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          />
        </span>
        <span className="font-medium">
          {compact
            ? enabled
              ? currentPreset.label
              : 'EQ Off'
            : enabled
              ? `EQ · ${currentPreset.label}`
              : 'EQ · Off'}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            role="dialog"
            aria-label="Audio equalizer presets"
            className="fixed inset-x-3 top-16 z-50 rounded-2xl border border-[#D4AF37]/30 bg-[#082D23] p-4 text-white shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80"
          >
            {/* Header + Master Equalizer Toggle */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[#F3DC86]" />
                <div>
                  <p className="text-xs font-semibold text-white">Sanctuary Equalizer</p>
                  <p className="text-[11px] text-white/65">Acoustic listening profile</p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={onToggleEnabled}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                  enabled
                    ? 'border-[#D4AF37] bg-[#D4AF37]'
                    : 'border-white/20 bg-white/10'
                }`}
                aria-label="Toggle audio equalizer"
              >
                <motion.span
                  layout
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  className={`inline-block h-4 w-4 rounded-full shadow-sm ${
                    enabled ? 'translate-x-5.5 bg-[#082D23]' : 'translate-x-1 bg-white/80'
                  }`}
                />
              </button>
            </div>

            {/* Live 5-Band EQ Visualizer */}
            <div className="mt-3 rounded-xl border border-white/10 bg-[#051F18] p-3">
              <div className="flex items-center justify-between text-[11px] text-white/70 mb-2">
                <span className="inline-flex items-center gap-1 text-[#F3DC86] font-medium">
                  <Sparkles className="h-3 w-3" />
                  {enabled ? `${currentPreset.label} Curve` : 'Equalizer Bypassed'}
                </span>
                <span>{enabled ? currentPreset.badge : 'Flat 0dB'}</span>
              </div>

              <div className="grid grid-cols-5 gap-2 items-end h-14 pt-1">
                {currentPreset.bands.map((val, idx) => (
                  <div key={BAND_LABELS[idx]} className="flex flex-col items-center gap-1 h-full justify-end">
                    <div className="relative flex h-10 w-2.5 items-end overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className="w-full rounded-full bg-gradient-to-t from-[#D4AF37] to-[#F3DC86]"
                        animate={{
                          height: enabled ? `${val}%` : '45%',
                          opacity: enabled ? 1 : 0.35,
                        }}
                        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                      />
                    </div>
                    <span className="text-[9px] text-white/55 tabular-nums">
                      {BAND_LABELS[idx]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3 Acoustic Mode Presets */}
            <div className="mt-3 space-y-1.5">
              {(Object.keys(ACOUSTIC_PRESETS) as AcousticMode[]).map((presetKey) => {
                const preset = ACOUSTIC_PRESETS[presetKey];
                const Icon = preset.icon;
                const active = mode === presetKey;
                return (
                  <button
                    key={presetKey}
                    type="button"
                    onClick={() => {
                      onChangeMode(presetKey);
                      if (!enabled) onToggleEnabled();
                    }}
                    className={`flex w-full items-start justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      active && enabled
                        ? 'border-[#D4AF37] bg-[#064735]'
                        : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          active && enabled
                            ? 'bg-[#D4AF37] text-[#082D23]'
                            : 'bg-white/10 text-[#F3DC86]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-white">
                            {preset.label}
                          </span>
                          <span className="text-[10px] text-[#F3DC86]">{preset.badge}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-snug text-white/70">
                          {preset.subtitle}
                        </p>
                      </div>
                    </div>
                    {active && enabled && (
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#F3DC86]" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
