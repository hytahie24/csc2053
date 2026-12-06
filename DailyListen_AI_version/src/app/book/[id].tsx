// AI-generated (Claude) - DailyListen AI-assisted version. Not hand-coded; see README.md.
// PLAYER screen: streams the chapters of one audiobook and remembers where you stopped.
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Book, getBookById } from '@/api/librivox';
import { COLORS } from '@/constants/colors';
import { useLibrary } from '@/context/LibraryContext';
import { formatTime } from '@/utils/daily';

const SKIP_SECONDS = 30;
const SAVE_EVERY_SECONDS = 15;

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chapterIndex, setChapterIndex] = useState(0);
  const { library, loaded, saveProgress, markFinished, addToQueue } = useLibrary();

  // One audio player for this screen. It is released automatically when you leave the screen.
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);

  const hasSetUp = useRef(false); // have we loaded the first chapter yet?
  const pendingSeek = useRef(0); // seconds to jump to once the chapter finishes loading
  const userPressedPlay = useRef(false); // only save progress after real listening

  // Always-current copy of what we need to save, so the "leaving the screen" cleanup can use it.
  const latest = useRef({ book, chapterIndex, time: 0 });
  useEffect(() => {
    latest.current = { book, chapterIndex, time: status.currentTime };
  });

  // 1. Download the book's details and chapter list from LibriVox.
  useEffect(() => {
    if (!id) return;
    getBookById(id)
      .then(setBook)
      .catch((err) => {
        console.error(err);
        setError("Couldn't load this audiobook. Check your internet connection.");
      });
  }, [id]);

  function loadChapter(theBook: Book, index: number, autoPlay: boolean) {
    setChapterIndex(index);
    player.replace({ uri: theBook.chapters[index].url });
    if (autoPlay) {
      userPressedPlay.current = true;
      player.play();
    }
  }

  // 2. Once the book and saved progress are ready, open the chapter where the user left off.
  useEffect(() => {
    if (!book || !loaded || hasSetUp.current || book.chapters.length === 0) return;
    hasSetUp.current = true;

    const saved = library[book.id];
    if (saved && saved.started && !saved.finished) {
      const index = Math.min(saved.chapterIndex, book.chapters.length - 1);
      pendingSeek.current = saved.position;
      loadChapter(book, index, false);
    } else {
      loadChapter(book, 0, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book, loaded]);

  // 3. When the chapter has loaded, jump to the saved position.
  useEffect(() => {
    if (status.isLoaded && pendingSeek.current > 0) {
      const seconds = pendingSeek.current;
      pendingSeek.current = 0;
      player.seekTo(seconds);
    }
  }, [status.isLoaded, player]);

  // 4. Save progress every few seconds while playing.
  const saveTick = Math.floor(status.currentTime / SAVE_EVERY_SECONDS);
  useEffect(() => {
    if (book && status.playing && userPressedPlay.current) {
      saveProgress(book, chapterIndex, status.currentTime);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saveTick]);

  // 5. Save one last time when the user leaves this screen.
  useEffect(() => {
    return () => {
      const { book: b, chapterIndex: c, time } = latest.current;
      if (b && userPressedPlay.current) saveProgress(b, c, time);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 6. When a chapter ends, move to the next one, or mark the book finished after the last.
  useEffect(() => {
    if (!status.didJustFinish || !book) return;
    const next = chapterIndex + 1;
    if (next < book.chapters.length) {
      saveProgress(book, next, 0);
      loadChapter(book, next, true);
    } else {
      markFinished(book);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status.didJustFinish]);

  // ---------- button handlers ----------
  function togglePlay() {
    if (!book) return;
    if (status.playing) {
      player.pause();
      saveProgress(book, chapterIndex, status.currentTime);
    } else {
      userPressedPlay.current = true;
      player.play();
      saveProgress(book, chapterIndex, status.currentTime);
    }
  }

  function skip(seconds: number) {
    const duration = status.duration || 0;
    let target = status.currentTime + seconds;
    if (target < 0) target = 0;
    if (duration > 0 && target > duration - 1) target = duration - 1;
    player.seekTo(target);
  }

  function goToChapter(index: number) {
    if (!book || index < 0 || index >= book.chapters.length) return;
    pendingSeek.current = 0;
    saveProgress(book, index, 0);
    loadChapter(book, index, true);
  }

  // ---------- screen ----------
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!book) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  const progress = library[book.id];
  const chapter = book.chapters[chapterIndex];
  const duration = status.duration || chapter?.seconds || 0;
  const percent = duration > 0 ? Math.min(100, (status.currentTime / duration) * 100) : 0;
  const isLoading = !status.isLoaded || status.isBuffering;

  const header = (
    <View style={styles.playerCard}>
      {book.cover ? (
        <Image source={{ uri: book.cover }} style={styles.cover} contentFit="cover" />
      ) : (
        <View style={[styles.cover, styles.coverPlaceholder]}>
          <Text style={{ fontSize: 60 }}>🎧</Text>
        </View>
      )}
      <Text style={styles.title}>{book.title}</Text>
      <Text style={styles.author}>by {book.author}</Text>

      <Text style={styles.chapterName} numberOfLines={2}>
        Chapter {chapterIndex + 1} of {book.chapters.length}: {chapter?.title}
      </Text>

      {/* progress bar */}
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${percent}%` }]} />
      </View>
      <View style={styles.timeRow}>
        <Text style={styles.time}>{formatTime(status.currentTime)}</Text>
        <Text style={styles.time}>{formatTime(duration)}</Text>
      </View>

      {/* controls */}
      <View style={styles.controls}>
        <Pressable onPress={() => goToChapter(chapterIndex - 1)} disabled={chapterIndex === 0}>
          <Text style={[styles.controlIcon, chapterIndex === 0 && styles.disabled]}>⏮</Text>
        </Pressable>
        <Pressable onPress={() => skip(-SKIP_SECONDS)}>
          <Text style={styles.controlText}>-30s</Text>
        </Pressable>
        <Pressable style={styles.playButton} onPress={togglePlay}>
          {isLoading && status.playing ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.playIcon}>{status.playing ? '❚❚' : '▶'}</Text>
          )}
        </Pressable>
        <Pressable onPress={() => skip(SKIP_SECONDS)}>
          <Text style={styles.controlText}>+30s</Text>
        </Pressable>
        <Pressable
          onPress={() => goToChapter(chapterIndex + 1)}
          disabled={chapterIndex >= book.chapters.length - 1}>
          <Text
            style={[
              styles.controlIcon,
              chapterIndex >= book.chapters.length - 1 && styles.disabled,
            ]}>
            ⏭
          </Text>
        </Pressable>
      </View>

      {/* queue / finished buttons */}
      <View style={styles.actionRow}>
        {!progress && (
          <Pressable style={styles.smallButton} onPress={() => addToQueue(book)}>
            <Text style={styles.smallButtonText}>＋ Save to Queue</Text>
          </Pressable>
        )}
        {progress?.finished ? (
          <Text style={styles.finishedText}>✓ You finished this book</Text>
        ) : (
          <Pressable style={styles.smallButton} onPress={() => markFinished(book)}>
            <Text style={styles.smallButtonText}>✓ Mark as Finished</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.listHeading}>Chapters</Text>
    </View>
  );

  return (
    <>
      <Stack.Screen options={{ title: book.title }} />
      <FlatList
        data={book.chapters}
        keyExtractor={(_, index) => String(index)}
        ListHeaderComponent={header}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }) => (
          <Pressable
            style={[styles.chapterRow, index === chapterIndex && styles.chapterRowActive]}
            onPress={() => goToChapter(index)}>
            <Text style={styles.chapterNumber}>{index + 1}</Text>
            <Text style={styles.chapterTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.chapterTime}>{formatTime(item.seconds)}</Text>
          </Pressable>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  errorText: { fontSize: 16, color: COLORS.text, textAlign: 'center' },
  listContent: { paddingBottom: 40 },
  playerCard: { alignItems: 'center', padding: 20 },
  cover: { width: 200, height: 200, borderRadius: 12, backgroundColor: COLORS.border },
  coverPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, textAlign: 'center', marginTop: 14 },
  author: { fontSize: 16, color: COLORS.muted, marginTop: 4 },
  chapterName: { fontSize: 15, color: COLORS.text, textAlign: 'center', marginTop: 14 },
  barTrack: {
    alignSelf: 'stretch',
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    marginTop: 16,
    overflow: 'hidden',
  },
  barFill: { height: 6, backgroundColor: COLORS.accent },
  timeRow: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  time: { fontSize: 13, color: COLORS.muted },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    marginTop: 14,
    paddingHorizontal: 10,
  },
  controlIcon: { fontSize: 28, color: COLORS.text },
  controlText: { fontSize: 17, fontWeight: '600', color: COLORS.text },
  disabled: { opacity: 0.3 },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: { color: 'white', fontSize: 26, fontWeight: 'bold' },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 20, flexWrap: 'wrap', justifyContent: 'center' },
  smallButton: {
    backgroundColor: COLORS.accentLight,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  smallButtonText: { color: COLORS.accent, fontWeight: '600' },
  finishedText: { color: COLORS.accent, fontWeight: '600', paddingVertical: 8 },
  listHeading: {
    alignSelf: 'flex-start',
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 24,
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  chapterRowActive: { backgroundColor: COLORS.accentLight },
  chapterNumber: { width: 30, fontSize: 14, color: COLORS.muted },
  chapterTitle: { flex: 1, fontSize: 15, color: COLORS.text },
  chapterTime: { fontSize: 13, color: COLORS.muted, marginLeft: 8 },
});
