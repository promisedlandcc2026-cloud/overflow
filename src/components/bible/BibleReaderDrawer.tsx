import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Radio,
  Search,
  Share2,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { bibleService } from '../../services/plccServices';
import type {
  BibleBookmark,
  BibleTextSize,
  BibleTranslation,
} from '../../types/overflow';

interface BibleReaderDrawerProps {
  open: boolean;
  minimized: boolean;
  onClose: () => void;
  onToggleMinimize: () => void;
  activeSessionTitle: string;
  speakerName: string;
  isAudioPlaying: boolean;
  onToggleAudioPlay: () => void;
  isSpeakerMuted: boolean;
  onToggleSpeakerMute: () => void;
  onShareVerseToChat?: (formattedVerse: string) => void;
}

const TRANSLATIONS: BibleTranslation[] = ['NKJV', 'NIV', 'ESV', 'KJV', 'NLT'];

const TEXT_SIZE_CLASSES: Record<BibleTextSize, string> = {
  sm: 'text-sm leading-relaxed',
  md: 'text-base leading-relaxed',
  lg: 'text-lg leading-relaxed',
  xl: 'text-xl leading-relaxed',
};

export const BibleReaderDrawer: React.FC<BibleReaderDrawerProps> = ({
  open,
  minimized,
  onClose,
  onToggleMinimize,
  activeSessionTitle,
  speakerName,
  isAudioPlaying,
  onToggleAudioPlay,
  isSpeakerMuted,
  onToggleSpeakerMute,
  onShareVerseToChat,
}) => {
  const books = useMemo(() => bibleService.getBooks(), []);
  const [selectedBookId, setSelectedBookId] = useState(books[0]?.id ?? 'psalms');
  const [selectedChapterNum, setSelectedChapterNum] = useState(
    books[0]?.chapters[1]?.chapter ?? books[0]?.chapters[0]?.chapter ?? 23,
  );
  const [highlightedVerse, setHighlightedVerse] = useState<number | null>(null);
  const [translation, setTranslation] = useState<BibleTranslation>('NKJV');
  const [textSize, setTextSize] = useState<BibleTextSize>('md');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'read' | 'bookmarks' | 'search'>('read');
  const [sharedVerseNum, setSharedVerseNum] = useState<number | null>(null);
  const [bookmarks, setBookmarks] = useState<BibleBookmark[]>(() =>
    bibleService.loadBookmarks(),
  );

  const verseRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const currentBook = books.find((b) => b.id === selectedBookId) ?? books[0];
  const currentChapter =
    currentBook?.chapters.find((c) => c.chapter === selectedChapterNum) ??
    currentBook?.chapters[0];

  const allChaptersFlat = useMemo(
    () =>
      books.flatMap((book) =>
        book.chapters.map((ch) => ({
          bookId: book.id,
          bookName: book.name,
          chapter: ch.chapter,
        })),
      ),
    [books],
  );

  const currentFlatIndex = allChaptersFlat.findIndex(
    (item) => item.bookId === currentBook?.id && item.chapter === currentChapter?.chapter,
  );

  // Smoothly scroll to highlighted verse when navigated via jump, search, or bookmark
  useEffect(() => {
    if (!open || minimized || viewMode !== 'read' || highlightedVerse == null) return;
    const target = verseRefs.current[highlightedVerse];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [open, minimized, viewMode, highlightedVerse, selectedBookId, selectedChapterNum]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{
      bookId: string;
      bookName: string;
      chapter: number;
      verse: number;
      text: string;
    }> = [];
    for (const book of books) {
      for (const ch of book.chapters) {
        for (const v of ch.verses) {
          if (
            v.text.toLowerCase().includes(q) ||
            `${book.name.toLowerCase()} ${ch.chapter}:${v.verse}`.includes(q)
          ) {
            results.push({
              bookId: book.id,
              bookName: book.name,
              chapter: ch.chapter,
              verse: v.verse,
              text: v.text,
            });
          }
        }
      }
    }
    return results;
  }, [books, searchQuery]);

  if (!open) return null;

  // Minimized floating bar (keeps live audio active & offers quick restore)
  if (minimized) {
    return (
      <div className="fixed bottom-20 right-4 z-40 lg:bottom-20 lg:right-6">
        <div className="flex items-center gap-2 rounded-2xl border border-[#D4AF37]/45 bg-[#F8F6F0] px-3.5 py-2.5 text-[#082D23] shadow-2xl">
          <BookOpen className="h-4 w-4 text-[#064735]" />
          <div className="text-xs">
            <p className="font-semibold">
              {currentBook?.name} {currentChapter?.chapter} ({translation})
            </p>
            <p className="text-[11px] text-[#064735]">
              {isAudioPlaying ? 'Live audio playing' : 'Live audio paused'}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleMinimize}
            className="ml-2 flex h-9 w-9 items-center justify-center rounded-lg bg-[#064735] text-white hover:bg-[#082D23]"
            aria-label="Restore Bible reader"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#202923]/70 hover:bg-[#064735]/10"
            aria-label="Close Bible reader"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const handleSelectBook = (bookId: string) => {
    setSelectedBookId(bookId);
    const nextBook = books.find((b) => b.id === bookId);
    if (nextBook?.chapters[0]) {
      setSelectedChapterNum(nextBook.chapters[0].chapter);
    }
    setHighlightedVerse(null);
    setViewMode('read');
  };

  const handleStepChapter = (delta: number) => {
    const next = allChaptersFlat[currentFlatIndex + delta];
    if (!next) return;
    setSelectedBookId(next.bookId);
    setSelectedChapterNum(next.chapter);
    setHighlightedVerse(null);
    setViewMode('read');
  };

  const isVerseBookmarked = (verseNum: number) =>
    bookmarks.some(
      (b) =>
        b.bookId === currentBook?.id &&
        b.chapter === currentChapter?.chapter &&
        b.verse === verseNum,
    );

  const handleToggleBookmark = (verseNum: number, text: string) => {
    if (!currentBook || !currentChapter) return;
    const exists = isVerseBookmarked(verseNum);
    const next = exists
      ? bookmarks.filter(
          (b) =>
            !(
              b.bookId === currentBook.id &&
              b.chapter === currentChapter.chapter &&
              b.verse === verseNum
            ),
        )
      : [
          {
            id: `${currentBook.id}-${currentChapter.chapter}-${verseNum}`,
            bookId: currentBook.id,
            bookName: currentBook.name,
            chapter: currentChapter.chapter,
            verse: verseNum,
            translation,
            excerpt: text,
            savedAtIso: new Date().toISOString(),
          },
          ...bookmarks,
        ];
    setBookmarks(next);
    bibleService.saveBookmarks(next);
  };

  const handleShareVerse = (verseNum: number, text: string) => {
    if (!currentBook || !currentChapter || !onShareVerseToChat) return;
    onShareVerseToChat(
      `📖 ${currentBook.name} ${currentChapter.chapter}:${verseNum} (${translation}) — “${text}”`,
    );
    setSharedVerseNum(verseNum);
    window.setTimeout(() => {
      setSharedVerseNum((prev) => (prev === verseNum ? null : prev));
    }, 1800);
  };

  const jumpToReference = (bookId: string, chapter: number, verse?: number) => {
    setSelectedBookId(bookId);
    setSelectedChapterNum(chapter);
    setHighlightedVerse(verse ?? null);
    setViewMode('read');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/50 backdrop-blur-[2px] lg:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bible-reader-title"
      onClick={onClose}
    >
      {/* Mobile dismissible bottom sheet / Desktop slide-out panel */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[92dvh] w-full flex-col rounded-t-3xl bg-[#F8F6F0] text-[#202923] shadow-2xl lg:h-full lg:max-w-xl lg:rounded-none lg:rounded-l-3xl border-l border-[#064735]/15"
      >
        {/* Mobile sheet drag handle */}
        <div className="flex justify-center pt-2.5 lg:hidden">
          <span className="h-1.5 w-12 rounded-full bg-[#064735]/20" />
        </div>

        {/* Persistent Live Audio Continuity Strip with Inline Audio Controls */}
        <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#082D23] px-3 py-2 text-xs text-white">
          <div className="flex items-center gap-2 min-w-0">
            <Radio className="h-3.5 w-3.5 shrink-0 text-[#F3DC86]" />
            <span className="truncate font-medium">
              {isAudioPlaying ? 'Live Audio Active' : 'Audio Paused'} · {activeSessionTitle} (
              {speakerName})
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleAudioPlay}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-[#F3DC86] hover:bg-white/20"
              aria-label={isAudioPlaying ? 'Pause live audio' : 'Resume live audio'}
              title={isAudioPlaying ? 'Pause live audio' : 'Resume live audio'}
            >
              {isAudioPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onToggleSpeakerMute}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
              aria-label={isSpeakerMuted ? 'Unmute speaker' : 'Mute speaker'}
              title={isSpeakerMuted ? 'Unmute speaker' : 'Mute speaker'}
            >
              {isSpeakerMuted ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Header with Minimize & Obvious Close */}
        <div className="flex items-center justify-between gap-3 border-b border-[#064735]/12 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#064735]" />
            <div>
              <h2
                id="bible-reader-title"
                className="font-serif-heading text-lg font-semibold text-[#082D23]"
              >
                Scripture Reader
              </h2>
              <p className="text-[11px] text-[#202923]/65">
                Live prayer audio stays connected while you read
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMinimize}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#064735]/15 bg-white text-[#082D23] hover:bg-[#064735]/5"
              aria-label="Minimize Bible reader"
              title="Minimize"
            >
              <Minimize2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#064735] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#082D23]"
              aria-label="Close Bible reader"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Controls Toolbar: Book, Chapter, Translation, Text Size, Mode Tabs */}
        <div className="space-y-3 border-b border-[#064735]/10 bg-white px-5 py-3.5">
          <div className="grid grid-cols-3 gap-2">
            <select
              value={currentBook?.id}
              onChange={(e) => handleSelectBook(e.target.value)}
              aria-label="Select Bible book"
              className="min-h-[40px] rounded-xl border border-[#064735]/20 bg-[#F8F6F0] px-2.5 text-xs font-semibold text-[#082D23] focus:border-[#064735] focus:outline-none"
            >
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.name}
                </option>
              ))}
            </select>

            <select
              value={currentChapter?.chapter}
              onChange={(e) => {
                setSelectedChapterNum(Number(e.target.value));
                setHighlightedVerse(null);
                setViewMode('read');
              }}
              aria-label="Select Bible chapter"
              className="min-h-[40px] rounded-xl border border-[#064735]/20 bg-[#F8F6F0] px-2.5 text-xs font-semibold text-[#082D23] focus:border-[#064735] focus:outline-none"
            >
              {currentBook?.chapters.map((ch) => (
                <option key={ch.chapter} value={ch.chapter}>
                  Ch. {ch.chapter}
                </option>
              ))}
            </select>

            <select
              value={translation}
              onChange={(e) => setTranslation(e.target.value as BibleTranslation)}
              aria-label="Select Bible translation"
              className="min-h-[40px] rounded-xl border border-[#064735]/20 bg-[#F8F6F0] px-2.5 text-xs font-semibold text-[#082D23] focus:border-[#064735] focus:outline-none"
            >
              {TRANSLATIONS.map((tr) => (
                <option key={tr} value={tr}>
                  {tr}
                </option>
              ))}
            </select>
          </div>

          {/* View Mode & Adjustable Text Size */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-[#F8F6F0] p-1">
              <button
                type="button"
                onClick={() => setViewMode('read')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  viewMode === 'read'
                    ? 'bg-[#064735] text-white'
                    : 'text-[#202923]/75 hover:text-[#082D23]'
                }`}
              >
                Read
              </button>
              <button
                type="button"
                onClick={() => setViewMode('search')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  viewMode === 'search'
                    ? 'bg-[#064735] text-white'
                    : 'text-[#202923]/75 hover:text-[#082D23]'
                }`}
              >
                <Search className="h-3 w-3" />
                <span>Search</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('bookmarks')}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  viewMode === 'bookmarks'
                    ? 'bg-[#064735] text-white'
                    : 'text-[#202923]/75 hover:text-[#082D23]'
                }`}
              >
                <Bookmark className="h-3 w-3" />
                <span className="tabular-nums">Saved ({bookmarks.length})</span>
              </button>
            </div>

            <div
              className="flex items-center gap-1 rounded-xl border border-[#064735]/15 bg-[#F8F6F0] px-2 py-1"
              aria-label="Adjust text size"
            >
              {(['sm', 'md', 'lg', 'xl'] as BibleTextSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setTextSize(sz)}
                  className={`rounded-md px-2 py-1 text-xs font-semibold uppercase ${
                    textSize === sz
                      ? 'bg-[#064735] text-white'
                      : 'text-[#202923]/70 hover:text-[#082D23]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable Reader Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 scrollbar-thin-light">
          {viewMode === 'read' && currentBook && currentChapter && (
            <div>
              <div className="flex items-baseline justify-between gap-3 border-b border-[#064735]/10 pb-3">
                <div>
                  <h3 className="font-serif-heading text-2xl font-semibold text-[#082D23]">
                    {currentBook.name} {currentChapter.chapter}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#064735] font-medium">
                    {currentChapter.title} · {translation}
                  </p>
                </div>

                {/* Verse Navigation Dropdown */}
                <select
                  value={highlightedVerse ?? ''}
                  onChange={(e) =>
                    setHighlightedVerse(e.target.value ? Number(e.target.value) : null)
                  }
                  aria-label="Jump to verse"
                  className="rounded-lg border border-[#064735]/20 bg-white px-2.5 py-1.5 text-xs font-medium text-[#082D23]"
                >
                  <option value="">All verses</option>
                  {currentChapter.verses.map((v) => (
                    <option key={v.verse} value={v.verse}>
                      Verse {v.verse}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 space-y-2.5">
                {currentChapter.verses.map((v) => {
                  const bookmarked = isVerseBookmarked(v.verse);
                  const isHighlighted = highlightedVerse === v.verse;
                  const isShared = sharedVerseNum === v.verse;
                  return (
                    <div
                      key={v.verse}
                      ref={(el) => {
                        verseRefs.current[v.verse] = el;
                      }}
                      onClick={() =>
                        setHighlightedVerse((prev) => (prev === v.verse ? null : v.verse))
                      }
                      className={`group flex cursor-pointer items-start justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                        isHighlighted
                          ? 'bg-[#D4AF37]/20 ring-1 ring-[#D4AF37]/50'
                          : 'hover:bg-white'
                      }`}
                    >
                      <p className={`${TEXT_SIZE_CLASSES[textSize]} text-[#202923]`}>
                        <sup className="mr-2 font-semibold text-[#064735] tabular-nums">
                          {v.verse}
                        </sup>
                        {v.text}
                      </p>

                      <div
                        className="mt-0.5 flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {onShareVerseToChat && (
                          <button
                            type="button"
                            onClick={() => handleShareVerse(v.verse, v.text)}
                            className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                              isShared
                                ? 'bg-[#064735] text-white'
                                : 'text-[#064735]/45 hover:bg-[#064735]/10 hover:text-[#064735]'
                            }`}
                            aria-label={`Share verse ${v.verse} to room chat`}
                            title="Share verse to live chat"
                          >
                            {isShared ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <Share2 className="h-4 w-4" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(v.verse, v.text)}
                          className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                            bookmarked
                              ? 'bg-[#D4AF37]/25 text-[#082D23]'
                              : 'text-[#064735]/45 hover:bg-[#064735]/10 hover:text-[#064735]'
                          }`}
                          aria-label={bookmarked ? 'Remove bookmark' : `Bookmark verse ${v.verse}`}
                          title={bookmarked ? 'Remove bookmark' : 'Bookmark verse'}
                        >
                          <Bookmark
                            className="h-4 w-4"
                            fill={bookmarked ? '#D4AF37' : 'none'}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {viewMode === 'search' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#064735]/60" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search words or references (e.g. shepherd, peace, Psalm 23)..."
                  aria-label="Search scripture passages"
                  className="w-full rounded-xl border border-[#064735]/20 bg-white py-2.5 pl-10 pr-4 text-sm text-[#202923] focus:border-[#064735] focus:outline-none"
                />
              </div>

              {!searchQuery.trim() ? (
                <p className="py-8 text-center text-xs text-[#202923]/65">
                  Enter a keyword or passage reference to search across available prayer
                  scriptures.
                </p>
              ) : searchResults.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#202923]/65">
                  No passages matched “{searchQuery}”.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {searchResults.map((res) => (
                    <button
                      key={`${res.bookId}-${res.chapter}-${res.verse}`}
                      type="button"
                      onClick={() => jumpToReference(res.bookId, res.chapter, res.verse)}
                      className="w-full rounded-xl border border-[#064735]/12 bg-white p-3.5 text-left hover:border-[#064735]"
                    >
                      <p className="text-xs font-semibold text-[#064735]">
                        {res.bookName} {res.chapter}:{res.verse} ({translation})
                      </p>
                      <p className="mt-1 text-sm text-[#202923]">{res.text}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {viewMode === 'bookmarks' && (
            <div className="space-y-3">
              {bookmarks.length === 0 ? (
                <div className="rounded-2xl border border-[#064735]/10 bg-white p-8 text-center">
                  <Bookmark className="mx-auto h-8 w-8 text-[#064735]/40" />
                  <p className="mt-3 text-sm font-medium text-[#082D23]">
                    No bookmarked verses yet
                  </p>
                  <p className="mt-1 text-xs text-[#202923]/65">
                    Tap the bookmark icon beside any verse while reading to save it for prayer.
                  </p>
                </div>
              ) : (
                bookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#064735]/12 bg-white p-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => jumpToReference(bm.bookId, bm.chapter, bm.verse)}
                      className="flex-1 text-left"
                    >
                      <p className="text-xs font-semibold text-[#064735]">
                        {bm.bookName} {bm.chapter}:{bm.verse} · {bm.translation}
                      </p>
                      <p className="mt-1 text-sm text-[#202923]">{bm.excerpt}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = bookmarks.filter((item) => item.id !== bm.id);
                        setBookmarks(next);
                        bibleService.saveBookmarks(next);
                      }}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#202923]/55 hover:bg-red-50 hover:text-red-700"
                      aria-label="Delete bookmark"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer Chapter Navigation */}
        {viewMode === 'read' && (
          <div className="flex items-center justify-between border-t border-[#064735]/12 bg-white px-5 py-3 pb-safe">
            <button
              type="button"
              onClick={() => handleStepChapter(-1)}
              disabled={currentFlatIndex <= 0}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#064735]/20 px-3.5 py-2 text-xs font-medium text-[#082D23] disabled:opacity-40 hover:bg-[#F8F6F0]"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <span className="text-xs font-medium text-[#202923]/70">
              {currentBook?.name} {currentChapter?.chapter}
            </span>

            <button
              type="button"
              onClick={() => handleStepChapter(1)}
              disabled={currentFlatIndex >= allChaptersFlat.length - 1}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#064735]/20 px-3.5 py-2 text-xs font-medium text-[#082D23] disabled:opacity-40 hover:bg-[#F8F6F0]"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
