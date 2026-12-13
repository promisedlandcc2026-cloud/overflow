import React from 'react';
import { Check, Headphones, Radio, Subtitles, Volume2, X } from 'lucide-react';
import type { AudioOutputDevice } from '../../types/overflow';

interface AudioSettingsPopoverProps {
  open: boolean;
  onClose: () => void;
  devices: AudioOutputDevice[];
  selectedDeviceId: string;
  onSelectDevice: (deviceId: string) => void;
  volume: number;
  onChangeVolume: (val: number) => void;
  isAudioOnly: boolean;
  onToggleAudioOnly: () => void;
  captionsEnabled: boolean;
  onToggleCaptions: () => void;
}

export const AudioSettingsPopover: React.FC<AudioSettingsPopoverProps> = ({
  open,
  onClose,
  devices,
  selectedDeviceId,
  onSelectDevice,
  volume,
  onChangeVolume,
  isAudioOnly,
  onToggleAudioOnly,
  captionsEnabled,
  onToggleCaptions,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-settings-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-[#D4AF37]/25 bg-[#082D23] p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <Headphones className="h-5 w-5 text-[#F3DC86]" />
            <h2 id="audio-settings-title" className="font-serif-heading text-lg font-semibold">
              Audio &amp; Stream Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white"
            aria-label="Close audio settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Speaker Volume */}
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-white/85">
              <span className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-[#F3DC86]" />
                Speaker Output Volume
              </span>
              <span className="tabular-nums text-[#F3DC86]">{volume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              aria-label="Speaker output volume"
              className="mt-2.5 h-2 w-full cursor-pointer accent-[#D4AF37]"
            />
          </div>

          {/* Audio Output Device */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/65">
              Audio Output Device
            </p>
            <div className="mt-2 space-y-2">
              {devices.map((device) => {
                const selected = device.deviceId === selectedDeviceId;
                return (
                  <button
                    key={device.deviceId}
                    type="button"
                    onClick={() => onSelectDevice(device.deviceId)}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                      selected
                        ? 'border-[#D4AF37] bg-[#064735] text-white'
                        : 'border-white/10 bg-white/5 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <span>{device.label}</span>
                    {selected && <Check className="h-4 w-4 text-[#F3DC86]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode Toggles */}
          <div className="space-y-2.5 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onToggleAudioOnly}
              aria-pressed={isAudioOnly}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-left hover:bg-white/10"
            >
              <div className="flex items-center gap-2.5">
                <Radio className="h-4 w-4 text-[#F3DC86]" />
                <div>
                  <p className="text-xs font-medium text-white">Audio-Only Sanctuary Mode</p>
                  <p className="text-[11px] text-white/65">
                    Save bandwidth while keeping live audio active
                  </p>
                </div>
              </div>
              <span
                className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                  isAudioOnly ? 'bg-[#D4AF37] text-[#082D23]' : 'bg-white/10 text-white/75'
                }`}
              >
                {isAudioOnly ? 'On' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleCaptions}
              aria-pressed={captionsEnabled}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-left hover:bg-white/10"
            >
              <div className="flex items-center gap-2.5">
                <Subtitles className="h-4 w-4 text-[#F3DC86]" />
                <div>
                  <p className="text-xs font-medium text-white">Live Prayer Captions</p>
                  <p className="text-[11px] text-white/65">
                    Display real-time accessibility captions on stage
                  </p>
                </div>
              </div>
              <span
                className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                  captionsEnabled ? 'bg-[#D4AF37] text-[#082D23]' : 'bg-white/10 text-white/75'
                }`}
              >
                {captionsEnabled ? 'On' : 'Off'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
