import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Filter,
  Headphones,
  Radio,
  RefreshCw,
  Search,
  ShieldAlert,
  Users,
  Video,
  WifiOff,
} from 'lucide-react';
import { PlccLogo } from '../common/PlccLogo';
import { StatePreviewSwitcher } from '../common/StatePreviewSwitcher';
import { PLCC_ENDPOINTS, formatDurationClock } from '../../services/plccServices';
import type {
  HomeFilterState,
  KaLinkRoom,
  MemberProfile,
  RecoveryViewState,
  RoomCategory,
} from '../../types/overflow';

interface OverflowHomePageProps {
  member: MemberProfile;
  rooms: KaLinkRoom[];
  filters: HomeFilterState;
  onUpdateFilters: (next: Partial<HomeFilterState>) => void;
  onJoinRoom: (room: KaLinkRoom) => void;
  onTriggerRecovery: (state: RecoveryViewState) => void;
  onTriggerConnectionFlow: (simulateFailure?: boolean) => void;
  onJumpToLiveRoom: () => void;
}

const CATEGORIES: RoomCategory[] = [
  'All Rooms',
  'Prayer & Intercession',
  'Worship & Altar',
  'Ministry Teams',
  'Congregational',
];

function getStatusLabel(room: KaLinkRoom): { label: string; isLive: boolean; tone: 'emerald' | 'gold' | 'neutral' } {
  switch (room.status) {
    case 'live_overflow_active':
      return {
        label: 'Main Room at Capacity · Overflow Active',
        isLive: true,
        tone: 'emerald',
      };
    case 'live_open':
      return {
        label: 'Live Session · Main Room Open',
        isLive: true,
        tone: 'gold',
      };
    case 'waiting_for_host':
      return {
        label: 'Waiting for Prayer Leader',
        isLive: false,
        tone: 'neutral',
      };
    default:
      return {
        label: 'Scheduled Session',
        isLive: false,
        tone: 'neutral',
      };
  }
}

export const OverflowHomePage: React.FC<OverflowHomePageProps> = ({
  member,
  rooms,
  filters,
  onUpdateFilters,
  onJoinRoom,
  onTriggerRecovery,
  onTriggerConnectionFlow,
  onJumpToLiveRoom,
}) => {
  const filteredRooms = rooms.filter((room) => {
    const matchesQuery =
      !filters.searchQuery.trim() ||
      room.originalRoomName.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
      room.description.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
      room.currentSpeaker.name.toLowerCase().includes(filters.searchQuery.toLowerCase());

    const matchesCategory =
      filters.category === 'All Rooms' || room.category === filters.category;

    const matchesOverflowOnly =
      !filters.onlyLiveOverflow || room.status === 'live_overflow_active';

    return matchesQuery && matchesCategory && matchesOverflowOnly;
  });

  const activeOverflowCount = rooms.filter((r) => r.status === 'live_overflow_active').length;
  const totalPrayingNow = rooms.reduce((sum, r) => sum + r.totalSessionParticipants, 0);

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-[#202923] flex flex-col">
      {/* Top Bar — 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-[#064735]/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Brand wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <PlccLogo size={36} />
            <span className="font-serif-heading text-lg font-semibold tracking-tight text-[#082D23] whitespace-nowrap">
              PLCC Overflow
            </span>
          </div>

          {/* Zone 2: Clean single-line navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#202923]/75">
            <a
              href="#active-rooms"
              className="hover:text-[#064735] transition-colors whitespace-nowrap shrink-0"
            >
              Active Rooms
            </a>
            <a
              href="#how-overflow-works"
              className="hover:text-[#064735] transition-colors whitespace-nowrap shrink-0"
            >
              How Overflow Works
            </a>
            <a
              href={PLCC_ENDPOINTS.kaLinkMain}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#064735] transition-colors whitespace-nowrap shrink-0"
            >
              <span>PLCC Ka Link</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-60" />
            </a>
          </nav>

          {/* Zone 3: Primary action & member state */}
          <div className="flex items-center gap-2.5 shrink-0">
            <StatePreviewSwitcher
              currentScreen="home"
              currentHomeState={filters.simulatedLoadState}
              onSelectHomeState={(simulatedLoadState) =>
                onUpdateFilters({ simulatedLoadState })
              }
              onTriggerRecovery={onTriggerRecovery}
              onTriggerConnectionFlow={onTriggerConnectionFlow}
              onJumpToLiveRoom={onJumpToLiveRoom}
            />
            <div
              className="hidden sm:flex items-center gap-2 rounded-lg border border-[#064735]/15 bg-[#F8F6F0] px-3 py-1.5 text-xs font-medium text-[#082D23]"
              title={`Signed in via PLCC ONE (${member.email})`}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#064735] text-[11px] font-semibold text-white">
                {member.initials}
              </span>
              <span className="whitespace-nowrap">{member.fullName}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Banner — Ivory & White dominant with refined Emerald/Gold accents */}
        <section className="border-b border-[#064735]/10 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              <div className="flex flex-col justify-center lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#064735]">
                  Promised Land Christian Center · Ka Link Extension
                </p>
                <h1 className="mt-3 font-serif-heading text-3xl font-semibold tracking-tight text-[#082D23] sm:text-5xl leading-[1.12] [text-wrap:balance]">
                  Same Church. Same Prayer. More Room.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#202923]/80">
                  When a live PLCC Ka Link prayer room reaches its 10,000-participant capacity,
                  PLCC Overflow automatically routes arriving members into an extended sanctuary
                  room—keeping the exact same prayer leader, live audio stream, and shared prayer
                  wall.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#active-rooms"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#064735] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#082D23] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064735] whitespace-nowrap"
                  >
                    <span>Browse Authorized Rooms</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <button
                    type="button"
                    onClick={onJumpToLiveRoom}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#064735]/20 bg-[#F8F6F0] px-5 py-2.5 text-sm font-medium text-[#082D23] transition-colors hover:border-[#D4AF37] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064735] whitespace-nowrap"
                  >
                    <Radio className="h-4 w-4 text-[#064735]" />
                    <span>Enter Featured Overflow Room</span>
                  </button>
                </div>

                {/* Quiet unboxed summary metrics */}
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#064735]/10 pt-5 text-sm text-[#202923]/75">
                  <div>
                    <span className="font-semibold text-[#082D23] tabular-nums">
                      {activeOverflowCount}
                    </span>{' '}
                    rooms currently in overflow
                  </div>
                  <span aria-hidden="true" className="text-[#064735]/30">·</span>
                  <div>
                    <span className="font-semibold text-[#082D23] tabular-nums">
                      {totalPrayingNow.toLocaleString()}
                    </span>{' '}
                    members praying together
                  </div>
                  <span aria-hidden="true" className="text-[#064735]/30">·</span>
                  <div>
                    <span className="font-semibold text-[#082D23] tabular-nums">10,000</span>{' '}
                    main room capacity threshold
                  </div>
                </div>
              </div>

              {/* Right Column: Clean Sanctuary Visual Preview */}
              <div className="lg:col-span-5 flex">
                <div className="relative flex w-full flex-col justify-between overflow-hidden rounded-2xl bg-[#082D23] p-6 text-white shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#F3DC86]">
                      Featured Live Session · Demonstration
                    </span>
                    <span className="text-xs font-medium text-white/80 tabular-nums">
                      14,732 praying
                    </span>
                  </div>

                  <div className="my-6">
                    <div className="relative overflow-hidden rounded-xl border border-white/10">
                      <img
                        src="/assets/aistudio/PLCC_Ka_Link_Overflow_Prayer_Room_c3bfee4b.png"
                        alt="PLCC Overflow live prayer room preview"
                        referrerPolicy="no-referrer"
                        className="h-44 w-full object-cover object-top"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#082D23]/85 via-[#082D23]/20 to-transparent" />
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                        <div>
                          <p className="text-xs text-[#F3DC86] font-medium">
                            Upper Prayer Room
                          </p>
                          <p className="font-serif-heading text-lg font-semibold text-white">
                            Overflow 01 Active
                          </p>
                        </div>
                        <span className="rounded-md bg-white/15 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm tabular-nums">
                          4,732 / 10,000
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-white/80">
                    Overflow rooms share synchronized sanctuary audio and moderation with the main
                    Ka Link room. No separate overflow number selection is required.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How Automatic Overflow Works — 3-step clean ivory band */}
        <section id="how-overflow-works" className="border-b border-[#064735]/10 bg-[#F8F6F0]">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-[#064735]/10 bg-white p-6">
                <p className="text-xs font-semibold text-[#064735]">01. Automatic Routing</p>
                <h2 className="mt-2 font-serif-heading text-xl font-semibold text-[#082D23]">
                  Zero Manual Selection
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#202923]/75">
                  Select your authorized Ka Link prayer room as usual. When the 10,000-seat main
                  room is full, PLCC Overflow places you into the next available overflow tier
                  automatically.
                </p>
              </div>
              <div className="rounded-2xl border border-[#064735]/10 bg-white p-6">
                <p className="text-xs font-semibold text-[#064735]">02. Synchronized Worship</p>
                <h2 className="mt-2 font-serif-heading text-xl font-semibold text-[#082D23]">
                  Same Altar &amp; Audio
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#202923]/75">
                  Every overflow room receives the identical live audio, speaker view, and
                  announcements from the primary Ka Link session without mixing unrelated rooms.
                </p>
              </div>
              <div className="rounded-2xl border border-[#064735]/10 bg-white p-6">
                <p className="text-xs font-semibold text-[#064735]">03. Listener Sanctuary</p>
                <h2 className="mt-2 font-serif-heading text-xl font-semibold text-[#082D23]">
                  Guided Participation
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#202923]/75">
                  Members join as listeners by default with live chat, Amen reactions, prayer
                  requests, raised hands, and an integrated Bible reader that keeps audio playing.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Active Ka Link Rooms Directory */}
        <section id="active-rooms" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-serif-heading text-2xl font-semibold text-[#082D23] sm:text-3xl">
                Authorized Ka Link Prayer Rooms
              </h2>
              <p className="mt-1.5 text-sm text-[#202923]/75">
                Showing rooms authorized for <span className="font-medium text-[#082D23]">{member.fullName}</span>. Each session manages its own independent overflow capacity.
              </p>
            </div>
            <p className="text-xs text-[#202923]/60">
              Demonstration mode · Simulated room telemetry &amp; attendance
            </p>
          </div>

          {/* Search & Category Controls */}
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#064735]/10 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#064735]/60" />
              <input
                type="search"
                value={filters.searchQuery}
                onChange={(e) => onUpdateFilters({ searchQuery: e.target.value })}
                placeholder="Search by room name, speaker, or focus..."
                aria-label="Search authorized Ka Link rooms"
                className="w-full rounded-xl border border-[#064735]/15 bg-[#F8F6F0]/60 py-2.5 pl-10 pr-4 text-sm text-[#202923] placeholder:text-[#202923]/50 focus:border-[#064735] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#F8F6F0] p-1">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onUpdateFilters({ category })}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      filters.category === category
                        ? 'bg-[#064735] text-white shadow-xs'
                        : 'text-[#202923]/75 hover:text-[#082D23]'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  onUpdateFilters({ onlyLiveOverflow: !filters.onlyLiveOverflow })
                }
                aria-pressed={filters.onlyLiveOverflow}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filters.onlyLiveOverflow
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#082D23]'
                    : 'border-[#064735]/15 bg-white text-[#202923]/80 hover:border-[#064735]/40'
                }`}
              >
                <Filter className="h-3.5 w-3.5" />
                <span>Overflow Active Only</span>
              </button>
            </div>
          </div>

          {/* State Handling: Loading, Offline, Error, Unauthorized, Empty, Ready */}
          <div className="mt-6">
            {filters.simulatedLoadState === 'loading' && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#064735]/10 bg-white p-6 animate-pulse"
                  >
                    <div className="h-4 w-32 rounded bg-[#064735]/10" />
                    <div className="mt-4 h-6 w-3/4 rounded bg-[#064735]/15" />
                    <div className="mt-3 h-4 w-full rounded bg-[#064735]/10" />
                    <div className="mt-2 h-4 w-5/6 rounded bg-[#064735]/10" />
                    <div className="mt-6 h-11 w-full rounded-xl bg-[#064735]/15" />
                  </div>
                ))}
              </div>
            )}

            {filters.simulatedLoadState === 'offline' && (
              <div className="rounded-2xl border border-[#064735]/15 bg-white p-10 text-center">
                <WifiOff className="mx-auto h-10 w-10 text-[#064735]" />
                <h3 className="mt-4 font-serif-heading text-xl font-semibold text-[#082D23]">
                  You appear to be offline
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#202923]/75">
                  Please check your internet connection to view live Ka Link sessions and connect to
                  PLCC Overflow.
                </p>
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ simulatedLoadState: 'ready' })}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#064735] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#082D23]"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Retry Connection</span>
                </button>
              </div>
            )}

            {filters.simulatedLoadState === 'error' && (
              <div className="rounded-2xl border border-amber-600/25 bg-white p-10 text-center">
                <ShieldAlert className="mx-auto h-10 w-10 text-amber-700" />
                <h3 className="mt-4 font-serif-heading text-xl font-semibold text-[#082D23]">
                  Unable to load active Ka Link rooms
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#202923]/75">
                  We could not reach the session directory. Your active prayer sessions remain
                  unaffected on Ka Link.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onUpdateFilters({ simulatedLoadState: 'ready' })}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#064735] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#082D23]"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Reload Directory</span>
                  </button>
                  <a
                    href={PLCC_ENDPOINTS.kaLinkMain}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#064735]/20 bg-[#F8F6F0] px-5 py-2.5 text-sm font-medium text-[#082D23] hover:bg-white"
                  >
                    <span>Return to Ka Link</span>
                  </a>
                </div>
              </div>
            )}

            {filters.simulatedLoadState === 'unauthorized' && (
              <div className="rounded-2xl border border-[#064735]/15 bg-white p-10 text-center">
                <ShieldAlert className="mx-auto h-10 w-10 text-[#064735]" />
                <h3 className="mt-4 font-serif-heading text-xl font-semibold text-[#082D23]">
                  PLCC ONE Member Verification Required
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#202923]/75">
                  Your session token needs verification with PLCC ONE to display authorized ministry
                  and prayer rooms.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onUpdateFilters({ simulatedLoadState: 'ready' })}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#064735] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#082D23]"
                  >
                    <span>Restore Authorized Session</span>
                  </button>
                  <a
                    href={PLCC_ENDPOINTS.kaLinkMain}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#064735]/20 bg-[#F8F6F0] px-5 py-2.5 text-sm font-medium text-[#082D23]"
                  >
                    <span>Open Ka Link</span>
                  </a>
                </div>
              </div>
            )}

            {filters.simulatedLoadState === 'ready' && filteredRooms.length === 0 && (
              <div className="rounded-2xl border border-[#064735]/15 bg-white p-10 text-center">
                <Search className="mx-auto h-9 w-9 text-[#064735]/60" />
                <h3 className="mt-4 font-serif-heading text-xl font-semibold text-[#082D23]">
                  No matching prayer rooms found
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#202923]/75">
                  Try clearing your search filter or viewing all authorized Ka Link rooms.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateFilters({
                      searchQuery: '',
                      category: 'All Rooms',
                      onlyLiveOverflow: false,
                    })
                  }
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#064735]/20 bg-[#F8F6F0] px-4 py-2 text-sm font-medium text-[#082D23] hover:bg-white"
                >
                  Reset Filters
                </button>
              </div>
            )}

            {filters.simulatedLoadState === 'ready' && filteredRooms.length > 0 && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredRooms.map((room) => {
                  const statusMeta = getStatusLabel(room);
                  const activeOverflow = room.overflowRooms.filter((o) => o.isAcceptingMembers);
                  return (
                    <article
                      key={room.originalRoomId}
                      className="flex flex-col justify-between rounded-2xl border border-[#064735]/12 bg-white p-6 transition-shadow hover:shadow-md"
                    >
                      <div>
                        {/* Quiet unboxed metadata line */}
                        <div className="flex items-center justify-between gap-2 text-xs text-[#202923]/70">
                          <span className="font-medium text-[#064735]">{room.category}</span>
                          <span className="flex items-center gap-1.5 tabular-nums">
                            {room.isAudioOnlySession ? (
                              <>
                                <Headphones className="h-3.5 w-3.5 text-[#064735]" />
                                <span>Audio Room</span>
                              </>
                            ) : (
                              <>
                                <Video className="h-3.5 w-3.5 text-[#064735]" />
                                <span>Video + Audio</span>
                              </>
                            )}
                          </span>
                        </div>

                        <h3 className="mt-2.5 font-serif-heading text-xl font-semibold text-[#082D23]">
                          {room.originalRoomName}
                        </h3>

                        <p className="mt-1.5 text-xs font-medium text-[#064735]">
                          {statusMeta.label}
                        </p>

                        <p className="mt-3 text-sm leading-relaxed text-[#202923]/75">
                          {room.description}
                        </p>

                        {/* Current Leader & Attendance Summary */}
                        <div className="mt-5 space-y-2.5 border-t border-[#064735]/10 pt-4 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[#202923]/65">Prayer Leader</span>
                            <span className="font-medium text-[#082D23] truncate">
                              {room.currentSpeaker.name}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[#202923]/65">Total Attendance</span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[#082D23] tabular-nums">
                              <Users className="h-3.5 w-3.5 text-[#064735]" />
                              {room.totalSessionParticipants.toLocaleString()}
                            </span>
                          </div>

                          {room.overflowRooms.length > 0 ? (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[#202923]/65">Available Overflow</span>
                              <span className="font-medium text-[#064735] tabular-nums">
                                {activeOverflow.map((o) => o.designation).join(', ') ||
                                  `${room.overflowRooms.length} active`}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[#202923]/65">Main Room Capacity</span>
                              <span className="font-medium text-[#202923] tabular-nums">
                                {room.mainRoomParticipants.toLocaleString()} /{' '}
                                {room.mainRoomCapacity.toLocaleString()}
                              </span>
                            </div>
                          )}

                          {room.durationSeconds > 0 && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[#202923]/65">Session Duration</span>
                              <span className="font-medium text-[#202923] tabular-nums">
                                {formatDurationClock(room.durationSeconds)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-6">
                        <button
                          type="button"
                          onClick={() => onJoinRoom(room)}
                          className={`flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064735] ${
                            room.status === 'live_overflow_active'
                              ? 'bg-[#064735] text-white hover:bg-[#082D23]'
                              : room.status === 'live_open'
                                ? 'border border-[#064735] bg-white text-[#064735] hover:bg-[#064735] hover:text-white'
                                : 'border border-[#064735]/20 bg-[#F8F6F0] text-[#082D23] hover:bg-white'
                          }`}
                        >
                          <span>
                            {room.status === 'live_overflow_active'
                              ? 'Join via Overflow'
                              : room.status === 'waiting_for_host'
                                ? 'Enter Waiting Room'
                                : 'Join Session'}
                          </span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[#064735]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-[#202923]/70 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#064735]" />
            <span>
              Promised Land Christian Center · PLCC Overflow ({PLCC_ENDPOINTS.overflowApp})
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={PLCC_ENDPOINTS.kaLinkMain}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#064735] underline-offset-4 hover:underline"
            >
              Return to Ka Link
            </a>
            <span aria-hidden="true">·</span>
            <span>Prototype uses demonstration data</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
