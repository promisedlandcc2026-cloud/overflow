import React, { useMemo, useRef, useState } from 'react';
import {
  BookHeart,
  BookOpen,
  Check,
  CheckCheck,
  CheckCircle2,
  Copy,
  Hand,
  Heart,
  Lock,
  Megaphone,
  MessageSquare,
  Mic,
  MicOff,
  PanelRightClose,
  Plus,
  Quote,
  ScrollText,
  Search,
  Send,
  ShieldCheck,
  Smile,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { isPraiseOrAmenDeclaration, journalService } from '../../services/plccServices';
import type {
  ChatMessage,
  JournalEntryKind,
  MemberProfile,
  ParticipantItem,
  PastorNotesSection,
  PrayerJournalEntry,
  PrayerRequestItem,
  SessionAnnouncement,
  SidePanelTab,
  TestimonialCategory,
  TestimonialItem,
} from '../../types/overflow';

interface RoomSidePanelProps {
  activeTab: SidePanelTab;
  onChangeTab: (tab: SidePanelTab) => void;
  onCollapseDesktop?: () => void;
  roomName: string;
  overflowDesignation: string;
  member: MemberProfile;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  prayers: PrayerRequestItem[];
  onSubmitPrayer: (
    category: PrayerRequestItem['category'],
    text: string,
    anonymous: boolean,
  ) => void;
  onTogglePraying: (prayerId: string) => void;
  testimonials: TestimonialItem[];
  onSubmitTestimonial: (
    category: TestimonialCategory,
    storyText: string,
    anonymous: boolean,
  ) => void;
  onToggleTestimonialAmen: (testimonialId: string) => void;
  pastorNotes: PastorNotesSection[];
  onOpenBible?: () => void;
  participants: ParticipantItem[];
  announcements: SessionAnnouncement[];
  isModeratorApprovedToSpeak: boolean;
  onToggleModeratorApproval: () => void;
  totalSessionParticipants: number;
  overflowParticipantsCount: number;
}

const QUICK_EMOJIS = ['🙏', '🙌', '🔥', '❤️', '✝️'];

const EMOJI_PALETTE = [
  { emoji: '🙏', label: 'Prayer' },
  { emoji: '🙌', label: 'Praise' },
  { emoji: '🔥', label: 'Anointing' },
  { emoji: '❤️', label: 'Love' },
  { emoji: '✝️', label: 'Cross' },
  { emoji: '🕊️', label: 'Peace' },
  { emoji: '✨', label: 'Glory' },
  { emoji: '📖', label: 'Scripture' },
  { emoji: '🎶', label: 'Worship' },
  { emoji: '👏', label: 'Applaud' },
  { emoji: '😇', label: 'Blessed' },
  { emoji: '🌿', label: 'Grace' },
];

const PRAYER_CATEGORIES: Array<'All' | PrayerRequestItem['category']> = [
  'All',
  'Healing',
  'Family',
  'Guidance',
  'Breakthrough',
  'Thanksgiving',
];

const TESTIMONIAL_CATEGORIES: Array<'All' | TestimonialCategory> = [
  'All',
  'Healing',
  'Provision',
  'Peace',
  'Salvation',
  'Deliverance',
];

const MAX_TESTIMONY_LENGTH = 280;

export const RoomSidePanel: React.FC<RoomSidePanelProps> = ({
  activeTab,
  onChangeTab,
  onCollapseDesktop,
  roomName,
  overflowDesignation,
  messages,
  onSendMessage,
  prayers,
  onSubmitPrayer,
  onTogglePraying,
  testimonials,
  onSubmitTestimonial,
  onToggleTestimonialAmen,
  pastorNotes,
  onOpenBible,
  participants,
  announcements,
  isModeratorApprovedToSpeak,
  onToggleModeratorApproval,
  totalSessionParticipants,
  overflowParticipantsCount,
}) => {
  const [chatInput, setChatInput] = useState('');
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [praiseAmenFilterOnly, setPraiseAmenFilterOnly] = useState(false);

  const [showPrayerComposer, setShowPrayerComposer] = useState(false);
  const [newPrayerText, setNewPrayerText] = useState('');
  const [newPrayerCategory, setNewPrayerCategory] =
    useState<PrayerRequestItem['category']>('Healing');
  const [postPrayerAnonymous, setPostPrayerAnonymous] = useState(false);
  const [prayerFilter, setPrayerFilter] = useState<'All' | PrayerRequestItem['category']>('All');

  // Testimonial Wall state
  const [showTestimonialComposer, setShowTestimonialComposer] = useState(false);
  const [newTestimonyText, setNewTestimonyText] = useState('');
  const [newTestimonyCategory, setNewTestimonyCategory] =
    useState<TestimonialCategory>('Healing');
  const [postTestimonyAnonymous, setPostTestimonyAnonymous] = useState(false);
  const [testimonialFilter, setTestimonialFilter] = useState<'All' | TestimonialCategory>('All');

  // Personal Private Prayer Journal state (persisted locally on member's device)
  const [journalEntries, setJournalEntries] = useState<PrayerJournalEntry[]>(() =>
    journalService.loadEntries(),
  );
  const [journalFilter, setJournalFilter] = useState<'all' | JournalEntryKind>('all');
  const [showJournalComposer, setShowJournalComposer] = useState(false);
  const [journalKind, setJournalKind] = useState<JournalEntryKind>('intercession');
  const [journalTitle, setJournalTitle] = useState('');
  const [journalNote, setJournalNote] = useState('');

  const [participantSearch, setParticipantSearch] = useState('');
  const [participantFilter, setParticipantFilter] = useState<'all' | 'leaders' | 'hands'>('all');

  // Pastor Notes follow-along checked points & clipboard confirmation
  const [checkedNoteBulletIds, setCheckedNoteBulletIds] = useState<string[]>([]);
  const [notesCopied, setNotesCopied] = useState(false);

  const [readAnnouncementIds, setReadAnnouncementIds] = useState<string[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const unreadAnnouncementCount = announcements.filter(
    (a) => !readAnnouncementIds.includes(a.id),
  ).length;

  const raisedHandsCount = participants.filter((p) => p.isHandRaised).length;

  const praiseAmenMessages = useMemo(
    () => messages.filter((msg) => isPraiseOrAmenDeclaration(msg)),
    [messages],
  );

  const displayedMessages = praiseAmenFilterOnly ? praiseAmenMessages : messages;

  const filteredPrayers = useMemo(() => {
    if (prayerFilter === 'All') return prayers;
    return prayers.filter((p) => p.category === prayerFilter);
  }, [prayers, prayerFilter]);

  const filteredTestimonials = useMemo(() => {
    if (testimonialFilter === 'All') return testimonials;
    return testimonials.filter((t) => t.category === testimonialFilter);
  }, [testimonials, testimonialFilter]);

  const filteredJournalEntries = useMemo(() => {
    if (journalFilter === 'all') return journalEntries;
    return journalEntries.filter((entry) => entry.kind === journalFilter);
  }, [journalEntries, journalFilter]);

  const filteredParticipants = useMemo(() => {
    return participants.filter((p) => {
      if (participantFilter === 'leaders') {
        if (p.role !== 'Prayer Leader' && p.role !== 'Moderator' && p.role !== 'Approved Speaker') {
          return false;
        }
      } else if (participantFilter === 'hands' && !p.isHandRaised) {
        return false;
      }

      if (!participantSearch.trim()) return true;
      const q = participantSearch.toLowerCase();
      return (
        p.fullName.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.locationLabel.toLowerCase().includes(q)
      );
    });
  }, [participants, participantFilter, participantSearch]);

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setChatInput('');
    setEmojiPickerOpen(false);
    window.setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handlePrayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPrayerText.trim();
    if (!trimmed) return;
    onSubmitPrayer(newPrayerCategory, trimmed, postPrayerAnonymous);
    setNewPrayerText('');
    setPostPrayerAnonymous(false);
    setShowPrayerComposer(false);
  };

  const handleTestimonialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTestimonyText.trim();
    if (!trimmed) return;
    onSubmitTestimonial(
      newTestimonyCategory,
      trimmed.slice(0, MAX_TESTIMONY_LENGTH),
      postTestimonyAnonymous,
    );
    setNewTestimonyText('');
    setPostTestimonyAnonymous(false);
    setShowTestimonialComposer(false);
  };

  const handleSaveJournalEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedNote = journalNote.trim();
    const trimmedTitle = journalTitle.trim();
    if (!trimmedNote && !trimmedTitle) return;

    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const newEntry: PrayerJournalEntry = {
      id: `jrn-${Date.now()}`,
      kind: journalKind,
      title:
        trimmedTitle ||
        (journalKind === 'answered' ? 'Answered Prayer Thanksgiving' : 'Personal Intercession'),
      note: trimmedNote || trimmedTitle,
      roomName,
      createdAtIso: now.toISOString(),
      createdAtLabel: `Today · ${timeLabel}`,
      answeredAtLabel: journalKind === 'answered' ? 'Answered Today' : undefined,
    };

    const next = [newEntry, ...journalEntries];
    setJournalEntries(next);
    journalService.saveEntries(next);
    setJournalTitle('');
    setJournalNote('');
    setShowJournalComposer(false);
  };

  const handleMarkJournalAnswered = (entryId: string) => {
    const next = journalEntries.map((entry) =>
      entry.id === entryId
        ? {
            ...entry,
            kind: 'answered' as const,
            answeredAtLabel: 'Answered Today',
          }
        : entry,
    );
    setJournalEntries(next);
    journalService.saveEntries(next);
  };

  const handleDeleteJournalEntry = (entryId: string) => {
    const next = journalEntries.filter((entry) => entry.id !== entryId);
    setJournalEntries(next);
    journalService.saveEntries(next);
  };

  const insertEmoji = (emoji: string) => {
    setChatInput((prev) => `${prev}${emoji} `);
  };

  const toggleNoteBulletChecked = (bulletId: string) => {
    setCheckedNoteBulletIds((prev) =>
      prev.includes(bulletId) ? prev.filter((id) => id !== bulletId) : [...prev, bulletId],
    );
  };

  const handleCopyPastorOutline = (section: PastorNotesSection) => {
    const formatted = [
      `${section.title} (${section.speakerName})`,
      `Scripture: ${section.themeScripture}`,
      ...section.bullets.map(
        (b) =>
          `- ${b.heading ? `${b.heading}: ` : ''}${b.text}${b.scriptureRef ? ` [${b.scriptureRef}]` : ''}`,
      ),
    ].join('\n');
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(formatted);
    }
    setNotesCopied(true);
    window.setTimeout(() => setNotesCopied(false), 2000);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Panel Top Header with Collapse Button (Desktop) */}
      {onCollapseDesktop && (
        <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">
              Sanctuary Fellowship
            </p>
            <p className="text-[11px] text-white/60 truncate">
              {roomName} · {overflowDesignation}
            </p>
          </div>
          <button
            type="button"
            onClick={onCollapseDesktop}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Collapse side panel"
            title="Collapse panel"
          >
            <PanelRightClose className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 5 Tabs: Live Chat, Prayer Requests, Personal Journal, Participants, Announcements */}
      <div
        className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#051F18] p-1 scrollbar-thin"
        role="tablist"
        aria-label="Room panel tabs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'chat'}
          onClick={() => onChangeTab('chat')}
          className={`flex min-h-[36px] shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
            activeTab === 'chat'
              ? 'bg-[#F3DC86] text-[#082D23] font-semibold'
              : 'text-white/75 hover:text-white'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5 shrink-0" />
          <span>Chat</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'prayer_requests'}
          onClick={() => onChangeTab('prayer_requests')}
          className={`flex min-h-[36px] shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
            activeTab === 'prayer_requests'
              ? 'bg-[#F3DC86] text-[#082D23] font-semibold'
              : 'text-white/75 hover:text-white'
          }`}
        >
          <Heart className="h-3.5 w-3.5 shrink-0" />
          <span>Prayers</span>
          <span className="rounded-full bg-red-600 px-1.5 py-0.2 text-[10px] font-semibold text-white tabular-nums">
            {prayers.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'testimonials'}
          onClick={() => onChangeTab('testimonials')}
          className={`flex min-h-[36px] shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
            activeTab === 'testimonials'
              ? 'bg-[#F3DC86] text-[#082D23] font-semibold'
              : 'text-white/75 hover:text-white'
          }`}
        >
          <Quote className="h-3.5 w-3.5 shrink-0" />
          <span>Testimonies</span>
          {testimonials.length > 0 && (
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-semibold tabular-nums ${
                activeTab === 'testimonials'
                  ? 'bg-[#082D23] text-[#F3DC86]'
                  : 'bg-[#D4AF37]/25 text-[#F3DC86]'
              }`}
            >
              {testimonials.length}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pastor_notes'}
          onClick={() => onChangeTab('pastor_notes')}
          className={`flex min-h-[36px] shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
            activeTab === 'pastor_notes'
              ? 'bg-[#F3DC86] text-[#082D23] font-semibold'
              : 'text-white/75 hover:text-white'
          }`}
        >
          <ScrollText className="h-3.5 w-3.5 shrink-0" />
          <span>Pastor Notes</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'prayer_journal'}
          onClick={() => onChangeTab('prayer_journal')}
          className={`flex min-h-[36px] shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
            activeTab === 'prayer_journal'
              ? 'bg-[#F3DC86] text-[#082D23] font-semibold'
              : 'text-white/75 hover:text-white'
          }`}
        >
          <BookHeart className="h-3.5 w-3.5 shrink-0" />
          <span>Journal</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'participants'}
          onClick={() => onChangeTab('participants')}
          className={`flex min-h-[36px] shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
            activeTab === 'participants'
              ? 'bg-[#F3DC86] text-[#082D23] font-semibold'
              : 'text-white/75 hover:text-white'
          }`}
        >
          <Users className="h-3.5 w-3.5 shrink-0" />
          <span>People</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'announcements'}
          onClick={() => onChangeTab('announcements')}
          className={`relative flex min-h-[36px] shrink-0 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
            activeTab === 'announcements'
              ? 'bg-[#F3DC86] text-[#082D23] font-semibold'
              : 'text-white/75 hover:text-white'
          }`}
        >
          <Megaphone className="h-3.5 w-3.5 shrink-0" />
          <span>Updates</span>
          {unreadAnnouncementCount > 0 && activeTab !== 'announcements' && (
            <span className="rounded-full bg-[#D4AF37] px-1.5 text-[10px] font-bold text-[#082D23] tabular-nums">
              {unreadAnnouncementCount}
            </span>
          )}
        </button>
      </div>

      {/* Tab Content Area */}
      <div className="mt-3 flex-1 overflow-y-auto pr-1 scrollbar-thin space-y-3 min-h-[260px]">
        {/* 1. LIVE CHAT TAB */}
        {activeTab === 'chat' && (
          <>
            {/* Praise & Amen Filter Toggle Bar */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#051F18]/80 px-2.5 py-2">
              <span className="text-[11px] text-white/65 truncate">
                {praiseAmenFilterOnly
                  ? `${displayedMessages.length} praise & 'Amen' declarations`
                  : `${roomName} · ${overflowDesignation}`}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={praiseAmenFilterOnly}
                onClick={() => setPraiseAmenFilterOnly((prev) => !prev)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  praiseAmenFilterOnly
                    ? 'border-[#D4AF37] bg-[#D4AF37] text-[#082D23] font-semibold'
                    : 'border-white/15 bg-white/5 text-white/85 hover:border-[#D4AF37]/50 hover:bg-white/10'
                }`}
              >
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>Praise &amp; Amen Only</span>
                <span className="tabular-nums opacity-80">({praiseAmenMessages.length})</span>
              </button>
            </div>

            {displayedMessages.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#051F18]/60 p-6 text-center text-xs text-white/70">
                <p>No praise or “Amen” worship declarations yet in this session.</p>
                {praiseAmenFilterOnly && (
                  <button
                    type="button"
                    onClick={() => setPraiseAmenFilterOnly(false)}
                    className="mt-3 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#F3DC86] hover:bg-white/10"
                  >
                    Show All Messages
                  </button>
                )}
              </div>
            ) : (
              displayedMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="flex items-start gap-2.5 rounded-xl px-2 py-1.5 hover:bg-white/5"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      msg.isOwnMessage
                        ? 'bg-[#D4AF37] text-[#082D23]'
                        : msg.senderRole === 'moderator'
                          ? 'bg-amber-600 text-white'
                          : 'bg-[#064735] text-[#F3DC86]'
                    }`}
                  >
                    {msg.senderInitials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-xs font-semibold text-white truncate">
                          {msg.senderName}
                        </span>
                        {msg.senderRole === 'moderator' && (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-[#F3DC86]">
                            Mod
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-white/50 tabular-nums shrink-0">
                        {msg.timestampLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-white/85 break-words">
                      {msg.text}
                    </p>
                  </div>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </>
        )}

        {/* 2. PRAYER REQUESTS TAB */}
        {activeTab === 'prayer_requests' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-1">
              <p className="text-xs text-white/75">
                Shared with main Ka Link intercessors
              </p>
              <button
                type="button"
                onClick={() => setShowPrayerComposer((prev) => !prev)}
                className="min-h-[34px] rounded-lg bg-[#D4AF37] px-2.5 py-1 text-xs font-semibold text-[#082D23] hover:bg-[#F3DC86]"
              >
                {showPrayerComposer ? 'Cancel' : '+ Submit Prayer'}
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
              {PRAYER_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPrayerFilter(cat)}
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    prayerFilter === cat
                      ? 'bg-[#F3DC86] text-[#082D23]'
                      : 'bg-white/5 text-white/75 hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {showPrayerComposer && (
              <form
                onSubmit={handlePrayerSubmit}
                className="space-y-2.5 rounded-xl border border-[#D4AF37]/30 bg-[#051F18] p-3"
              >
                <select
                  value={newPrayerCategory}
                  onChange={(e) =>
                    setNewPrayerCategory(e.target.value as PrayerRequestItem['category'])
                  }
                  aria-label="Prayer request category"
                  className="w-full rounded-lg border border-white/15 bg-[#082D23] px-2.5 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="Healing">Healing</option>
                  <option value="Family">Family</option>
                  <option value="Guidance">Guidance</option>
                  <option value="Breakthrough">Breakthrough</option>
                  <option value="Thanksgiving">Thanksgiving</option>
                </select>
                <textarea
                  rows={3}
                  value={newPrayerText}
                  onChange={(e) => setNewPrayerText(e.target.value)}
                  placeholder="Share your prayer request with the sanctuary..."
                  className="w-full rounded-lg border border-white/15 bg-[#082D23] p-2.5 text-xs text-white placeholder:text-white/45 focus:border-[#D4AF37] focus:outline-none"
                />
                <label className="flex items-center gap-2 text-[11px] text-white/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={postPrayerAnonymous}
                    onChange={(e) => setPostPrayerAnonymous(e.target.checked)}
                    className="rounded border-white/25 accent-[#D4AF37]"
                  />
                  <span>Display as “Overflow Member”</span>
                </label>
                <button
                  type="submit"
                  className="min-h-[38px] w-full rounded-lg bg-[#D4AF37] py-2 text-xs font-semibold text-[#082D23] hover:bg-[#F3DC86]"
                >
                  Send Prayer Request
                </button>
              </form>
            )}

            {filteredPrayers.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#051F18]/60 p-6 text-center text-xs text-white/65">
                No prayer requests in the “{prayerFilter}” category yet.
              </div>
            ) : (
              filteredPrayers.map((prayer) => (
                <div
                  key={prayer.id}
                  className="rounded-xl border border-white/10 bg-[#051F18]/80 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#064735] text-[10px] font-semibold text-[#F3DC86]">
                        {prayer.requesterInitials}
                      </span>
                      <span className="text-xs font-semibold text-white truncate">
                        {prayer.requesterName}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#F3DC86]">{prayer.category}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-white/85">
                    {prayer.requestText}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-white/55">
                    <span>{prayer.submittedAtLabel}</span>
                    <button
                      type="button"
                      onClick={() => onTogglePraying(prayer.id)}
                      className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        prayer.hasPrayed
                          ? 'bg-[#D4AF37] text-[#082D23] font-semibold'
                          : 'border border-white/15 bg-white/5 text-white hover:bg-white/10'
                      }`}
                    >
                      <Heart className="h-3 w-3" />
                      <span className="tabular-nums">
                        {prayer.hasPrayed ? 'Praying' : 'Pray With'} · {prayer.prayingCount}
                      </span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 2B. TESTIMONIAL WALL TAB */}
        {activeTab === 'testimonials' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/25 bg-[#051F18] px-3 py-2.5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  Testimonial Wall
                </p>
                <p className="text-[10px] text-white/65 truncate">
                  Stories of God’s goodness during this watch
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTestimonialComposer((prev) => !prev)}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[#D4AF37] px-2.5 py-1 text-xs font-semibold text-[#082D23] hover:bg-[#F3DC86]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showTestimonialComposer ? 'Cancel' : 'Share'}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
              {TESTIMONIAL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTestimonialFilter(cat)}
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    testimonialFilter === cat
                      ? 'bg-[#F3DC86] text-[#082D23]'
                      : 'bg-white/5 text-white/75 hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {showTestimonialComposer && (
              <form
                onSubmit={handleTestimonialSubmit}
                className="space-y-2.5 rounded-xl border border-[#D4AF37]/30 bg-[#051F18] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="testimony-category"
                    className="text-[11px] font-medium text-[#F3DC86]"
                  >
                    Category
                  </label>
                  <span className="text-[10px] text-white/55 tabular-nums">
                    {newTestimonyText.length}/{MAX_TESTIMONY_LENGTH}
                  </span>
                </div>
                <select
                  id="testimony-category"
                  value={newTestimonyCategory}
                  onChange={(e) =>
                    setNewTestimonyCategory(e.target.value as TestimonialCategory)
                  }
                  className="w-full rounded-lg border border-white/15 bg-[#082D23] px-2.5 py-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="Healing">Healing</option>
                  <option value="Provision">Provision</option>
                  <option value="Peace">Peace</option>
                  <option value="Salvation">Salvation</option>
                  <option value="Deliverance">Deliverance</option>
                </select>
                <textarea
                  rows={3}
                  maxLength={MAX_TESTIMONY_LENGTH}
                  value={newTestimonyText}
                  onChange={(e) => setNewTestimonyText(e.target.value)}
                  placeholder="Share a brief testimony of what God has done..."
                  aria-label="Write your testimony"
                  className="w-full rounded-lg border border-white/15 bg-[#082D23] p-2.5 text-xs text-white placeholder:text-white/45 focus:border-[#D4AF37] focus:outline-none"
                />
                <label className="flex items-center gap-2 text-[11px] text-white/75 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={postTestimonyAnonymous}
                    onChange={(e) => setPostTestimonyAnonymous(e.target.checked)}
                    className="rounded border-white/25 accent-[#D4AF37]"
                  />
                  <span>Post as “Overflow Member”</span>
                </label>
                <button
                  type="submit"
                  disabled={!newTestimonyText.trim()}
                  className="min-h-[38px] w-full rounded-lg bg-[#D4AF37] py-2 text-xs font-semibold text-[#082D23] hover:bg-[#F3DC86] disabled:opacity-50"
                >
                  Post to Testimonial Wall
                </button>
              </form>
            )}

            {filteredTestimonials.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#051F18]/60 p-6 text-center">
                <Quote className="mx-auto h-7 w-7 text-[#F3DC86]/60" />
                <p className="mt-2.5 text-xs font-medium text-white">
                  No testimonies in “{testimonialFilter}” yet
                </p>
                <p className="mt-1 text-[11px] text-white/65">
                  Encourage the sanctuary by sharing a brief praise report from this live watch.
                </p>
              </div>
            ) : (
              filteredTestimonials.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-[#D4AF37]/20 bg-[#051F18]/85 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#064735] text-[10px] font-semibold text-[#F3DC86]">
                        {item.authorInitials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {item.authorName}
                        </p>
                        <p className="text-[10px] text-white/55 truncate">
                          {item.locationLabel}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-md bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-semibold text-[#F3DC86]">
                      {item.category}
                    </span>
                  </div>

                  <p className="mt-2.5 border-l-2 border-[#D4AF37]/50 pl-2.5 text-xs leading-relaxed text-white/90">
                    “{item.storyText}”
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-white/55">
                    <span>{item.postedAtLabel}</span>
                    <button
                      type="button"
                      onClick={() => onToggleTestimonialAmen(item.id)}
                      className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        item.hasAmened
                          ? 'bg-[#D4AF37] text-[#082D23] font-semibold'
                          : 'border border-white/15 bg-white/5 text-white hover:bg-white/10'
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      <span className="tabular-nums">
                        {item.hasAmened ? 'Amened' : 'Amen'} · {item.amenCount}
                      </span>
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* 2C. PASTOR NOTES TAB */}
        {activeTab === 'pastor_notes' && (
          <div className="space-y-3">
            {pastorNotes.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#051F18]/60 p-6 text-center">
                <ScrollText className="mx-auto h-7 w-7 text-[#F3DC86]/60" />
                <p className="mt-2.5 text-xs font-medium text-white">
                  No sermon notes posted yet
                </p>
                <p className="mt-1 text-[11px] text-white/65">
                  Live sermon and prayer outlines from the main room leader will appear here.
                </p>
              </div>
            ) : (
              pastorNotes.map((section) => (
                <div key={section.id} className="space-y-2.5">
                  {/* Outline Header Card */}
                  <div className="rounded-xl border border-[#D4AF37]/30 bg-[#051F18] p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#F3DC86]">
                          <ScrollText className="h-3 w-3" />
                          Live Sermon &amp; Prayer Outline
                        </span>
                        <h3 className="mt-1 font-serif-heading text-sm font-semibold text-white">
                          {section.title}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-white/70">
                          {section.speakerName} · {section.updatedAtLabel}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyPastorOutline(section)}
                        className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-medium text-white/85 hover:bg-white/10"
                      >
                        {notesCopied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-300" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2 text-[11px]">
                      <span className="text-[#F3DC86] font-medium">
                        {section.themeScripture}
                      </span>
                      {onOpenBible && (
                        <button
                          type="button"
                          onClick={onOpenBible}
                          className="inline-flex items-center gap-1 text-white/80 hover:text-[#F3DC86] hover:underline"
                        >
                          <BookOpen className="h-3 w-3" />
                          <span>Open Bible</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Follow-Along Bullet Points */}
                  <div className="space-y-2">
                    {section.bullets.map((bullet) => {
                      const isChecked = checkedNoteBulletIds.includes(bullet.id);
                      return (
                        <div
                          key={bullet.id}
                          className={`rounded-xl border p-3 transition-colors ${
                            bullet.isCurrentFocus
                              ? 'border-[#D4AF37]/60 bg-[#064735]/85 shadow-sm'
                              : isChecked
                                ? 'border-emerald-400/30 bg-[#051F18]/75'
                                : 'border-white/10 bg-[#051F18]/85'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                {bullet.heading && (
                                  <p className="text-xs font-semibold text-white">
                                    {bullet.heading}
                                  </p>
                                )}
                                {bullet.isCurrentFocus && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37] px-2 py-0.5 text-[10px] font-bold text-[#082D23]">
                                    Live Focus
                                  </span>
                                )}
                              </div>
                              <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                                {bullet.text}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleNoteBulletChecked(bullet.id)}
                              aria-pressed={isChecked}
                              aria-label={
                                isChecked
                                  ? 'Mark prayer point unfollowed'
                                  : 'Check off sermon & prayer point'
                              }
                              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                                isChecked
                                  ? 'border-[#D4AF37] bg-[#D4AF37] text-[#082D23]'
                                  : 'border-white/20 bg-white/5 text-white/60 hover:border-[#D4AF37]/60 hover:text-white'
                              }`}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {bullet.scriptureRef && (
                            <div className="mt-2.5 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={onOpenBible}
                                className="inline-flex items-center gap-1.5 rounded-md bg-white/8 px-2 py-1 text-[11px] font-medium text-[#F3DC86] hover:bg-white/15"
                              >
                                <BookOpen className="h-3 w-3" />
                                <span>{bullet.scriptureRef}</span>
                              </button>
                              <span className="text-[10px] text-white/50">
                                {isChecked ? 'Prayed & noted' : 'Tap check to follow along'}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 3. PERSONAL PRIVATE PRAYER JOURNAL TAB */}
        {activeTab === 'prayer_journal' && (
          <div className="space-y-3">
            {/* Private-only notice + Add button */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D4AF37]/25 bg-[#051F18] px-3 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#F3DC86]" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    Personal Prayer Journal
                  </p>
                  <p className="text-[10px] text-white/65 truncate">
                    Private to you · Saved on this device
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowJournalComposer((prev) => !prev)}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-[#D4AF37] px-2.5 py-1 text-xs font-semibold text-[#082D23] hover:bg-[#F3DC86]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showJournalComposer ? 'Cancel' : 'New Note'}</span>
              </button>
            </div>

            {/* Filter by All / Intercession / Answered */}
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#051F18] p-1 text-[11px]">
              <button
                type="button"
                onClick={() => setJournalFilter('all')}
                className={`rounded-md py-1.5 font-medium tabular-nums ${
                  journalFilter === 'all'
                    ? 'bg-[#064735] text-[#F3DC86]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                All ({journalEntries.length})
              </button>
              <button
                type="button"
                onClick={() => setJournalFilter('intercession')}
                className={`rounded-md py-1.5 font-medium tabular-nums ${
                  journalFilter === 'intercession'
                    ? 'bg-[#064735] text-[#F3DC86]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                Intercession ({journalEntries.filter((j) => j.kind === 'intercession').length})
              </button>
              <button
                type="button"
                onClick={() => setJournalFilter('answered')}
                className={`rounded-md py-1.5 font-medium tabular-nums ${
                  journalFilter === 'answered'
                    ? 'bg-[#064735] text-[#F3DC86]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                Answered ({journalEntries.filter((j) => j.kind === 'answered').length})
              </button>
            </div>

            {/* Private Entry Composer */}
            {showJournalComposer && (
              <form
                onSubmit={handleSaveJournalEntry}
                className="space-y-2.5 rounded-xl border border-[#D4AF37]/30 bg-[#051F18] p-3"
              >
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setJournalKind('intercession')}
                    className={`rounded-lg border py-2 text-xs font-medium transition-colors ${
                      journalKind === 'intercession'
                        ? 'border-[#D4AF37] bg-[#064735] text-[#F3DC86]'
                        : 'border-white/15 bg-white/5 text-white/75'
                    }`}
                  >
                    Intercession Note
                  </button>
                  <button
                    type="button"
                    onClick={() => setJournalKind('answered')}
                    className={`rounded-lg border py-2 text-xs font-medium transition-colors ${
                      journalKind === 'answered'
                        ? 'border-[#D4AF37] bg-[#D4AF37] text-[#082D23] font-semibold'
                        : 'border-white/15 bg-white/5 text-white/75'
                    }`}
                  >
                    Answered Prayer
                  </button>
                </div>

                <input
                  type="text"
                  value={journalTitle}
                  onChange={(e) => setJournalTitle(e.target.value)}
                  placeholder="Prayer focus or testimony title..."
                  aria-label="Journal entry title"
                  className="w-full rounded-lg border border-white/15 bg-[#082D23] px-3 py-2 text-xs text-white placeholder:text-white/45 focus:border-[#D4AF37] focus:outline-none"
                />

                <textarea
                  rows={3}
                  value={journalNote}
                  onChange={(e) => setJournalNote(e.target.value)}
                  placeholder={
                    journalKind === 'answered'
                      ? 'Record how God answered this prayer...'
                      : 'Write your private intercession notes during the live service...'
                  }
                  aria-label="Journal entry note"
                  className="w-full rounded-lg border border-white/15 bg-[#082D23] p-2.5 text-xs text-white placeholder:text-white/45 focus:border-[#D4AF37] focus:outline-none"
                />

                <button
                  type="submit"
                  className="min-h-[38px] w-full rounded-lg bg-[#D4AF37] py-2 text-xs font-semibold text-[#082D23] hover:bg-[#F3DC86]"
                >
                  Save Private Entry
                </button>
              </form>
            )}

            {/* Journal Entries List */}
            {filteredJournalEntries.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#051F18]/60 p-6 text-center">
                <BookHeart className="mx-auto h-7 w-7 text-[#F3DC86]/60" />
                <p className="mt-2.5 text-xs font-medium text-white">
                  No entries in this view yet
                </p>
                <p className="mt-1 text-[11px] text-white/65">
                  Record private intercession notes or answered prayers during the live service.
                </p>
              </div>
            ) : (
              filteredJournalEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-white/10 bg-[#051F18]/85 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        entry.kind === 'answered' ? 'text-[#F3DC86]' : 'text-emerald-300'
                      }`}
                    >
                      {entry.kind === 'answered' ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Answered Prayer</span>
                        </>
                      ) : (
                        <>
                          <BookHeart className="h-3.5 w-3.5" />
                          <span>Intercession Note</span>
                        </>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteJournalEntry(entry.id)}
                      className="rounded p-1 text-white/45 hover:bg-white/10 hover:text-red-300"
                      aria-label="Delete private journal entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <h3 className="mt-1.5 text-xs font-semibold text-white">{entry.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-white/80">{entry.note}</p>

                  <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-white/55">
                    <span className="truncate">
                      {entry.roomName} · {entry.createdAtLabel}
                    </span>
                    {entry.kind === 'intercession' ? (
                      <button
                        type="button"
                        onClick={() => handleMarkJournalAnswered(entry.id)}
                        className="shrink-0 rounded-md border border-[#D4AF37]/40 bg-[#064735] px-2 py-1 text-[10px] font-medium text-[#F3DC86] hover:bg-[#D4AF37] hover:text-[#082D23]"
                      >
                        Mark Answered
                      </button>
                    ) : (
                      <span className="shrink-0 text-[10px] font-medium text-[#F3DC86]">
                        {entry.answeredAtLabel ?? 'Answered'}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* 4. PARTICIPANTS TAB */}
        {activeTab === 'participants' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#051F18]/80 p-2.5 text-xs">
              <div>
                <p className="text-[11px] text-white/60">In {overflowDesignation}</p>
                <p className="font-semibold text-white tabular-nums">
                  {overflowParticipantsCount.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-white/60">Total Session</p>
                <p className="font-semibold text-[#F3DC86] tabular-nums">
                  {totalSessionParticipants.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#D4AF37]/25 bg-[#051F18] p-3 text-xs">
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F3DC86]" />
                <div>
                  <p className="font-medium text-white">
                    {isModeratorApprovedToSpeak
                      ? 'Approved to Speak by Moderator'
                      : 'Listener Mode (Default in Overflow)'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/70">
                    Overflow participants listen in unity; speaking requires Sanctum moderator
                    approval.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleModeratorApproval}
                className="mt-2.5 min-h-[34px] w-full rounded-lg border border-[#D4AF37]/40 bg-[#064735] px-2.5 py-1.5 text-[11px] font-medium text-[#F3DC86] hover:bg-[#064735]/80"
              >
                {isModeratorApprovedToSpeak
                  ? 'Demo: Revert to Listener-Only'
                  : 'Demo: Grant Moderator Speak Approval'}
              </button>
            </div>

            <div className="space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/45" />
                <input
                  type="search"
                  value={participantSearch}
                  onChange={(e) => setParticipantSearch(e.target.value)}
                  placeholder="Search participants..."
                  aria-label="Search participants"
                  className="w-full rounded-lg border border-white/15 bg-[#051F18] py-2 pl-8 pr-3 text-xs text-white placeholder:text-white/45 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-[#051F18] p-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setParticipantFilter('all')}
                  className={`flex-1 rounded-md py-1 font-medium ${
                    participantFilter === 'all'
                      ? 'bg-[#064735] text-[#F3DC86]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  All ({participants.length})
                </button>
                <button
                  type="button"
                  onClick={() => setParticipantFilter('leaders')}
                  className={`flex-1 rounded-md py-1 font-medium ${
                    participantFilter === 'leaders'
                      ? 'bg-[#064735] text-[#F3DC86]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Leaders
                </button>
                <button
                  type="button"
                  onClick={() => setParticipantFilter('hands')}
                  className={`flex-1 rounded-md py-1 font-medium tabular-nums ${
                    participantFilter === 'hands'
                      ? 'bg-[#064735] text-[#F3DC86]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Hands ({raisedHandsCount})
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              {filteredParticipants.length === 0 ? (
                <p className="py-6 text-center text-xs text-white/60">
                  No participants match your current filter.
                </p>
              ) : (
                filteredParticipants.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 hover:bg-white/5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#064735] text-[11px] font-semibold text-[#F3DC86]">
                        {p.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-white truncate">{p.fullName}</p>
                        <p className="text-[11px] text-white/60 truncate">
                          {p.role} · {p.locationLabel}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {p.isHandRaised && (
                        <Hand
                          className="h-3.5 w-3.5 text-[#F3DC86]"
                          aria-label="Hand raised"
                        />
                      )}
                      {p.isMuted ? (
                        <MicOff className="h-3.5 w-3.5 text-white/40" aria-label="Muted" />
                      ) : (
                        <Mic className="h-3.5 w-3.5 text-[#F3DC86]" aria-label="Speaking" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 5. ANNOUNCEMENTS TAB */}
        {activeTab === 'announcements' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1 text-[11px] text-white/70">
              <span>Shared from Main Ka Link Room</span>
              {unreadAnnouncementCount > 0 && (
                <button
                  type="button"
                  onClick={() => setReadAnnouncementIds(announcements.map((a) => a.id))}
                  className="inline-flex items-center gap-1 text-[#F3DC86] hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  <span>Mark read</span>
                </button>
              )}
            </div>
            {announcements.map((ann) => {
              const isRead = readAnnouncementIds.includes(ann.id);
              return (
                <div
                  key={ann.id}
                  onClick={() =>
                    setReadAnnouncementIds((prev) =>
                      prev.includes(ann.id) ? prev : [...prev, ann.id],
                    )
                  }
                  className={`rounded-xl border p-3.5 transition-colors ${
                    isRead
                      ? 'border-white/10 bg-[#051F18]/65'
                      : 'border-[#D4AF37]/30 bg-[#051F18]/95'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#F3DC86]">
                    <span className="font-semibold">
                      {ann.isPinned ? 'Pinned Announcement' : 'Session Update'}
                    </span>
                    <span className="text-white/55">{ann.postedAtLabel}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-white">{ann.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/80">{ann.body}</p>
                  <p className="mt-2 text-[11px] text-white/55">Posted by {ann.author}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Chat Composer with Interactive Emoji Picker Popover */}
      {activeTab === 'chat' && (
        <form onSubmit={handleChatSubmit} className="relative mt-3 border-t border-white/10 pt-3">
          {emojiPickerOpen && (
            <div
              className="mb-2.5 rounded-2xl border border-[#D4AF37]/30 bg-[#051F18] p-3 shadow-xl"
              role="dialog"
              aria-label="Emoji picker"
            >
              <div className="mb-2 flex items-center justify-between text-[11px] text-white/75">
                <span className="font-medium text-[#F3DC86]">Fellowship Emojis</span>
                <button
                  type="button"
                  onClick={() => setEmojiPickerOpen(false)}
                  className="rounded p-1 hover:bg-white/10"
                  aria-label="Close emoji picker"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {EMOJI_PALETTE.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => insertEmoji(item.emoji)}
                    title={item.label}
                    aria-label={`Insert ${item.label} emoji`}
                    className="flex h-9 items-center justify-center rounded-lg bg-white/5 text-base hover:bg-white/15 active:scale-95"
                  >
                    {item.emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-2 flex items-center gap-1.5">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => insertEmoji(emoji)}
                className="rounded-md bg-white/5 px-2 py-1 text-xs hover:bg-white/15 active:scale-95"
                aria-label={`Insert ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#051F18] p-1.5 pl-2">
            <button
              type="button"
              onClick={() => setEmojiPickerOpen((prev) => !prev)}
              aria-expanded={emojiPickerOpen}
              aria-label="Open emoji picker"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                emojiPickerOpen
                  ? 'bg-[#D4AF37] text-[#082D23]'
                  : 'text-white/65 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Smile className="h-4 w-4" />
            </button>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Type a message..."
              aria-label="Send message to live room chat"
              className="w-full bg-transparent text-xs text-white placeholder:text-white/50 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D4AF37] text-[#082D23] transition-transform hover:bg-[#F3DC86] active:scale-95"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
