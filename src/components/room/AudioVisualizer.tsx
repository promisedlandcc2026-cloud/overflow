import React from 'react';
import { Mic, Headphones } from 'lucide-react';
import { FullSpectrumVisualizer } from './FullSpectrumVisualizer';
import type { AcousticMode, SpeakerInfo } from '../../types/overflow';

interface AudioVisualizerProps {
  speaker: SpeakerInfo;
  isPlaying: boolean;
  isMuted?: boolean;
  volume?: number;
  roomLabel: string;
  equalizerEnabled?: boolean;
  acousticMode?: AcousticMode;
  fullSpectrumMode?: boolean;
}

const BAR_HEIGHTS = [36, 58, 84, 62, 95, 74, 48, 88, 66, 92, 54, 78, 42, 68, 86, 50, 72, 40];

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  speaker,
  isPlaying,
  isMuted = false,
  volume = 82,
  roomLabel,
  equalizerEnabled = true,
  acousticMode = 'speech',
  fullSpectrumMode = false,
}) => {
  const modeFactor = (idx: number): number => {
    if (!equalizerEnabled) return 1;
    if (acousticMode === 'speech') {
      // Accentuate midrange vocal presence bars
      return idx >= 5 && idx <= 13 ? 1.15 : 0.85;
    }
    if (acousticMode === 'worship') {
      // Full sanctuary bass + upper shimmer
      return idx < 5 || idx > 13 ? 1.15 : 0.95;
    }
    // Intercession: gentle, even sustain
    return 0.82;
  };

  const modeLabel =
    acousticMode === 'speech'
      ? 'Speech EQ'
      : acousticMode === 'worship'
        ? 'Worship EQ'
        : 'Intercession EQ';

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#064735] via-[#082D23] to-[#051F18] px-6 py-8 text-center text-white">
      {/* Subtle golden sanctuary aura */}
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(212, 175, 55, 0.28), transparent 62%)',
        }}
      />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center">
        {/* Speaker Portrait / Initials Emblem */}
        <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#D4AF37]/80 bg-[#082D23] text-2xl font-serif-heading font-semibold text-[#F3DC86] shadow-lg sm:h-24 sm:w-24">
          {speaker.avatarInitials}
          <span
            className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#082D23] bg-[#D4AF37] text-[#082D23]"
            title={speaker.isSpeaking ? 'Speaking live' : 'Audio connected'}
          >
            {speaker.isSpeaking ? (
              <Mic className="h-3.5 w-3.5" />
            ) : (
              <Headphones className="h-3.5 w-3.5" />
            )}
          </span>
        </div>

        <p className="mt-4 font-serif-heading text-xl font-semibold text-white sm:text-2xl">
          {speaker.name}
        </p>
        <p className="mt-0.5 text-xs text-[#F3DC86] sm:text-sm">{speaker.title}</p>

        {/* Either Full 32-Band Spectrum Mode or Compact Vocal Bars */}
        {fullSpectrumMode ? (
          <div className="mt-5 w-full">
            <FullSpectrumVisualizer
              variant="stage"
              isPlaying={isPlaying}
              isMuted={isMuted}
              volume={volume}
              equalizerEnabled={equalizerEnabled}
              acousticMode={acousticMode}
            />
          </div>
        ) : (
          <div
            className="mt-6 flex h-12 items-end justify-center gap-1.5"
            aria-label={isPlaying ? 'Live prayer audio active' : 'Audio paused'}
          >
            {BAR_HEIGHTS.map((height, idx) => {
              const scaledHeight = Math.min(100, Math.round(height * modeFactor(idx)));
              return (
                <span
                  key={idx}
                  className={`w-1.5 rounded-full bg-gradient-to-t from-[#D4AF37] to-[#F3DC86] transition-all ${
                    isPlaying && !isMuted ? 'animate-audio-bar opacity-95' : 'opacity-30'
                  }`}
                  style={{
                    height: `${isPlaying && !isMuted ? scaledHeight : 22}%`,
                    animationDelay: `${(idx % 6) * 0.14}s`,
                  }}
                />
              );
            })}
          </div>
        )}

        <p className="mt-4 text-xs text-white/75">
          {isPlaying && !isMuted
            ? `Synchronized Audio-Only Mode · ${roomLabel}${equalizerEnabled ? ` · ${modeLabel}` : ''}`
            : isMuted
              ? 'Speaker audio muted locally'
              : 'Audio stream paused locally'}
        </p>
      </div>
    </div>
  );
};
