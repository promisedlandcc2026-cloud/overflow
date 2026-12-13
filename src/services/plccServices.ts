import {
  DEMO_ANNOUNCEMENTS_BY_SESSION,
  DEMO_AUDIO_DEVICES,
  DEMO_BIBLE_BOOKS,
  DEMO_CHAT_BY_SESSION,
  DEMO_KALINK_ROOMS,
  DEMO_MEMBER_PROFILE,
  DEMO_PARTICIPANTS_BY_SESSION,
  DEMO_PRAYER_REQUESTS_BY_SESSION,
  DEMO_PASTOR_NOTES_BY_SESSION,
  DEMO_TESTIMONIALS_BY_SESSION,
} from '../data/mockData';
import type {
  AudioOutputDevice,
  BibleBook,
  BibleBookmark,
  BibleTranslation,
  ChatMessage,
  KaLinkRoom,
  MemberProfile,
  OverflowAssignment,
  ParticipantItem,
  PastorNotesSection,
  PrayerJournalEntry,
  PrayerRequestItem,
  SessionAnnouncement,
  TestimonialItem,
} from '../types/overflow';

/**
 * Service Integration Layer for PLCC Overflow
 * ===========================================
 * These typed service interfaces isolate UI components from backend transport
 * details so future engineering phases can wire:
 * 1. PLCC ONE Single Sign-On (`authService`)
 * 2. Ka Link Room & Overflow Capacity Routing (`kaLinkService`)
 * 3. LiveKit Synchronized Audio/Video Rooms (`liveKitService`)
 * 4. Sanctum Cross-Room Moderation & Announcements (`sanctumService`)
 * 5. Bible Reader & Member Bookmarks (`bibleService`)
 *
 * NOTE: Current implementations return realistic demonstration data.
 * No live production authentication, LiveKit SFU, or Sanctum sockets are active.
 */

export const PLCC_ENDPOINTS = {
  overflowApp: 'https://overflow.plccone.org',
  kaLinkMain: 'https://kalink.plccone.org',
  sanctumAdmin: 'https://sanctum.plccone.org',
} as const;

export interface IAuthService {
  getCurrentMember(): Promise<MemberProfile>;
  isAuthorizedForRoom(originalRoomId: string): Promise<boolean>;
}

export interface IKaLinkService {
  listAuthorizedRooms(memberId: string): Promise<KaLinkRoom[]>;
  requestAutomaticOverflowAssignment(
    originalRoomId: string,
    memberId: string,
  ): Promise<OverflowAssignment>;
}

export interface ILiveKitService {
  listAudioOutputDevices(): Promise<AudioOutputDevice[]>;
  getSessionParticipants(
    originalRoomId: string,
    liveSessionId: string,
  ): Promise<ParticipantItem[]>;
}

export interface ISanctumService {
  getSessionChat(
    originalRoomId: string,
    liveSessionId: string,
  ): Promise<ChatMessage[]>;
  getSessionPrayerRequests(
    originalRoomId: string,
    liveSessionId: string,
  ): Promise<PrayerRequestItem[]>;
  getSessionAnnouncements(
    originalRoomId: string,
    liveSessionId: string,
  ): Promise<SessionAnnouncement[]>;
  getSessionTestimonials(
    originalRoomId: string,
    liveSessionId: string,
  ): Promise<TestimonialItem[]>;
  getSessionPastorNotes(
    originalRoomId: string,
    liveSessionId: string,
  ): Promise<PastorNotesSection[]>;
}

// ---------------------------------------------------------------------------
// Demonstration Implementations (Replace with production adapters later)
// ---------------------------------------------------------------------------

export const authService: IAuthService = {
  async getCurrentMember() {
    return DEMO_MEMBER_PROFILE;
  },
  async isAuthorizedForRoom(originalRoomId: string) {
    return DEMO_MEMBER_PROFILE.authorizedRoomIds.includes(originalRoomId);
  },
};

export const kaLinkService: IKaLinkService = {
  async listAuthorizedRooms(memberId: string) {
    // Only return rooms the signed-in member is authorized to access
    void memberId;
    return DEMO_KALINK_ROOMS.filter((room) => room.authorized);
  },

  async requestAutomaticOverflowAssignment(originalRoomId: string, memberId: string) {
    void memberId;
    const room = DEMO_KALINK_ROOMS.find((r) => r.originalRoomId === originalRoomId);
    if (!room) {
      throw new Error('Original Ka Link room could not be found.');
    }
    if (!room.authorized) {
      throw new Error('ACCESS_DENIED');
    }
    if (room.status === 'waiting_for_host') {
      throw new Error('WAITING_FOR_HOST');
    }

    // Automatically select the next open overflow tier (never asks user to pick a number)
    const openTier =
      room.overflowRooms.find((tier) => tier.isAcceptingMembers) ??
      room.overflowRooms[room.overflowRooms.length - 1] ?? {
        overflowRoomId: `ovf-${room.originalRoomId}-01`,
        designation: 'Overflow 01',
        currentParticipants: room.mainRoomParticipants,
        capacityLimit: room.mainRoomCapacity,
        isAcceptingMembers: true,
      };

    const designation =
      room.overflowRooms.length > 0 ? openTier.designation : 'Main Room Bridge';

    return {
      assignmentId: `assign-${room.liveSessionId}-${openTier.overflowRoomId}`,
      originalRoomId: room.originalRoomId,
      liveSessionId: room.liveSessionId,
      originalRoomName: room.originalRoomName,
      overflowRoomId: openTier.overflowRoomId,
      overflowDesignation: designation,
      fullRoomDisplayName: `${room.originalRoomName} — ${designation}`,
      liveKitRoomName: `${room.originalRoomId}__${room.liveSessionId}__${openTier.overflowRoomId}`,
      participantRole: 'listener', // Overflow participants are listeners by default
      assignedAtIso: new Date().toISOString(),
    };
  },
};

export const liveKitService: ILiveKitService = {
  async listAudioOutputDevices() {
    return DEMO_AUDIO_DEVICES;
  },

  async getSessionParticipants(originalRoomId: string, liveSessionId: string) {
    const items = DEMO_PARTICIPANTS_BY_SESSION[liveSessionId] ?? [];
    return items.filter((p) => p.originalRoomId === originalRoomId);
  },
};

export const sanctumService: ISanctumService = {
  async getSessionChat(originalRoomId: string, liveSessionId: string) {
    const items = DEMO_CHAT_BY_SESSION[liveSessionId] ?? [];
    return items.filter((m) => m.originalRoomId === originalRoomId);
  },

  async getSessionPrayerRequests(originalRoomId: string, liveSessionId: string) {
    const items = DEMO_PRAYER_REQUESTS_BY_SESSION[liveSessionId] ?? [];
    return items.filter((p) => p.originalRoomId === originalRoomId);
  },

  async getSessionAnnouncements(originalRoomId: string, liveSessionId: string) {
    const items = DEMO_ANNOUNCEMENTS_BY_SESSION[liveSessionId] ?? [];
    return items.filter((a) => a.originalRoomId === originalRoomId);
  },

  async getSessionTestimonials(originalRoomId: string, liveSessionId: string) {
    const items = DEMO_TESTIMONIALS_BY_SESSION[liveSessionId] ?? [];
    return items.filter((t) => t.originalRoomId === originalRoomId);
  },

  async getSessionPastorNotes(originalRoomId: string, liveSessionId: string) {
    const items = DEMO_PASTOR_NOTES_BY_SESSION[liveSessionId] ?? [];
    return items.filter((n) => n.originalRoomId === originalRoomId);
  },
};

const BOOKMARKS_STORAGE_KEY = 'plcc_overflow_bible_bookmarks_v1';

export const bibleService = {
  getBooks(): BibleBook[] {
    return DEMO_BIBLE_BOOKS;
  },

  formatTranslationTag(text: string, translation: BibleTranslation): string {
    // Provides subtle translation indicator for demonstration clarity without altering scripture integrity
    void translation;
    return text;
  },

  loadBookmarks(): BibleBookmark[] {
    try {
      const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveBookmarks(bookmarks: BibleBookmark[]): void {
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  },
};

const JOURNAL_STORAGE_KEY = 'plcc_overflow_private_journal_v1';

const DEFAULT_DEMO_JOURNAL: PrayerJournalEntry[] = [
  {
    id: 'jrn-demo-1',
    kind: 'answered',
    title: 'Peace over family medical report',
    note: 'Thanking God for clear test results shared this morning—standing in gratitude during the Upper Prayer watch.',
    roomName: 'Upper Prayer Room',
    createdAtIso: '2026-12-13T08:45:00Z',
    createdAtLabel: 'Today · 8:45 AM',
    answeredAtLabel: 'Answered Today',
  },
  {
    id: 'jrn-demo-2',
    kind: 'intercession',
    title: 'Wisdom for year-end outreach',
    note: 'Lifting up our neighborhood care team and resources for next week’s community prayer walk.',
    roomName: 'Upper Prayer Room',
    createdAtIso: '2026-12-13T10:12:00Z',
    createdAtLabel: 'Today · 10:12 AM',
  },
];

export const journalService = {
  loadEntries(): PrayerJournalEntry[] {
    try {
      const raw = localStorage.getItem(JOURNAL_STORAGE_KEY);
      if (!raw) return DEFAULT_DEMO_JOURNAL;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_DEMO_JOURNAL;
    } catch {
      return DEFAULT_DEMO_JOURNAL;
    }
  },

  saveEntries(entries: PrayerJournalEntry[]): void {
    try {
      localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage errors in restricted environments
    }
  },
};

export function isPraiseOrAmenDeclaration(message: ChatMessage): boolean {
  if (message.senderRole === 'moderator' || message.senderRole === 'leader') {
    return false;
  }
  const normalized = message.text.toLowerCase();
  return /\b(amen|praise|hallelujah|halleluiah|glory|thank you,?\s*lord|bless(ed)?\s+(be|the)\s+lord|worship|hosanna)\b/.test(
    normalized,
  ) || /[🙌🙏🔥]/.test(message.text);
}

export function formatDurationClock(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}
