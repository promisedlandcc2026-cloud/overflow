/**
 * Typed domain models for PLCC Overflow (Ka Link capacity extension).
 *
 * Integration contract:
 * - Every overflow session is strictly keyed by `originalRoomId` and `liveSessionId`
 *   so audio, chat, prayer requests, and participant rosters never mix across sessions.
 * - Production adapters (PLCC ONE SSO, Ka Link API, LiveKit, Sanctum) plug into
 *   the service interfaces defined in `src/services/plccServices.ts`.
 */

export type RoomStatus =
  | 'live_overflow_active'
  | 'live_open'
  | 'waiting_for_host'
  | 'scheduled';

export type RoomCategory =
  | 'All Rooms'
  | 'Prayer & Intercession'
  | 'Worship & Altar'
  | 'Ministry Teams'
  | 'Congregational';

export type ConnectionQuality = 'excellent' | 'good' | 'fair' | 'reconnecting';

export type RecoveryViewState =
  | 'reconnecting'
  | 'connection_interrupted'
  | 'waiting_for_host'
  | 'session_ended'
  | 'room_unavailable'
  | 'access_denied';

export type AppScreen =
  | 'home'
  | 'connecting'
  | 'live_room'
  | 'recovery';

export type SidePanelTab =
  | 'chat'
  | 'prayer_requests'
  | 'pastor_notes'
  | 'testimonials'
  | 'prayer_journal'
  | 'participants'
  | 'announcements';

export type ReactionType =
  | 'Amen'
  | 'Hallelujah'
  | 'Praise'
  | 'Love'
  | 'Prayer';

export type BibleTranslation = 'NKJV' | 'NIV' | 'ESV' | 'KJV' | 'NLT';

export type BibleTextSize = 'sm' | 'md' | 'lg' | 'xl';

export interface MemberProfile {
  memberId: string;
  fullName: string;
  initials: string;
  email: string;
  campus: string;
  authorizedRoomIds: string[];
  defaultRole: 'listener' | 'speaker' | 'moderator';
}

export interface OverflowTierSummary {
  overflowRoomId: string;
  designation: string; // e.g. "Overflow 01"
  currentParticipants: number;
  capacityLimit: number;
  isAcceptingMembers: boolean;
}

export interface SpeakerInfo {
  speakerId: string;
  name: string;
  title: string;
  avatarInitials: string;
  avatarUrl?: string;
  isLiveVideoAvailable: boolean;
  isSpeaking: boolean;
  audioOnlyModeDefault?: boolean;
}

export interface KaLinkRoom {
  originalRoomId: string;
  liveSessionId: string;
  originalRoomName: string;
  category: Exclude<RoomCategory, 'All Rooms'>;
  description: string;
  status: RoomStatus;
  mainRoomCapacity: number; // Intended 10,000 concurrent participants
  mainRoomParticipants: number;
  totalSessionParticipants: number;
  overflowRooms: OverflowTierSummary[];
  currentSpeaker: SpeakerInfo;
  startedAtIso: string;
  durationSeconds: number;
  authorized: boolean;
  isAudioOnlySession: boolean;
  stageVisualMode: 'sanctuary_video' | 'audio_only';
}

export interface OverflowAssignment {
  assignmentId: string;
  originalRoomId: string;
  liveSessionId: string;
  originalRoomName: string;
  overflowRoomId: string;
  overflowDesignation: string; // e.g. "Overflow 01"
  fullRoomDisplayName: string; // e.g. "Upper Prayer Room — Overflow 01"
  liveKitRoomName: string;
  participantRole: 'listener' | 'approved_speaker';
  assignedAtIso: string;
}

export interface ChatMessage {
  id: string;
  originalRoomId: string;
  liveSessionId: string;
  senderName: string;
  senderInitials: string;
  senderRole?: 'leader' | 'moderator' | 'member';
  text: string;
  timestampLabel: string;
  isOwnMessage?: boolean;
}

export interface PrayerRequestItem {
  id: string;
  originalRoomId: string;
  liveSessionId: string;
  requesterName: string;
  requesterInitials: string;
  category: 'Healing' | 'Family' | 'Guidance' | 'Thanksgiving' | 'Breakthrough';
  requestText: string;
  submittedAtLabel: string;
  prayingCount: number;
  hasPrayed?: boolean;
}

export interface ParticipantItem {
  id: string;
  originalRoomId: string;
  liveSessionId: string;
  fullName: string;
  initials: string;
  role: 'Prayer Leader' | 'Moderator' | 'Approved Speaker' | 'Listener';
  locationLabel: string; // e.g. "Main Room" or "Overflow 01"
  isSpeaking?: boolean;
  isHandRaised?: boolean;
  isMuted: boolean;
}

export interface SessionAnnouncement {
  id: string;
  originalRoomId: string;
  liveSessionId: string;
  title: string;
  body: string;
  author: string;
  postedAtLabel: string;
  isPinned?: boolean;
}

export interface AudioOutputDevice {
  deviceId: string;
  label: string;
  kind: 'speaker' | 'headphones' | 'bluetooth';
}

export type AcousticMode = 'speech' | 'worship' | 'intercession';

export interface FloatingReaction {
  id: string;
  type: ReactionType;
  emoji: string;
  senderName: string;
  driftX: number;
  tiltDeg: number;
}

export interface BibleVerse {
  verse: number;
  text: string;
}

export interface BibleChapter {
  chapter: number;
  title: string;
  verses: BibleVerse[];
}

export interface BibleBook {
  id: string;
  name: string;
  testament: 'Old Testament' | 'New Testament';
  chapters: BibleChapter[];
}

export interface BibleBookmark {
  id: string;
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  translation: BibleTranslation;
  excerpt: string;
  savedAtIso: string;
}

export type JournalEntryKind = 'intercession' | 'answered';

export interface PrayerJournalEntry {
  id: string;
  kind: JournalEntryKind;
  title: string;
  note: string;
  roomName: string;
  createdAtIso: string;
  createdAtLabel: string;
  answeredAtLabel?: string;
}

export type TestimonialCategory =
  | 'Healing'
  | 'Provision'
  | 'Peace'
  | 'Salvation'
  | 'Deliverance';

export interface TestimonialItem {
  id: string;
  originalRoomId: string;
  liveSessionId: string;
  authorName: string;
  authorInitials: string;
  locationLabel: string;
  category: TestimonialCategory;
  storyText: string;
  postedAtLabel: string;
  amenCount: number;
  hasAmened?: boolean;
}

export interface PastorNoteBullet {
  id: string;
  heading?: string;
  text: string;
  scriptureRef?: string;
  isCurrentFocus?: boolean;
}

export interface PastorNotesSection {
  id: string;
  originalRoomId: string;
  liveSessionId: string;
  title: string;
  speakerName: string;
  themeScripture: string;
  updatedAtLabel: string;
  bullets: PastorNoteBullet[];
}

export interface HomeFilterState {
  searchQuery: string;
  category: RoomCategory;
  onlyLiveOverflow: boolean;
  simulatedLoadState: 'ready' | 'loading' | 'error' | 'offline' | 'unauthorized';
}
