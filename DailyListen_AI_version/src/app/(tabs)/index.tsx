// AI-generated (Claude) - DailyListen AI-assisted version. Not hand-coded; see README.md.
// TODAY tab: shows the one featured audiobook for today.
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Book, getBookById } from '@/api/librivox';
import { COLORS } from '@/constants/colors';
import { useLibrary } from '@/context/LibraryContext';
import { bookIdForDate, formatDate } from '@/utils/daily';

export default function TodayScreen() {
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { library, addToQueue } = useLibrary();

  const today = new Date();
  const todaysBookId = bookIdForDate(today);

  const loadBook = useCallback(() => {
    setLoading(true);
    setError(null);
    getBookById(todaysBookId)
      .then((result) => setBook(result))
      .catch((err) => {
        console.error(err);
        setError("Couldn't load today's audiobook. Check your internet connection and pull down to try again.");
      })
      .finally(() => setLoading(false));
  }, [todaysBookId]);

  useEffect(() => {
    loadBook();
  }, [loadBook]);

  const progress = book ? library[book.id] : undefined;
  let playLabel = '▶  Start Listening';
  if (progress?.finished) playLabel = '↺  Listen Again';
  else if (progress?.started) playLabel = `▶  Continue (Chapter ${progress.chapterIndex + 1})`;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={false} onRefresh={loadBook} />}>
      <Text style={styles.date}>{formatDate(today)}</Text>
      <Text style={styles.heading}>Today's Free Audiobook</Text>

      {loading && <ActivityIndicator size="large" color={COLORS.accent} style={styles.spinner} />}

      {error && !loading && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.secondaryButton} onPress={loadBook}>
            <Text style={styles.secondaryButtonText}>Try Again</Text>
          </Pressable>
        </View>
      )}

      {book && !loading && (
        <View style={styles.card}>
          {book.cover ? (
            <Image source={{ uri: book.cover }} style={styles.cover} contentFit="cover" />
          ) : (
            <View style={[styles.cover, styles.coverPlaceholder]}>
              <Text style={{ fontSize: 60 }}>🎧</Text>
            </View>
          )}

          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.author}>by {book.author}</Text>
          <Text style={styles.meta}>
            {book.chapters.length} chapters · {book.totalTime} total
          </Text>

          <Link href={{ pathname: '/book/[id]', params: { id: book.id } }} asChild>
            <Pressable style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>{playLabel}</Text>
            </Pressable>
          </Link>

          {!progress && (
            <Pressable style={styles.secondaryButton} onPress={() => addToQueue(book)}>
              <Text style={styles.secondaryButtonText}>＋ Save to Queue</Text>
            </Pressable>
          )}
          {progress && !progress.finished && (
            <Text style={styles.savedNote}>✓ In your listening queue</Text>
          )}

          <Text style={styles.sectionLabel}>About this book</Text>
          <Text style={styles.description}>{book.description}</Text>
          <Text style={styles.credit}>Free public-domain recording from LibriVox</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  date: { fontSize: 14, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 1 },
  heading: { fontSize: 26, fontWeight: 'bold', color: COLORS.text, marginBottom: 16 },
  spinner: { marginTop: 60 },
  card: { backgroundColor: COLORS.card, borderRadius: 16, padding: 20, alignItems: 'center' },
  cover: { width: 220, height: 220, borderRadius: 12, backgroundColor: COLORS.border },
  coverPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', color: COLORS.text, textAlign: 'center', marginTop: 16 },
  author: { fontSize: 16, color: COLORS.muted, marginTop: 4 },
  meta: { fontSize: 14, color: COLORS.muted, marginTop: 4 },
  primaryButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: 30,
    marginTop: 20,
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  primaryButtonText: { color: 'white', fontSize: 17, fontWeight: '600' },
  secondaryButton: {
    backgroundColor: COLORS.accentLight,
    paddingVertical: 12,
    borderRadius: 30,
    marginTop: 10,
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  secondaryButtonText: { color: COLORS.accent, fontSize: 16, fontWeight: '600' },
  savedNote: { color: COLORS.accent, marginTop: 12, fontWeight: '500' },
  sectionLabel: {
    alignSelf: 'flex-start',
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 24,
    marginBottom: 6,
  },
  description: { fontSize: 15, lineHeight: 22, color: COLORS.text },
  credit: { fontSize: 12, color: COLORS.muted, marginTop: 16 },
  errorBox: { backgroundColor: COLORS.card, padding: 20, borderRadius: 12 },
  errorText: { color: COLORS.text, fontSize: 15, textAlign: 'center' },
});
