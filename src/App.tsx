/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { OverflowHomePage } from './components/home/OverflowHomePage';
import { AutomaticConnectionScreen } from './components/connection/AutomaticConnectionScreen';
import { LiveOverflowRoom } from './components/room/LiveOverflowRoom';
import { BibleReaderDrawer } from './components/bible/BibleReaderDrawer';
import { SessionStateScreen } from './components/recovery/SessionStateScreen';
import {
  authService,
  kaLinkService,
  liveKitService,
  sanctumService,
} from './services/plccServices';
import { DEMO_KALINK_ROOMS, DEMO_MEMBER_PROFILE } from './data/mockData';
import type {
  AppScreen,
  AudioOutputDevice,
  ChatMessage,
  HomeFilterState,
  KaLinkRoom,
  MemberProfile,
  OverflowAssignment,
  OverflowTierSummary,
  ParticipantItem,
  PastorNotesSection,
  PrayerRequestItem,
  RecoveryViewState,
  SessionAnnouncement,
  TestimonialItem,
} from './types/overflow';

export default function App() {
  const [member, setMember] = useState<MemberProfile>(DEMO_MEMBER_PROFILE);
  const [rooms, setRooms] = useState<KaLinkRoom[]>([]);
  const [audioDevices, setAudioDevices] = useState<AudioOutputDevice[]>([]);

  const [filters, setFilters] = useState<HomeFilterState>({
    searchQuery: '',
    category: 'All Rooms',
    onlyLiveOverflow: false,
    simulatedLoadState: 'ready',
  });

  const [screen, setScreen] = useState<AppScreen>('home');
  const [selectedRoom, setSelectedRoom] = useState<KaLinkRoom>(DEMO_KALINK_ROOMS[0]);
  const [activeAssignment, setActiveAssignment] = useState<OverflowAssignment | null>(null);
  const [simulateConnectionFailure, setSimulateConnectionFailure] = useState(false);
  const [recoveryState, setRecoveryState] = useState<RecoveryViewState>('reconnecting');

  // Session-scoped room collaboration data (strictly isolated by originalRoomId + liveSessionId)
  const [roomMessages, setRoomMessages] = useState<ChatMessage[]>([]);
  const [roomPrayers, setRoomPrayers] = useState<PrayerRequestItem[]>([]);
  const [roomParticipants, setRoomParticipants] = useState<ParticipantItem[]>([]);
  const [roomAnnouncements, setRoomAnnouncements] = useState<SessionAnnouncement[]>([]);
  const [roomTestimonials, setRoomTestimonials] = useState<TestimonialItem[]>([]);
  const [roomPastorNotes, setRoomPastorNotes] = useState<PastorNotesSection[]>([]);

  // Shared Live Audio State (persists cleanly across Live Room & Integrated Bible Reader)
  const [isAudioPlaying, setIsAudioPlaying] = useState(true);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);

  // Integrated Bible reader state (persists independently so live audio never disconnects)
  const [isBibleOpen, setIsBibleOpen] = useState(false);
  const [isBibleMinimized, setIsBibleMinimized] = useState(false);

  // Initial load from service layer
  useEffect(() => {
    let mounted = true;
    async function bootstrap() {
      const currentMember = await authService.getCurrentMember();
      const [authorizedRooms, devices] = await Promise.all([
        kaLinkService.listAuthorizedRooms(currentMember.memberId),
        liveKitService.listAudioOutputDevices(),
      ]);
      if (!mounted) return;
      setMember(currentMember);
      setRooms(authorizedRooms);
      setAudioDevices(devices);
      if (authorizedRooms[0]) {
        setSelectedRoom(authorizedRooms[0]);
      }
    }
    void bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  const loadSessionContext = useCallback(
    async (room: KaLinkRoom) => {
      const [
        assignment,
        messages,
        prayers,
        participants,
        announcements,
        testimonials,
        pastorNotes,
      ] = await Promise.all([
        kaLinkService.requestAutomaticOverflowAssignment(
          room.originalRoomId,
          member.memberId,
        ),
        sanctumService.getSessionChat(room.originalRoomId, room.liveSessionId),
        sanctumService.getSessionPrayerRequests(room.originalRoomId, room.liveSessionId),
        liveKitService.getSessionParticipants(room.originalRoomId, room.liveSessionId),
        sanctumService.getSessionAnnouncements(room.originalRoomId, room.liveSessionId),
        sanctumService.getSessionTestimonials(room.originalRoomId, room.liveSessionId),
        sanctumService.getSessionPastorNotes(room.originalRoomId, room.liveSessionId),
      ]);

      setActiveAssignment(assignment);
      setRoomMessages(messages);
      setRoomPrayers(prayers);
      setRoomParticipants(participants);
      setRoomAnnouncements(announcements);
      setRoomTestimonials(testimonials);
      setRoomPastorNotes(pastorNotes);
      setIsAudioPlaying(true);
      setIsSpeakerMuted(false);
    },
    [member.memberId],
  );

  const handleSwitchOverflowTier = (tier: OverflowTierSummary) => {
    setActiveAssignment((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        assignmentId: `assign-${selectedRoom.liveSessionId}-${tier.overflowRoomId}`,
        overflowRoomId: tier.overflowRoomId,
        overflowDesignation: tier.designation,
        fullRoomDisplayName: `${selectedRoom.originalRoomName} — ${tier.designation}`,
        liveKitRoomName: `${selectedRoom.originalRoomId}__${selectedRoom.liveSessionId}__${tier.overflowRoomId}`,
        assignedAtIso: new Date().toISOString(),
      };
    });
  };

  const handleJoinRoom = async (room: KaLinkRoom) => {
    setSelectedRoom(room);

    if (!room.authorized) {
      setRecoveryState('access_denied');
      setScreen('recovery');
      return;
    }

    if (room.status === 'waiting_for_host') {
      setRecoveryState('waiting_for_host');
      setScreen('recovery');
      return;
    }

    if (room.status === 'live_overflow_active') {
      setSimulateConnectionFailure(false);
      setScreen('connecting');
      await loadSessionContext(room);
      return;
    }

    await loadSessionContext(room);
    setScreen('live_room');
  };

  const handleJumpToFeaturedLiveRoom = async () => {
    const featured = rooms[0] ?? DEMO_KALINK_ROOMS[0];
    setSelectedRoom(featured);
    await loadSessionContext(featured);
    setScreen('live_room');
  };

  const handleTriggerConnectionFlow = async (simulateFailure = false) => {
    const target = selectedRoom ?? rooms[0] ?? DEMO_KALINK_ROOMS[0];
    setSelectedRoom(target);
    setSimulateConnectionFailure(simulateFailure);
    setScreen('connecting');
    await loadSessionContext(target);
  };

  const handleTriggerRecovery = (nextState: RecoveryViewState) => {
    setRecoveryState(nextState);
    setIsBibleOpen(false);
    setScreen('recovery');
  };

  const handleLeaveToHome = () => {
    setIsBibleOpen(false);
    setIsBibleMinimized(false);
    setScreen('home');
  };

  const handleShareVerseToChat = (formattedVerse: string) => {
    if (!activeAssignment) return;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    setRoomMessages((prev) => [
      ...prev,
      {
        id: `msg-verse-${Date.now()}`,
        originalRoomId: selectedRoom.originalRoomId,
        liveSessionId: selectedRoom.liveSessionId,
        senderName: member.fullName,
        senderInitials: member.initials,
        senderRole: 'member',
        text: formattedVerse,
        timestampLabel: nowLabel,
        isOwnMessage: true,
      },
    ]);
  };

  return (
    <>
      {screen === 'home' && (
        <OverflowHomePage
          member={member}
          rooms={rooms}
          filters={filters}
          onUpdateFilters={(next) => setFilters((prev) => ({ ...prev, ...next }))}
          onJoinRoom={(room) => void handleJoinRoom(room)}
          onTriggerRecovery={handleTriggerRecovery}
          onTriggerConnectionFlow={(fail) => void handleTriggerConnectionFlow(fail)}
          onJumpToLiveRoom={() => void handleJumpToFeaturedLiveRoom()}
        />
      )}

      {screen === 'connecting' && (
        <AutomaticConnectionScreen
          room={selectedRoom}
          simulateFailure={simulateConnectionFailure}
          onConnected={() => setScreen('live_room')}
          onCancelToHome={handleLeaveToHome}
        />
      )}

      {screen === 'live_room' && activeAssignment && (
        <LiveOverflowRoom
          member={member}
          room={selectedRoom}
          assignment={activeAssignment}
          audioDevices={audioDevices}
          initialMessages={roomMessages}
          initialPrayers={roomPrayers}
          initialParticipants={roomParticipants}
          initialAnnouncements={roomAnnouncements}
          initialTestimonials={roomTestimonials}
          initialPastorNotes={roomPastorNotes}
          onSwitchOverflowTier={handleSwitchOverflowTier}
          isBibleOpen={isBibleOpen && !isBibleMinimized}
          isPlaying={isAudioPlaying}
          onTogglePlay={() => setIsAudioPlaying((prev) => !prev)}
          isSpeakerMuted={isSpeakerMuted}
          onToggleSpeakerMute={() => setIsSpeakerMuted((prev) => !prev)}
          onSetSpeakerMuted={setIsSpeakerMuted}
          onOpenBible={() => {
            setIsBibleOpen(true);
            setIsBibleMinimized(false);
          }}
          onLeaveToHome={handleLeaveToHome}
          onTriggerRecovery={handleTriggerRecovery}
          onTriggerConnectionFlow={(fail) => void handleTriggerConnectionFlow(fail)}
        />
      )}

      {screen === 'recovery' && (
        <SessionStateScreen
          state={recoveryState}
          room={selectedRoom}
          onRetryConnection={() => void handleTriggerConnectionFlow(false)}
          onReturnHome={handleLeaveToHome}
        />
      )}

      {/* Integrated Bible Reader stays mounted across Live Room without interrupting audio */}
      {screen === 'live_room' && activeAssignment && (
        <BibleReaderDrawer
          open={isBibleOpen}
          minimized={isBibleMinimized}
          onClose={() => {
            setIsBibleOpen(false);
            setIsBibleMinimized(false);
          }}
          onToggleMinimize={() => setIsBibleMinimized((prev) => !prev)}
          activeSessionTitle={activeAssignment.fullRoomDisplayName}
          speakerName={selectedRoom.currentSpeaker.name}
          isAudioPlaying={isAudioPlaying}
          onToggleAudioPlay={() => setIsAudioPlaying((prev) => !prev)}
          isSpeakerMuted={isSpeakerMuted}
          onToggleSpeakerMute={() => setIsSpeakerMuted((prev) => !prev)}
          onShareVerseToChat={handleShareVerseToChat}
        />
      )}
    </>
  );
}
