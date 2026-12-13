import React, { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Radio, VolumeX } from 'lucide-react';
import type { AcousticMode } from '../../types/overflow';

interface FullSpectrumVisualizerProps {
  isPlaying: boolean;
  isMuted?: boolean;
  volume?: number;
  equalizerEnabled: boolean;
  acousticMode: AcousticMode;
  variant: 'header' | 'stage';
  overlay?: boolean;
}

const STAGE_BAND_COUNT = 32;
const HEADER_BAND_COUNT = 24;

const STAGE_FREQ_LABELS = ['32Hz', '64Hz', '125Hz', '250Hz', '500Hz', '1kHz', '2kHz', '4kHz', '8kHz', '16kHz'];

function getBandShape(index: number, total: number, mode: AcousticMode, eqEnabled: boolean): number {
  const pos = index / Math.max(1, total - 1); // 0 = 32Hz, 1 = 16kHz
  if (!eqEnabled) {
    // Natural flat sanctuary curve
    return 0.56 + 0.14 * Math.sin(pos * Math.PI);
  }
  if (mode === 'worship') {
    // Rich sub-bass + airy upper harmonic shimmer
    const bass = Math.exp(-Math.pow((pos - 0.12) / 0.18, 2)) * 0.36;
    const body = Math.exp(-Math.pow((pos - 0.45) / 0.25, 2)) * 0.24;
    const shimmer = Math.exp(-Math.pow((pos - 0.84) / 0.16, 2)) * 0.34;
    return Math.min(1, 0.38 + bass + body + shimmer);
  }
  if (mode === 'speech') {
    // Crisp vocal intelligibility (300Hz - 4kHz)
    const vocal = Math.exp(-Math.pow((pos - 0.54) / 0.22, 2)) * 0.52;
    return Math.min(1, 0.28 + vocal);
  }
  // Intercession: gentle warm sustain
  const warmth = Math.exp(-Math.pow((pos - 0.36) / 0.28, 2)) * 0.36;
  return Math.min(1, 0.32 + warmth);
}

export const FullSpectrumVisualizer: React.FC<FullSpectrumVisualizerProps> = ({
  isPlaying,
  isMuted = false,
  volume = 82,
  equalizerEnabled,
  acousticMode,
  variant,
  overlay = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const bandCount = variant === 'header' ? HEADER_BAND_COUNT : STAGE_BAND_COUNT;
  const activeAudio = isPlaying && !isMuted && volume > 0;
  const gainScale = Math.max(0.35, Math.min(1, volume / 100));

  const baseline = useMemo(
    () =>
      Array.from({ length: bandCount }, (_, idx) => {
        const shape = getBandShape(idx, bandCount, acousticMode, equalizerEnabled);
        return Math.round(shape * 74 * gainScale);
      }),
    [bandCount, acousticMode, equalizerEnabled, gainScale],
  );

  const [tick, setTick] = useState(0);
  const [peaks, setPeaks] = useState<number[]>(baseline);

  useEffect(() => {
    if (!activeAudio || prefersReducedMotion) {
      setPeaks(baseline);
      return;
    }

    const timer = window.setInterval(() => {
      setTick((prev) => prev + 1);
    }, 115);

    return () => window.clearInterval(timer);
  }, [activeAudio, prefersReducedMotion, baseline]);

  const levels = useMemo(() => {
    if (!activeAudio) {
      return Array.from({ length: bandCount }, () => (variant === 'header' ? 14 : 10));
    }
    if (prefersReducedMotion) {
      return baseline;
    }
    return Array.from({ length: bandCount }, (_, idx) => {
      const shape = getBandShape(idx, bandCount, acousticMode, equalizerEnabled);
      const waveA = Math.sin(tick * 0.42 + idx * 0.48) * 0.22;
      const waveB = Math.cos(tick * 0.27 - idx * 0.72) * 0.16;
      const harmonic = ((tick + idx * 3) % 7 === 0 ? 0.12 : 0);
      const raw = (shape * 0.76 + waveA + waveB + harmonic) * 100 * gainScale;
      return Math.max(12, Math.min(98, Math.round(raw)));
    });
  }, [activeAudio, prefersReducedMotion, bandCount, variant, baseline, acousticMode, equalizerEnabled, tick, gainScale]);

  useEffect(() => {
    if (!activeAudio) {
      setPeaks(Array.from({ length: bandCount }, () => (variant === 'header' ? 14 : 10)));
      return;
    }
    setPeaks((prev) =>
      levels.map((val, idx) => {
        const oldPeak = prev[idx] ?? val;
        return val >= oldPeak ? val : Math.max(val, oldPeak - 3);
      }),
    );
  }, [levels, activeAudio, bandCount, variant]);

  const presetLabel = !equalizerEnabled
    ? 'Flat Reference'
    : acousticMode === 'worship'
      ? 'Worship Full-Range'
      : acousticMode === 'speech'
        ? 'Vocal Presence'
        : 'Intercession Sustain';

  if (variant === 'header') {
    return (
      <div
        className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#051F18]/90 px-3 py-2 sm:px-6"
        aria-label="Live header full frequency spectrum monitor"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-flex h-2 w-2 shrink-0 rounded-full ${
              activeAudio ? 'bg-emerald-400' : 'bg-amber-400/70'
            }`}
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#F3DC86] truncate">
              Full Spectrum · {presetLabel}
            </p>
            <p className="hidden sm:block text-[10px] text-white/60 truncate">
              {activeAudio
                ? '48kHz Hi-Fi Worship Stream · 32Hz – 16kHz'
                : isMuted
                  ? 'Speaker muted locally · Stream synchronized'
                  : 'Audio stream paused locally'}
            </p>
          </div>
        </div>

        {/* 24-band live frequency bar strip */}
        <div
          className="flex h-7 flex-1 max-w-md items-end justify-end gap-[3px]"
          aria-hidden="true"
        >
          {levels.map((level, idx) => (
            <div key={idx} className="relative flex h-full w-1.5 items-end rounded-full bg-white/8">
              <div
                className={`w-full rounded-full transition-[height] duration-100 ${
                  activeAudio
                    ? idx > bandCount * 0.72
                      ? 'bg-gradient-to-t from-[#D4AF37] to-[#FFF2B2]'
                      : 'bg-gradient-to-t from-emerald-500 via-[#D4AF37] to-[#F3DC86]'
                    : 'bg-white/25'
                }`}
                style={{ height: `${level}%` }}
              />
              {activeAudio && (
                <span
                  className="absolute inset-x-0 h-[2px] rounded-full bg-[#FFF7D6]/90 transition-[bottom] duration-100"
                  style={{ bottom: `${Math.min(96, peaks[idx] ?? level)}%` }}
                />
              )}
            </div>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium text-white/80 tabular-nums shrink-0">
          {activeAudio ? (
            <>
              <Radio className="h-3 w-3 text-[#F3DC86]" />
              <span>32Hz–16kHz</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3 w-3 text-amber-300" />
              <span>{isMuted ? 'Muted' : 'Paused'}</span>
            </>
          )}
        </div>
      </div>
    );
  }

  // Stage Variant (32-band analyzer for audio-only or sanctuary video overlay)
  return (
    <div
      className={
        overlay
          ? 'rounded-2xl border border-[#D4AF37]/25 bg-[#051F18]/80 px-3.5 py-2.5 backdrop-blur-md shadow-lg'
          : 'w-full max-w-xl rounded-2xl border border-[#D4AF37]/25 bg-[#051F18]/80 px-4 py-3.5 backdrop-blur-sm'
      }
      aria-label="32-band full frequency spectrum analyzer"
    >
      <div className="mb-2 flex items-center justify-between gap-2 text-[10px]">
        <span className="font-semibold tracking-wide text-[#F3DC86] uppercase">
          Full Frequency Spectrum · {presetLabel}
        </span>
        <span className="text-white/65 tabular-nums">
          {activeAudio ? '48kHz Worship Stream' : isMuted ? 'Muted' : 'Paused'}
        </span>
      </div>

      {/* 32-Band Vertical Bars + Peak Caps */}
      <div className={`flex items-end justify-between gap-1 ${overlay ? 'h-14 sm:h-16' : 'h-20 sm:h-24'}`}>
        {levels.map((level, idx) => (
          <div key={idx} className="relative flex h-full flex-1 items-end rounded-t-sm bg-white/5">
            <div
              className={`w-full rounded-t-sm transition-[height] duration-100 ${
                activeAudio
                  ? 'bg-gradient-to-t from-[#0D7A5B] via-[#D4AF37] to-[#FFF2B2]'
                  : 'bg-white/20'
              }`}
              style={{ height: `${level}%` }}
            />
            {activeAudio && (
              <span
                className="absolute inset-x-0 h-[2px] rounded-full bg-[#FFFCE8] transition-[bottom] duration-100"
                style={{ bottom: `${Math.min(97, peaks[idx] ?? level)}%` }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Frequency Axis Labels */}
      <div className="mt-1.5 flex items-center justify-between text-[9px] text-white/50 tabular-nums">
        {STAGE_FREQ_LABELS.map((freq, idx) => (
          <span key={freq} className={idx % 2 === 1 ? 'hidden sm:inline' : ''}>
            {freq}
          </span>
        ))}
      </div>
    </div>
  );
};
