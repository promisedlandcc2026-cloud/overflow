import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Headphones,
  Loader2,
  Radio,
  RefreshCw,
  ShieldAlert,
  WifiOff,
} from 'lucide-react';
import { PlccLogo } from '../common/PlccLogo';
import { PLCC_ENDPOINTS } from '../../services/plccServices';
import type { KaLinkRoom, RecoveryViewState } from '../../types/overflow';

interface SessionStateScreenProps {
  state: RecoveryViewState;
  room: KaLinkRoom;
  onRetryConnection: () => void;
  onReturnHome: () => void;
}

const STATE_DETAILS: Record<
  RecoveryViewState,
  {
    title: string;
    subtitle: string;
    primaryLabel: string;
    showRetry: boolean;
    icon: React.FC<{ className?: string }>;
    tone: 'emerald' | 'amber' | 'neutral';
  }
> = {
  reconnecting: {
    title: 'Reconnecting to your prayer session',
    subtitle:
      'Your network briefly paused. We are restoring your synchronized PLCC Overflow connection now.',
    primaryLabel: 'Reconnect Now',
    showRetry: true,
    icon: Loader2,
    tone: 'emerald',
  },
  connection_interrupted: {
    title: 'Connection interrupted',
    subtitle:
      'We lost connection to the live overflow stream. Check your internet connection and retry to rejoin the same session.',
    primaryLabel: 'Retry Connection',
    showRetry: true,
    icon: WifiOff,
    tone: 'amber',
  },
  waiting_for_host: {
    title: 'Waiting for the prayer leader',
    subtitle:
      'The Ka Link prayer room has not started yet or is preparing the main sanctuary broadcast. You will be connected automatically once the host begins.',
    primaryLabel: 'Check Session Status',
    showRetry: true,
    icon: Clock,
    tone: 'emerald',
  },
  session_ended: {
    title: 'This prayer session has ended',
    subtitle:
      'Thank you for praying together with Promised Land Christian Center. May the peace of God remain with you until our next gathering.',
    primaryLabel: 'View Active Rooms',
    showRetry: false,
    icon: CheckCircle2,
    tone: 'emerald',
  },
  room_unavailable: {
    title: 'Overflow room currently unavailable',
    subtitle:
      'This Ka Link session is not accepting overflow connections right now, or the room identifier is no longer active.',
    primaryLabel: 'Browse Available Rooms',
    showRetry: false,
    icon: AlertTriangle,
    tone: 'amber',
  },
  access_denied: {
    title: 'Room access restricted',
    subtitle:
      'This Ka Link prayer room requires specific ministry or leadership authorization through your PLCC ONE account.',
    primaryLabel: 'Return to Authorized Rooms',
    showRetry: false,
    icon: ShieldAlert,
    tone: 'amber',
  },
};

export const SessionStateScreen: React.FC<SessionStateScreenProps> = ({
  state,
  room,
  onRetryConnection,
  onReturnHome,
}) => {
  const details = STATE_DETAILS[state];
  const Icon = details.icon;

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-[#202923] flex flex-col justify-between px-4 py-8 sm:px-6">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between">
        <div className="flex items-center gap-3">
          <PlccLogo size={36} />
          <div>
            <p className="font-serif-heading text-base font-semibold text-[#082D23]">
              PLCC Overflow
            </p>
            <p className="text-xs text-[#064735]">Ka Link Extension</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReturnHome}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#064735]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#082D23] hover:bg-[#064735]/5"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Authorized Rooms</span>
        </button>
      </header>

      <main className="mx-auto my-auto w-full max-w-xl py-10">
        <div className="rounded-3xl border border-[#064735]/15 bg-white p-7 shadow-sm sm:p-10">
          <div
            className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${
              details.tone === 'amber'
                ? 'bg-amber-50 text-amber-700'
                : 'bg-[#064735]/10 text-[#064735]'
            }`}
          >
            <Icon className={`h-6 w-6 ${state === 'reconnecting' ? 'animate-spin' : ''}`} />
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#064735]">
            {room.originalRoomName}
          </p>
          <h1 className="mt-2 font-serif-heading text-2xl font-semibold text-[#082D23] sm:text-3xl [text-wrap:balance]">
            {details.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#202923]/80 sm:text-base">
            {details.subtitle}
          </p>

          {state === 'waiting_for_host' && (
            <div className="mt-5 rounded-2xl border border-[#064735]/10 bg-[#F8F6F0] p-4 text-xs text-[#082D23]">
              <p className="font-semibold">Prayer Leader: {room.currentSpeaker.name}</p>
              <p className="mt-1 text-[#202923]/75">
                Synchronized audio will begin automatically when the host opens the sanctuary.
              </p>
            </div>
          )}

          {state === 'connection_interrupted' && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#064735]/10 bg-[#F8F6F0] p-4 text-xs text-[#202923]/80">
              <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-[#064735]" />
              <span>
                Tip: If you are on a low-bandwidth mobile connection, switch to Audio-Only Sanctuary
                Mode inside Audio Settings once reconnected.
              </span>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={details.showRetry ? onRetryConnection : onReturnHome}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#064735] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#082D23]"
            >
              {details.showRetry && <RefreshCw className="h-4 w-4" />}
              <span>{details.primaryLabel}</span>
            </button>

            <a
              href={PLCC_ENDPOINTS.kaLinkMain}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#064735]/20 bg-[#F8F6F0] px-5 py-2.5 text-sm font-medium text-[#082D23] hover:bg-white"
            >
              <Radio className="h-4 w-4 text-[#064735]" />
              <span>Return to Ka Link</span>
            </a>
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-3xl text-center text-xs text-[#202923]/60">
        Same Church. Same Prayer. More Room. · {PLCC_ENDPOINTS.overflowApp}
      </footer>
    </div>
  );
};
