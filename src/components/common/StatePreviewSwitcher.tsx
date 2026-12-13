import React, { useState } from 'react';
import { SlidersHorizontal, X, CheckCircle2, WifiOff, AlertTriangle, RefreshCw, ShieldAlert, Clock, Radio } from 'lucide-react';
import type { RecoveryViewState } from '../../types/overflow';

interface StatePreviewSwitcherProps {
  currentScreen: string;
  onSelectHomeState: (state: 'ready' | 'loading' | 'error' | 'offline' | 'unauthorized') => void;
  onTriggerRecovery: (state: RecoveryViewState) => void;
  onTriggerConnectionFlow: (simulateFailure?: boolean) => void;
  onJumpToLiveRoom: () => void;
  currentHomeState: 'ready' | 'loading' | 'error' | 'offline' | 'unauthorized';
}

/**
 * Unobtrusive Demonstration State Drawer
 * Allows reviewers to inspect every required application state (loading, empty/error,
 * offline, unauthorized, automatic routing, and all 6 recovery/session-ended screens)
 * without polluting the member-facing UI.
 */
export const StatePreviewSwitcher: React.FC<StatePreviewSwitcherProps> = ({
  onSelectHomeState,
  onTriggerRecovery,
  onTriggerConnectionFlow,
  onJumpToLiveRoom,
  currentHomeState,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-[#064735]/20 bg-white px-3 py-2 text-xs font-medium text-[#082D23] shadow-xs transition-colors hover:border-[#D4AF37] hover:bg-[#F8F6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064735] whitespace-nowrap shrink-0"
        title="Preview application states and connection recovery screens"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-[#064735]" />
        <span>Preview States</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-state-drawer-title"
        >
          <div className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl border border-[#064735]/15 bg-[#F8F6F0] p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-[#064735]/10 pb-4">
              <div>
                <h2
                  id="demo-state-drawer-title"
                  className="font-serif-heading text-xl font-semibold text-[#082D23]"
                >
                  Demonstration State Preview
                </h2>
                <p className="mt-1 text-xs text-[#202923]/75">
                  Inspect member flows, network recovery screens, and homepage data states using mock data.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#202923]/70 hover:bg-[#064735]/10 hover:text-[#082D23]"
                aria-label="Close preview panel"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#064735]">
                  Core Member Views
                </h3>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectHomeState('ready');
                      setOpen(false);
                    }}
                    className="flex items-center gap-2.5 rounded-xl border border-[#064735]/15 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#202923] hover:border-[#064735]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#064735]" />
                    <span>Homepage (Ready)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToLiveRoom();
                      setOpen(false);
                    }}
                    className="flex items-center gap-2.5 rounded-xl border border-[#064735]/15 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#202923] hover:border-[#064735]"
                  >
                    <Radio className="h-4 w-4 text-[#064735]" />
                    <span>Live Overflow Prayer Room</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerConnectionFlow(false);
                      setOpen(false);
                    }}
                    className="flex items-center gap-2.5 rounded-xl border border-[#064735]/15 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#202923] hover:border-[#064735]"
                  >
                    <RefreshCw className="h-4 w-4 text-[#D4AF37]" />
                    <span>Automatic Connection Flow</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerConnectionFlow(true);
                      setOpen(false);
                    }}
                    className="flex items-center gap-2.5 rounded-xl border border-[#064735]/15 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#202923] hover:border-[#064735]"
                  >
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <span>Connection Error & Retry</span>
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#064735]">
                  Homepage Data & Network States
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'ready', label: 'Ready' },
                      { id: 'loading', label: 'Loading Skeleton' },
                      { id: 'error', label: 'Service Error' },
                      { id: 'offline', label: 'Offline' },
                      { id: 'unauthorized', label: 'Unauthorized' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectHomeState(item.id);
                        setOpen(false);
                      }}
                      className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                        currentHomeState === item.id
                          ? 'bg-[#064735] text-white'
                          : 'border border-[#064735]/15 bg-white text-[#202923] hover:bg-[#064735]/5'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#064735]">
                  Session Ended & Recovery Screens
                </h3>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    [
                      { id: 'reconnecting', label: 'Reconnecting', icon: RefreshCw },
                      { id: 'connection_interrupted', label: 'Connection Interrupted', icon: WifiOff },
                      { id: 'waiting_for_host', label: 'Waiting for the Host', icon: Clock },
                      { id: 'session_ended', label: 'Session Ended', icon: CheckCircle2 },
                      { id: 'room_unavailable', label: 'Room Unavailable', icon: AlertTriangle },
                      { id: 'access_denied', label: 'Access Denied', icon: ShieldAlert },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onTriggerRecovery(item.id);
                          setOpen(false);
                        }}
                        className="flex items-center gap-2.5 rounded-xl border border-[#064735]/15 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#202923] hover:border-[#064735]"
                      >
                        <Icon className="h-4 w-4 text-[#064735]" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
