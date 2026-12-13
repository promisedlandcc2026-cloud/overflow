import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  AudioLines,
  Bell,
  BookHeart,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Hand,
  Heart,
  HelpCircle,
  Info,
  LogOut,
  Maximize2,
  Megaphone,
  Mic,
  MicOff,
  MoreHorizontal,
  PanelRightOpen,
  Pause,
  Play,
  Quote,
  Radio,
  ScrollText,
  Settings,
  Subtitles,
  Users,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { PlccLogo } from '../common/PlccLogo';
import { StatePreviewSwitcher } from '../common/StatePreviewSwitcher';
import { AudioVisualizer } from './AudioVisualizer';
import { AudioSettingsPopover } from './AudioSettingsPopover';
import { AudioEqualizerToggle } from './AudioEqualizerToggle';
import { FullSpectrumVisualizer } from './FullSpectrumVisualizer';
import { OverflowTierSwitcher } from './OverflowTierSwitcher';
import { FloatingReactionStage } from './FloatingReactionStage';
import { ReactionTray } from './ReactionTray';
import { RoomSidePanel } from './RoomSidePanel';
import { PLCC_ENDPOINTS, formatDurationClock } from '../../services/plccServices';
import type {
  AcousticMode,
  AudioOutputDevice,
  ChatMessage,
  ConnectionQuality,
  FloatingReaction,
  KaLinkRoom,
  MemberProfile,
  OverflowAssignment,
  OverflowTierSummary,
  ParticipantItem,
  PastorNotesSection,
  PrayerRequestItem,
  ReactionType,
  RecoveryViewState,
  SessionAnnouncement,
  SidePanelTab,
  TestimonialCategory,
  TestimonialItem,
} from '../../types/overflow';

interface LiveOverflowRoomProps {
  member: MemberProfile;
  room: KaLinkRoom;
  assignment: OverflowAssignment;
  audioDevices: AudioOutputDevice[];
  initialMessages: ChatMessage[];
  initialPrayers: PrayerRequestItem[];
  initialParticipants: ParticipantItem[];
  initialAnnouncements: SessionAnnouncement[];
  initialTestimonials: TestimonialItem[];
  initialPastorNotes: PastorNotesSection[];
  onSwitchOverflowTier: (tier: OverflowTierSummary) => void;
  isBibleOpen: boolean;
  isPlaying: boolean;
  onTogglePlay: () => void;
  isSpeakerMuted: boolean;
  onToggleSpeakerMute: () => void;
  onSetSpeakerMuted: (muted: boolean) => void;
  onOpenBible: () => void;
  onLeaveToHome: () => void;
  onTriggerRecovery: (state: RecoveryViewState) => void;
  onTriggerConnectionFlow: (simulateFailure?: boolean) => void;
}

export const LiveOverflowRoom: React.FC<LiveOverflowRoomProps> = ({
  member,
  room,
  assignment,
  audioDevices,
  initialMessages,
  initialPrayers,
  initialParticipants,
  initialAnnouncements,
  initialTestimonials,
  initialPastorNotes,
  onSwitchOverflowTier,
  isBibleOpen,
  isPlaying,
  onTogglePlay,
  isSpeakerMuted,
  onToggleSpeakerMute,
  onSetSpeakerMuted,
  onOpenBible,
  onLeaveToHome,
  onTriggerRecovery,
  onTriggerConnectionFlow,
}) => {
  // Audio & stage state
  const [volume, setVolume] = useState(82);
  const [selectedDeviceId, setSelectedDeviceId] = useState(
    audioDevices[0]?.deviceId ?? 'default-speakers',
  );
  const [isAudioOnly, setIsAudioOnly] = useState(
    room.isAudioOnlySession || room.stageVisualMode === 'audio_only',
  );
  const [captionsEnabled, setCaptionsEnabled] = useState(false);
  const [audioSettingsOpen, setAudioSettingsOpen] = useState(false);
  const [eqEnabled, setEqEnabled] = useState(true);
  const [acousticMode, setAcousticMode] = useState<AcousticMode>(
    room.category === 'Worship & Altar'
      ? 'worship'
      : room.originalRoomName.toLowerCase().includes('intercession')
        ? 'intercession'
        : 'speech',
  );
  const [spectrumMode, setSpectrumMode] = useState<boolean>(
    room.category === 'Worship & Altar',
  );
  const [connectionQuality] = useState<ConnectionQuality>('excellent');

  // Duration ticker
  const [elapsedSeconds, setElapsedSeconds] = useState(room.durationSeconds || 4472);
  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Member participation & moderation state (Listener by default)
  const [isModeratorApprovedToSpeak, setIsModeratorApprovedToSpeak] = useState(false);
  const [isMicMuted, setIsMicMuted] = useState(true);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [speakRequestPending, setSpeakRequestPending] = useState(false);

  // Side panel & tabs
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<SidePanelTab>('chat');
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [tierSwitchNotice, setTierSwitchNotice] = useState<string | null>(null);

  // Session-scoped interactive lists
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [prayers, setPrayers] = useState<PrayerRequestItem[]>(initialPrayers);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(initialTestimonials);
  const [participants, setParticipants] = useState<ParticipantItem[]>(initialParticipants);
  const [announcements] = useState<SessionAnnouncement[]>(initialAnnouncements);

  // Interactive reaction counters & floating reactions
  const [reactionCounts, setReactionCounts] = useState<Record<ReactionType, number>>({
    Amen: 342,
    Hallelujah: 218,
    Praise: 164,
    Love: 289,
    Prayer: 410,
  });
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);

  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(initialMessages);
    setPrayers(initialPrayers);
    setTestimonials(initialTestimonials);
    setParticipants(initialParticipants);
  }, [initialMessages, initialPrayers, initialTestimonials, initialParticipants]);

  const currentOverflowInfo = room.overflowRooms.find(
    (o) => o.overflowRoomId === assignment.overflowRoomId,
  );
  const overflowCurrentCount = currentOverflowInfo?.currentParticipants ?? 4732;
  const overflowCapCount = currentOverflowInfo?.capacityLimit ?? room.mainRoomCapacity;

  const triggerReaction = (type: ReactionType, emoji: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const driftX = Math.round((Math.random() - 0.5) * 34);
    const tiltDeg = Math.round((Math.random() - 0.5) * 14);
    setReactionCounts((prev) => ({ ...prev, [type]: prev[type] + 1 }));
    setFloatingReactions((prev) => [
      ...prev.slice(-8),
      { id, type, emoji, senderName: member.fullName, driftX, tiltDeg },
    ]);
    window.setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((r) => r.id !== id));
    }, 2400);
  };

  const handleToggleHand = () => {
    const next = !isHandRaised;
    setIsHandRaised(next);
    setParticipants((prev) => {
      const exists = prev.some((p) => p.id === member.memberId);
      if (exists) {
        return prev.map((p) =>
          p.id === member.memberId ? { ...p, isHandRaised: next } : p,
        );
      }
      return [
        ...prev,
        {
          id: member.memberId,
          originalRoomId: room.originalRoomId,
          liveSessionId: room.liveSessionId,
          fullName: member.fullName,
          initials: member.initials,
          role: isModeratorApprovedToSpeak ? 'Approved Speaker' : 'Listener',
          locationLabel: assignment.overflowDesignation,
          isHandRaised: next,
          isMuted: isMicMuted,
        },
      ];
    });
  };

  const handleMicOrSpeakAction = () => {
    if (!isModeratorApprovedToSpeak) {
      setSpeakRequestPending(true);
      if (!isHandRaised) {
        handleToggleHand();
      }
      return;
    }
    setIsMicMuted((prev) => !prev);
  };

  const handleSimulateModeratorApproval = () => {
    const nextApproved = !isModeratorApprovedToSpeak;
    setIsModeratorApprovedToSpeak(nextApproved);
    setSpeakRequestPending(false);
    if (!nextApproved) {
      setIsMicMuted(true);
    }
    setParticipants((prev) => {
      const exists = prev.some((p) => p.id === member.memberId);
      if (exists) {
        return prev.map((p) =>
          p.id === member.memberId
            ? {
                ...p,
                role: nextApproved ? 'Approved Speaker' : 'Listener',
                isMuted: nextApproved ? isMicMuted : true,
              }
            : p,
        );
      }
      return [
        ...prev,
        {
          id: member.memberId,
          originalRoomId: room.originalRoomId,
          liveSessionId: room.liveSessionId,
          fullName: member.fullName,
          initials: member.initials,
          role: nextApproved ? 'Approved Speaker' : 'Listener',
          locationLabel: assignment.overflowDesignation,
          isHandRaised,
          isMuted: nextApproved ? isMicMuted : true,
        },
      ];
    });
  };

  const handleSendMessage = (text: string) => {
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-local-${Date.now()}`,
        originalRoomId: room.originalRoomId,
        liveSessionId: room.liveSessionId,
        senderName: member.fullName,
        senderInitials: member.initials,
        senderRole: 'member',
        text,
        timestampLabel: nowLabel,
        isOwnMessage: true,
      },
    ]);
  };

  const handleSubmitPrayer = (
    category: PrayerRequestItem['category'],
    text: string,
    anonymous: boolean,
  ) => {
    setPrayers((prev) => [
      {
        id: `pr-local-${Date.now()}`,
        originalRoomId: room.originalRoomId,
        liveSessionId: room.liveSessionId,
        requesterName: anonymous ? 'Overflow Member' : member.fullName,
        requesterInitials: anonymous ? 'OM' : member.initials,
        category,
        requestText: text,
        submittedAtLabel: 'Just now',
        prayingCount: 1,
        hasPrayed: true,
      },
      ...prev,
    ]);
  };

  const handleTogglePraying = (prayerId: string) => {
    setPrayers((prev) =>
      prev.map((item) => {
        if (item.id !== prayerId) return item;
        const nextPrayed = !item.hasPrayed;
        return {
          ...item,
          hasPrayed: nextPrayed,
          prayingCount: item.prayingCount + (nextPrayed ? 1 : -1),
        };
      }),
    );
  };

  const handleSubmitTestimonial = (
    category: TestimonialCategory,
    storyText: string,
    anonymous: boolean,
  ) => {
    setTestimonials((prev) => [
      {
        id: `test-local-${Date.now()}`,
        originalRoomId: room.originalRoomId,
        liveSessionId: room.liveSessionId,
        authorName: anonymous ? 'Overflow Member' : member.fullName,
        authorInitials: anonymous ? 'OM' : member.initials,
        locationLabel: assignment.overflowDesignation,
        category,
        storyText,
        postedAtLabel: 'Just now',
        amenCount: 1,
        hasAmened: true,
      },
      ...prev,
    ]);
  };

  const handleToggleTestimonialAmen = (testimonialId: string) => {
    setTestimonials((prev) =>
      prev.map((item) => {
        if (item.id !== testimonialId) return item;
        const nextAmened = !item.hasAmened;
        return {
          ...item,
          hasAmened: nextAmened,
          amenCount: item.amenCount + (nextAmened ? 1 : -1),
        };
      }),
    );
  };

  const handleTierSwitch = (tier: OverflowTierSummary) => {
    onSwitchOverflowTier(tier);
    setTierSwitchNotice(
      `Switched to ${room.originalRoomName} — ${tier.designation} · Live audio synchronized`,
    );
    window.setTimeout(() => {
      setTierSwitchNotice(null);
    }, 3600);
  };

  const handleFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (stageRef.current.requestFullscreen) {
      void stageRef.current.requestFullscreen();
    }
  };

  return (
    <div className="min-h-screen bg-[#082D23] text-white flex flex-col lg:flex-row overflow-x-hidden">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-[238px] lg:shrink-0 lg:flex-col lg:justify-between border-r border-white/10 bg-gradient-to-b from-[#064735] to-[#082D23]">
        <div className="p-4">
          <div className="flex flex-col items-center text-center pt-2 pb-4 border-b border-white/10">
            <PlccLogo size={46} />
            <p className="mt-2.5 font-serif-heading text-lg font-semibold leading-tight text-[#F3DC86]">
              PLCC Ka Link
            </p>
            <span className="mt-1.5 rounded-full bg-[#F3DC86] px-3.5 py-0.5 text-xs font-bold tracking-wide text-[#082D23]">
              Overflow
            </span>
            <p className="mt-2.5 text-[11px] leading-snug text-white/80">
              Room Extension
              <br />
              (Same Live Session)
            </p>
          </div>

          <nav className="mt-4 space-y-1.5" aria-label="Live Room Navigation">
            <button
              type="button"
              onClick={() => {
                setIsPanelCollapsed(false);
                setActiveTab('chat');
              }}
              className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                !isBibleOpen
                  ? 'bg-[#F3DC86] text-[#082D23]'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <Radio className="h-4 w-4 shrink-0" />
              <span>Live Prayer Room</span>
            </button>

            <button
              type="button"
              onClick={onOpenBible}
              className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                isBibleOpen
                  ? 'bg-[#F3DC86] text-[#082D23] font-semibold'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>Bible</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPanelCollapsed(false);
                setActiveTab('prayer_requests');
              }}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-medium text-white/85 hover:bg-white/10"
            >
              <span className="flex items-center gap-3">
                <Heart className="h-4 w-4 shrink-0" />
                <span>Prayer Requests</span>
              </span>
              <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] tabular-nums">
                {prayers.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPanelCollapsed(false);
                setActiveTab('testimonials');
              }}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-medium text-white/85 hover:bg-white/10"
            >
              <span className="flex items-center gap-3">
                <Quote className="h-4 w-4 shrink-0" />
                <span>Testimonial Wall</span>
              </span>
              {testimonials.length > 0 && (
                <span className="rounded-full bg-[#D4AF37]/25 px-1.5 py-0.5 text-[10px] font-semibold text-[#F3DC86] tabular-nums">
                  {testimonials.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPanelCollapsed(false);
                setActiveTab('pastor_notes');
              }}
              className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium text-white/85 hover:bg-white/10"
            >
              <ScrollText className="h-4 w-4 shrink-0" />
              <span>Pastor Notes</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPanelCollapsed(false);
                setActiveTab('prayer_journal');
              }}
              className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium text-white/85 hover:bg-white/10"
            >
              <BookHeart className="h-4 w-4 shrink-0" />
              <span>Prayer Journal</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPanelCollapsed(false);
                setActiveTab('participants');
              }}
              className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium text-white/85 hover:bg-white/10"
            >
              <Users className="h-4 w-4 shrink-0" />
              <span>Participants</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPanelCollapsed(false);
                setActiveTab('announcements');
              }}
              className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium text-white/85 hover:bg-white/10"
            >
              <Megaphone className="h-4 w-4 shrink-0" />
              <span>Announcements</span>
            </button>
          </nav>
        </div>

        {/* Bottom Sidebar Sanctuary Horizon Artwork */}
        <div className="relative h-36 w-full overflow-hidden border-t border-white/10">
          <svg
            viewBox="0 0 240 144"
            className="h-full w-full object-cover"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="plccSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#082D23" />
                <stop offset="55%" stopColor="#8B6F23" />
                <stop offset="100%" stopColor="#F3DC86" />
              </linearGradient>
            </defs>
            <rect width="240" height="144" fill="url(#plccSky)" />
            <circle cx="155" cy="90" r="24" fill="#FFF7D6" opacity="0.85" />
            <path d="M0 112 Q70 96 140 108 T240 102 L240 144 L0 144 Z" fill="#064735" />
            <path d="M0 124 Q95 112 185 126 T240 120 L240 144 L0 144 Z" fill="#082D23" />
            <path
              d="M84 118 V76 M84 86 L68 70 M84 82 L100 68 M84 76 L76 58 M84 76 L92 60"
              stroke="#082D23"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="84" cy="64" r="26" fill="#082D23" opacity="0.92" />
            <path d="M0 135 Q120 122 240 138" stroke="#D4AF37" strokeWidth="2.5" fill="none" />
          </svg>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Compact Mobile Header (< lg) */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-white/10 bg-[#082D23]/95 px-3 py-2.5 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onLeaveToHome}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/5 text-white hover:bg-white/10"
              aria-label="Back to Ka Link rooms"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {room.originalRoomName}
              </p>
              <p className="text-[11px] text-[#F3DC86] tabular-nums truncate">
                LIVE · {overflowCurrentCount.toLocaleString()} ·{' '}
                {formatDurationClock(elapsedSeconds)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <OverflowTierSwitcher
              compact
              currentAssignment={assignment}
              tiers={room.overflowRooms}
              onSwitchTier={handleTierSwitch}
            />
            <button
              type="button"
              onClick={() => setSpectrumMode((prev) => !prev)}
              aria-pressed={spectrumMode}
              aria-label="Toggle full frequency spectrum visualizer"
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                spectrumMode
                  ? 'border-[#D4AF37] bg-[#D4AF37] text-[#082D23] font-semibold'
                  : 'border-white/15 bg-white/5 text-white/85 hover:bg-white/10'
              }`}
            >
              <AudioLines className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Spectrum</span>
            </button>
            <AudioEqualizerToggle
              compact
              enabled={eqEnabled}
              onToggleEnabled={() => setEqEnabled((prev) => !prev)}
              mode={acousticMode}
              onChangeMode={setAcousticMode}
            />
            <StatePreviewSwitcher
              currentScreen="live_room"
              currentHomeState="ready"
              onSelectHomeState={() => onLeaveToHome()}
              onTriggerRecovery={onTriggerRecovery}
              onTriggerConnectionFlow={onTriggerConnectionFlow}
              onJumpToLiveRoom={() => {}}
            />
          </div>
        </header>

        {/* Desktop Top Header (>= lg) */}
        <header className="hidden lg:flex items-center justify-between gap-4 border-b border-white/10 bg-[#082D23] px-6 py-3">
          <nav
            className="flex items-center gap-2 text-sm text-white/85 min-w-0"
            aria-label="Session Breadcrumb"
          >
            <button
              type="button"
              onClick={onLeaveToHome}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              PLCC Ka Link
            </button>
            <ChevronRight className="h-4 w-4 text-white/40 shrink-0" />
            <span className="truncate font-medium">{room.originalRoomName}</span>
            <ChevronRight className="h-4 w-4 text-white/40 shrink-0" />
            <OverflowTierSwitcher
              currentAssignment={assignment}
              tiers={room.overflowRooms}
              onSwitchTier={handleTierSwitch}
            />
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSpectrumMode((prev) => !prev)}
              aria-pressed={spectrumMode}
              aria-label="Toggle full frequency spectrum visualizer mode"
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                spectrumMode
                  ? 'border-[#D4AF37] bg-[#D4AF37] text-[#082D23] font-semibold'
                  : 'border-white/15 bg-[#064735]/80 text-white/90 hover:border-[#D4AF37]/60'
              }`}
              title="Toggle high-fidelity full frequency spectrum visualizer"
            >
              <AudioLines className="h-3.5 w-3.5" />
              <span>{spectrumMode ? 'Spectrum · On' : 'Full Spectrum'}</span>
            </button>

            <AudioEqualizerToggle
              enabled={eqEnabled}
              onToggleEnabled={() => setEqEnabled((prev) => !prev)}
              mode={acousticMode}
              onChangeMode={setAcousticMode}
            />

            <div className="hidden xl:inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#064735] px-3.5 py-1.5 text-xs font-medium text-white">
              <Radio className="h-3.5 w-3.5 text-[#F3DC86]" />
              <span>Synchronized Live Session</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsPanelCollapsed(false);
                setActiveTab('announcements');
              }}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/10"
              aria-label="View session announcements"
            >
              <Bell className="h-4 w-4" />
              {announcements.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white tabular-nums">
                  {announcements.length}
                </span>
              )}
            </button>

            <StatePreviewSwitcher
              currentScreen="live_room"
              currentHomeState="ready"
              onSelectHomeState={() => onLeaveToHome()}
              onTriggerRecovery={onTriggerRecovery}
              onTriggerConnectionFlow={onTriggerConnectionFlow}
              onJumpToLiveRoom={() => {}}
            />

            {isPanelCollapsed && (
              <button
                type="button"
                onClick={() => setIsPanelCollapsed(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#064735] px-3.5 py-1.5 text-xs font-medium text-[#F3DC86] hover:bg-[#064735]/80"
                aria-label="Expand side panel"
              >
                <PanelRightOpen className="h-4 w-4" />
                <span>Show Panel</span>
              </button>
            )}

            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#064735] py-1 pl-1.5 pr-3 text-xs font-medium text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1C7C54] text-[11px] font-bold text-white">
                {member.initials}
              </span>
              <span className="whitespace-nowrap">{member.fullName}</span>
              <ChevronDown className="h-3.5 w-3.5 text-white/60" />
            </div>
          </div>
        </header>

        {/* Toggleable Live Audio Header Spectrum Strip */}
        {spectrumMode && (
          <FullSpectrumVisualizer
            variant="header"
            isPlaying={isPlaying}
            isMuted={isSpeakerMuted}
            volume={volume}
            equalizerEnabled={eqEnabled}
            acousticMode={acousticMode}
          />
        )}

        {/* Synchronized Overflow Tier Switch Confirmation */}
        {tierSwitchNotice && (
          <div
            role="status"
            aria-live="polite"
            className="border-b border-[#D4AF37]/30 bg-[#064735] px-4 py-2 text-center text-xs font-medium text-[#F3DC86]"
          >
            {tierSwitchNotice}
          </div>
        )}

        {/* Main Workspace Grid: Stage + Collapsible Right Panel */}
        <div className="flex flex-1 flex-col gap-4 p-3 sm:p-5 lg:flex-row lg:overflow-hidden pb-24 lg:pb-5">
          {/* Left / Center Stage Column */}
          <div className="flex flex-1 flex-col min-w-0 gap-3.5">
            {/* Live Stage Container */}
            <div
              ref={stageRef}
              className="relative w-full overflow-hidden rounded-2xl border border-[#D4AF37]/20 bg-[#051F18] shadow-xl aspect-[16/10] sm:aspect-video lg:aspect-auto lg:flex-1 lg:min-h-[380px]"
            >
              {isAudioOnly ? (
                <AudioVisualizer
                  speaker={room.currentSpeaker}
                  isPlaying={isPlaying}
                  isMuted={isSpeakerMuted}
                  volume={volume}
                  roomLabel={assignment.fullRoomDisplayName}
                  equalizerEnabled={eqEnabled}
                  acousticMode={acousticMode}
                  fullSpectrumMode={spectrumMode}
                />
              ) : (
                <div className="relative h-full w-full">
                  <svg
                    viewBox="0 0 1200 675"
                    preserveAspectRatio="xMidYMid slice"
                    className="h-full w-full"
                    role="img"
                    aria-label="Live sanctuary worship feed"
                  >
                    <defs>
                      <linearGradient id="worshipSky" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6D4B22" />
                        <stop offset="35%" stopColor="#C98A3A" />
                        <stop offset="68%" stopColor="#F5C975" />
                        <stop offset="100%" stopColor="#7C4E1F" />
                      </linearGradient>
                      <radialGradient id="sunGlow" cx="50%" cy="46%" r="36%">
                        <stop offset="0%" stopColor="#FFFCE8" stopOpacity="1" />
                        <stop offset="35%" stopColor="#FFE08A" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#F5C975" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <rect width="1200" height="675" fill="url(#worshipSky)" />
                    <rect width="1200" height="675" fill="url(#sunGlow)" />
                    <path
                      d="M0 515 Q260 475 560 508 T1200 492 L1200 675 L0 675 Z"
                      fill="#4A3217"
                      opacity="0.65"
                    />
                    <path
                      d="M0 565 Q380 535 760 565 T1200 548 L1200 675 L0 675 Z"
                      fill="#2C1E0E"
                      opacity="0.85"
                    />
                    <g fill="#22170C">
                      <ellipse cx="600" cy="655" rx="185" ry="95" />
                      <circle cx="600" cy="405" r="46" />
                      <path d="M554 452 C530 475 490 505 455 462 L390 365 C382 352 396 338 408 350 L478 426 L535 432 Z" />
                      <path d="M646 452 C670 475 710 505 745 462 L810 365 C818 352 804 338 792 350 L722 426 L665 432 Z" />
                      <path d="M530 462 L670 462 L710 675 L490 675 Z" />
                    </g>
                  </svg>
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 via-black/35 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                </div>
              )}

              {/* Stage Top Overlay */}
              <div className="absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-3 p-3.5 sm:p-5">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold tracking-wider text-white shadow-sm">
                    <span className="h-2 w-2 rounded-full bg-white" />
                    LIVE
                  </span>
                  <div className="min-w-0">
                    <h1 className="font-serif-heading text-base font-semibold text-white drop-shadow-sm sm:text-2xl truncate">
                      {assignment.fullRoomDisplayName}
                    </h1>
                    <p className="mt-0.5 text-[11px] text-white/90 sm:text-xs truncate">
                      Same Prayer Leader · Same Live Session · Extended Capacity
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[#F3DC86]">
                      <span className="font-medium">
                        Speaking: {room.currentSpeaker.name}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatDurationClock(elapsedSeconds)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <div className="inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md tabular-nums">
                    <Users className="h-3.5 w-3.5 text-[#F3DC86]" />
                    <span>
                      {overflowCurrentCount.toLocaleString()} /{' '}
                      {overflowCapCount.toLocaleString()}
                    </span>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 rounded-full bg-black/45 px-2.5 py-1 text-[11px] text-white/85 backdrop-blur-sm tabular-nums">
                    <Wifi className="h-3 w-3 text-emerald-400" />
                    <span className="capitalize">{connectionQuality}</span>
                    <span aria-hidden="true">·</span>
                    <span>{room.totalSessionParticipants.toLocaleString()} total</span>
                  </div>
                </div>
              </div>

              {/* Floating Emoji & Particle Reactions */}
              <FloatingReactionStage reactions={floatingReactions} />

              {/* Optional Full Frequency Spectrum Overlay for High-Fidelity Sanctuary Video Streams */}
              {spectrumMode && !isAudioOnly && (
                <div className="pointer-events-none absolute inset-x-3.5 bottom-14 z-10 sm:inset-x-5">
                  <FullSpectrumVisualizer
                    variant="stage"
                    overlay
                    isPlaying={isPlaying}
                    isMuted={isSpeakerMuted}
                    volume={volume}
                    equalizerEnabled={eqEnabled}
                    acousticMode={acousticMode}
                  />
                </div>
              )}

              {/* Optional Live Captions Overlay */}
              {captionsEnabled && (
                <div
                  className={`pointer-events-none absolute inset-x-4 z-10 flex justify-center ${
                    spectrumMode && !isAudioOnly ? 'bottom-40 sm:bottom-44' : 'bottom-14'
                  }`}
                >
                  <div className="max-w-xl rounded-xl bg-black/75 px-4 py-2 text-center text-xs text-white backdrop-blur-md sm:text-sm">
                    “{room.currentSpeaker.name}: Let us lift our voices together in one accord across every room...”
                  </div>
                </div>
              )}

              {/* Stage Bottom Media Bar */}
              <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 px-3.5 py-2.5 sm:px-5 sm:py-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                    aria-label={isPlaying ? 'Pause live stream' : 'Resume live stream'}
                  >
                    {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleSpeakerMute}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-white/90 hover:bg-white/10"
                    aria-label={isSpeakerMuted ? 'Unmute speaker audio' : 'Mute speaker audio'}
                  >
                    {isSpeakerMuted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={isSpeakerMuted ? 0 : volume}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setVolume(val);
                      if (val > 0 && isSpeakerMuted) onSetSpeakerMuted(false);
                    }}
                    aria-label="Speaker volume"
                    className="hidden sm:block h-1.5 w-24 cursor-pointer accent-white"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCaptionsEnabled((prev) => !prev)}
                    className={`flex h-9 items-center justify-center rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                      captionsEnabled
                        ? 'bg-[#D4AF37] text-[#082D23]'
                        : 'text-white/85 hover:bg-white/10'
                    }`}
                    aria-label="Toggle live captions"
                  >
                    <Subtitles className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setAudioSettingsOpen(true)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-white/85 hover:bg-white/10"
                    aria-label="Audio output settings"
                    title="Audio & stream settings"
                  >
                    <Settings className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenBible}
                    className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-white/90 hover:bg-white/10"
                    aria-label="Open Bible reader"
                    title="Open Bible without leaving session"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span className="hidden sm:inline">Bible</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFullscreen}
                    className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg text-white/85 hover:bg-white/10"
                    aria-label="Toggle fullscreen"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Desktop Action & Interactive Reactions Bar */}
            <div className="hidden lg:flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleMicOrSpeakAction}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  isModeratorApprovedToSpeak
                    ? isMicMuted
                      ? 'border-white/20 bg-[#064735] text-white hover:bg-[#064735]/80'
                      : 'border-[#D4AF37] bg-[#D4AF37] text-[#082D23] font-semibold'
                    : speakRequestPending
                      ? 'border-[#D4AF37]/60 bg-[#064735] text-[#F3DC86]'
                      : 'border-[#D4AF37]/40 bg-[#064735] text-white hover:border-[#D4AF37]'
                }`}
                title={
                  isModeratorApprovedToSpeak
                    ? 'Toggle microphone mute'
                    : 'Overflow participants are listeners by default; click to request speaking permission'
                }
              >
                {isModeratorApprovedToSpeak && !isMicMuted ? (
                  <Mic className="h-3.5 w-3.5" />
                ) : (
                  <MicOff className="h-3.5 w-3.5 text-[#F3DC86]" />
                )}
                <span>
                  {isModeratorApprovedToSpeak
                    ? isMicMuted
                      ? 'Unmute Mic'
                      : 'Mic Live'
                    : speakRequestPending
                      ? 'Speak Requested'
                      : 'Listener (Request Mic)'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleHand}
                aria-pressed={isHandRaised}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  isHandRaised
                    ? 'border-[#D4AF37] bg-[#D4AF37] text-[#082D23] font-semibold'
                    : 'border-[#D4AF37]/40 bg-[#064735] text-white hover:border-[#D4AF37]'
                }`}
              >
                <Hand className="h-3.5 w-3.5" />
                <span>{isHandRaised ? 'Lower Hand' : 'Raise Hand'}</span>
              </button>

              {/* Floating Emoji Reaction Tray: Amen, Hallelujah, Praise, Love, Prayer */}
              <ReactionTray counts={reactionCounts} onReact={triggerReaction} />

              <button
                type="button"
                onClick={() => setAudioSettingsOpen(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 bg-[#064735]/80 px-3.5 py-2 text-xs font-medium text-white hover:border-[#D4AF37]/60 whitespace-nowrap"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
                <span>Audio Output</span>
              </button>
            </div>

            {/* Mobile Floating Emoji Reaction Tray (< lg) */}
            <div className="lg:hidden">
              <ReactionTray compactMobile counts={reactionCounts} onReact={triggerReaction} />
            </div>

            {/* Mobile Embedded Collapsible Panel (< lg) */}
            <div className="flex flex-1 flex-col rounded-2xl border border-white/10 bg-[#064735]/55 p-3.5 lg:hidden min-h-[380px]">
              <RoomSidePanel
                activeTab={activeTab}
                onChangeTab={setActiveTab}
                roomName={room.originalRoomName}
                overflowDesignation={assignment.overflowDesignation}
                member={member}
                messages={messages}
                onSendMessage={handleSendMessage}
                prayers={prayers}
                onSubmitPrayer={handleSubmitPrayer}
                onTogglePraying={handleTogglePraying}
                testimonials={testimonials}
                onSubmitTestimonial={handleSubmitTestimonial}
                onToggleTestimonialAmen={handleToggleTestimonialAmen}
                pastorNotes={initialPastorNotes}
                onOpenBible={onOpenBible}
                participants={participants}
                announcements={announcements}
                isModeratorApprovedToSpeak={isModeratorApprovedToSpeak}
                onToggleModeratorApproval={handleSimulateModeratorApproval}
                totalSessionParticipants={room.totalSessionParticipants}
                overflowParticipantsCount={overflowCurrentCount}
              />
            </div>
          </div>

          {/* Desktop Collapsible Right-Side Panel (>= lg) */}
          {!isPanelCollapsed && (
            <aside
              aria-label="Room Collaboration Panel"
              className="hidden lg:flex lg:w-[350px] xl:w-[380px] shrink-0 flex-col rounded-2xl border border-white/10 bg-[#064735]/55 p-3.5"
            >
              <RoomSidePanel
                activeTab={activeTab}
                onChangeTab={setActiveTab}
                onCollapseDesktop={() => setIsPanelCollapsed(true)}
                roomName={room.originalRoomName}
                overflowDesignation={assignment.overflowDesignation}
                member={member}
                messages={messages}
                onSendMessage={handleSendMessage}
                prayers={prayers}
                onSubmitPrayer={handleSubmitPrayer}
                onTogglePraying={handleTogglePraying}
                testimonials={testimonials}
                onSubmitTestimonial={handleSubmitTestimonial}
                onToggleTestimonialAmen={handleToggleTestimonialAmen}
                pastorNotes={initialPastorNotes}
                onOpenBible={onOpenBible}
                participants={participants}
                announcements={announcements}
                isModeratorApprovedToSpeak={isModeratorApprovedToSpeak}
                onToggleModeratorApproval={handleSimulateModeratorApproval}
                totalSessionParticipants={room.totalSessionParticipants}
                overflowParticipantsCount={overflowCurrentCount}
              />
            </aside>
          )}
        </div>

        {/* Desktop Bottom Ivory Info Banner */}
        <div className="hidden lg:flex items-center justify-between gap-6 border-t border-[#064735]/15 bg-[#F8F6F0] px-6 py-3.5 text-[#202923]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#064735]/20 bg-white text-[#064735]">
              <Info className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#082D23] truncate">
                You are in {assignment.fullRoomDisplayName}
              </p>
              <p className="text-xs text-[#202923]/75 truncate">
                You are part of the same live prayer session as the main room, with synchronized
                audio and prayer leadership.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={PLCC_ENDPOINTS.kaLinkMain}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#064735] bg-white px-4 py-2 text-xs font-semibold text-[#064735] transition-colors hover:bg-[#064735] hover:text-white whitespace-nowrap"
            >
              <Radio className="h-3.5 w-3.5" />
              <span>Return to Ka Link</span>
            </a>
            <button
              type="button"
              onClick={onLeaveToHome}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-red-700/20 bg-white px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Leave Room</span>
            </button>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Mobile Meeting Controls (< lg) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/15 bg-[#082D23]/95 px-2 py-2 pb-safe backdrop-blur-md lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 items-center gap-1">
          <button
            type="button"
            onClick={handleMicOrSpeakAction}
            className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl text-[10px] font-medium ${
              isModeratorApprovedToSpeak && !isMicMuted
                ? 'bg-[#D4AF37] text-[#082D23]'
                : 'text-white/90 hover:bg-white/10'
            }`}
          >
            {isModeratorApprovedToSpeak && !isMicMuted ? (
              <Mic className="h-4 w-4 mb-0.5" />
            ) : (
              <MicOff className="h-4 w-4 mb-0.5 text-[#F3DC86]" />
            )}
            <span>{isModeratorApprovedToSpeak ? (isMicMuted ? 'Muted' : 'Mic On') : 'Listen'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleHand}
            className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl text-[10px] font-medium ${
              isHandRaised ? 'bg-[#D4AF37] text-[#082D23]' : 'text-white/90 hover:bg-white/10'
            }`}
          >
            <Hand className="h-4 w-4 mb-0.5" />
            <span>{isHandRaised ? 'Lower' : 'Hand'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenBible}
            className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl text-[10px] font-medium ${
              isBibleOpen ? 'bg-[#D4AF37] text-[#082D23]' : 'text-white/90 hover:bg-white/10'
            }`}
          >
            <BookOpen className="h-4 w-4 mb-0.5" />
            <span>Bible</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('prayer_requests')}
            className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl text-[10px] font-medium ${
              activeTab === 'prayer_requests'
                ? 'text-[#F3DC86]'
                : 'text-white/90 hover:bg-white/10'
            }`}
          >
            <Heart className="h-4 w-4 mb-0.5" />
            <span>Prayers</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMoreOpen(true)}
            className="flex min-h-[48px] flex-col items-center justify-center rounded-xl text-[10px] font-medium text-white/90 hover:bg-white/10"
          >
            <MoreHorizontal className="h-4 w-4 mb-0.5" />
            <span>More</span>
          </button>
        </div>
      </div>

      {/* Mobile More Actions Sheet */}
      {mobileMoreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-[2px] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Room actions"
        >
          <div className="w-full rounded-t-3xl border-t border-[#D4AF37]/25 bg-[#082D23] p-5 pb-safe text-white">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-white/25" />
            <p className="font-serif-heading text-lg font-semibold text-white">
              {assignment.fullRoomDisplayName}
            </p>
            <p className="mt-1 text-xs text-white/75">
              Same live prayer session · Synchronized audio
            </p>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setAudioSettingsOpen(true);
                }}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium"
              >
                <Settings className="h-4 w-4 text-[#F3DC86]" />
                <span>Audio Output &amp; Stream Mode</span>
              </button>

              <a
                href={PLCC_ENDPOINTS.kaLinkMain}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium"
              >
                <HelpCircle className="h-4 w-4 text-[#F3DC86]" />
                <span>Return to PLCC Ka Link</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  onLeaveToHome();
                }}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl bg-red-600/20 px-4 py-3 text-sm font-medium text-red-200"
              >
                <LogOut className="h-4 w-4" />
                <span>Leave Overflow Room</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                className="mt-2 min-h-[44px] w-full rounded-xl border border-white/15 py-2.5 text-sm font-medium text-white/85"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audio Settings Modal/Sheet */}
      <AudioSettingsPopover
        open={audioSettingsOpen}
        onClose={() => setAudioSettingsOpen(false)}
        devices={audioDevices}
        selectedDeviceId={selectedDeviceId}
        onSelectDevice={setSelectedDeviceId}
        volume={volume}
        onChangeVolume={(val) => {
          setVolume(val);
          if (val > 0 && isSpeakerMuted) onSetSpeakerMuted(false);
        }}
        isAudioOnly={isAudioOnly}
        onToggleAudioOnly={() => setIsAudioOnly((prev) => !prev)}
        captionsEnabled={captionsEnabled}
        onToggleCaptions={() => setCaptionsEnabled((prev) => !prev)}
      />
    </div>
  );
};
