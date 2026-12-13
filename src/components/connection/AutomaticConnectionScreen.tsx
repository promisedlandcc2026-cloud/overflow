import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import { PlccLogo } from '../common/PlccLogo';
import { PLCC_ENDPOINTS } from '../../services/plccServices';
import type { KaLinkRoom } from '../../types/overflow';

interface AutomaticConnectionScreenProps {
  room: KaLinkRoom;
  simulateFailure?: boolean;
  onConnected: () => void;
  onCancelToHome: () => void;
}

const PROGRESS_STEPS = [
  'Verifying member room authorization',
  'Locating available overflow capacity',
  'Synchronizing live prayer audio & leadership stream',
];

export const AutomaticConnectionScreen: React.FC<AutomaticConnectionScreenProps> = ({
  room,
  simulateFailure = false,
  onConnected,
  onCancelToHome,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [attemptCount, setAttemptCount] = useState(1);

  useEffect(() => {
    setStepIndex(0);
    setHasError(false);

    const t1 = window.setTimeout(() => setStepIndex(1), 700);
    const t2 = window.setTimeout(() => setStepIndex(2), 1450);
    const t3 = window.setTimeout(() => {
      if (simulateFailure && attemptCount === 1) {
        setHasError(true);
      } else {
        onConnected();
      }
    }, 2300);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [attemptCount, simulateFailure, onConnected]);

  const handleRetry = () => {
    setAttemptCount((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#082D23] text-white flex flex-col justify-between px-4 py-8 sm:px-6">
      {/* Top quiet brand header */}
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between">
        <div className="flex items-center gap-3">
          <PlccLogo size={36} />
          <div>
            <p className="font-serif-heading text-base font-semibold text-white">
              PLCC Overflow
            </p>
            <p className="text-xs text-[#F3DC86]">Ka Link Extension</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancelToHome}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/85 hover:bg-white/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Rooms</span>
        </button>
      </div>

      {/* Central Connection Card */}
      <main className="mx-auto my-auto w-full max-w-xl py-10">
        <div className="rounded-3xl border border-[#D4AF37]/25 bg-[#F8F6F0] p-7 text-[#202923] shadow-2xl sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#064735]">
            {room.originalRoomName}
          </p>

          <h1 className="mt-2 font-serif-heading text-2xl font-semibold text-[#082D23] sm:text-3xl [text-wrap:balance]">
            Your prayer session is continuing.
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[#202923]/80 sm:text-base">
            The main room has reached capacity. We are connecting you to the same live session
            through PLCC Overflow.
          </p>

          {!hasError ? (
            <div className="mt-8 space-y-5">
              {/* Progress Bar */}
              <div className="overflow-hidden rounded-full bg-[#064735]/10 h-2">
                <div
                  className="h-full rounded-full bg-[#064735] transition-all duration-500 ease-out"
                  style={{ width: `${((stepIndex + 1) / PROGRESS_STEPS.length) * 100}%` }}
                />
              </div>

              {/* Automatic Routing Steps */}
              <div className="space-y-3" aria-live="polite">
                {PROGRESS_STEPS.map((label, idx) => {
                  const completed = idx < stepIndex;
                  const active = idx === stepIndex;
                  return (
                    <div
                      key={label}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                        active
                          ? 'border-[#064735]/30 bg-white font-medium text-[#082D23]'
                          : completed
                            ? 'border-[#064735]/15 bg-white/70 text-[#064735]'
                            : 'border-transparent bg-transparent text-[#202923]/50'
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#064735]" />
                      ) : active ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#D4AF37]" />
                      ) : (
                        <span className="h-4 w-4 shrink-0 rounded-full border border-[#064735]/25" />
                      )}
                      <span>{label}</span>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs text-[#202923]/65">
                Automatic assignment in progress — no manual overflow selection required.
              </p>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-amber-700/20 bg-white p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div>
                  <h2 className="font-serif-heading text-lg font-semibold text-[#082D23]">
                    Temporary Routing Delay
                  </h2>
                  <p className="mt-1 text-sm text-[#202923]/80">
                    We could not complete your automatic overflow handoff on the first attempt. Your
                    seat in the live session is ready—please retry below.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#064735] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#082D23]"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Retry Connection</span>
                </button>
                <a
                  href={PLCC_ENDPOINTS.kaLinkMain}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#064735]/20 bg-[#F8F6F0] px-4 py-2.5 text-sm font-medium text-[#082D23] hover:bg-white"
                >
                  <span>Return to Ka Link</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="mx-auto w-full max-w-2xl text-center text-xs text-white/60">
        Same Church. Same Prayer. More Room. · {room.totalSessionParticipants.toLocaleString()} total
        in session
      </footer>
    </div>
  );
};
