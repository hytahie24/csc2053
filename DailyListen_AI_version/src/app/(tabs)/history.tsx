// AI-generated (Claude) - DailyListen AI-assisted version. Not hand-coded; see README.md.
// HISTORY tab: every book featured on a previous day, so older picks stay available.
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { Book, getBookById } from '@/api/librivox';
import BookRow from '@/components/BookRow';
import { COLORS } from '@/constants/colors';
import { useLibrary } from '@/context/LibraryContext';
import { formatDate, previousDays } from '@/utils/daily';

type HistoryItem = { dateLabel: string; book: Book };

export default function HistoryScreen() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(0);
  const [todayKey, setTodayKey] = useState(new Date().toDateString());
  const { library } = useLibrary();

  // If the app stays open past midnight, refresh the list when the tab is opened again.
  useFocusEffect(
    useCallback(() => {
      setTodayKey(new Date().toDateString());
    }, [])
  );

  useEffect(() => {
    const days = previousDays(new Date());
    setLoading(true);

    // Look up every past day's book at the same time. allSettled keeps going even if one fails.
    Promise.allSettled(days.map((day) => getBookById(day.bookId))).then((results) => {
      const loaded: HistoryItem[] = [];
      let failures = 0;
      results.forEach((result, i) => {
        if (result.status === 'fulfilled') {
          loaded.push({ dateLabel: formatDate(days[i].date), book: result.value });
        } else {
          failures++;
        }
      });
      setItems(loaded);
      setFailed(failures);
      setLoading(false);
    });
  }, [todayKey]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.dateLabel}
      contentContainerStyle={items.length === 0 ? styles.emptyContainer : styles.list}
      ListHeaderComponent={
        failed > 0 ? (
          <Text style={styles.warning}>
            {failed} past book(s) couldn't load. Check your connection.
          </Text>
        ) : undefined
      }
      ListEmptyComponent={
        <View style={styles.center}>
          <Text style={styles.emptyEmoji}>📚</Text>
          <Text style={styles.emptyTitle}>No history yet</Text>
          <Text style={styles.emptyText}>Come back tomorrow, when today's book moves here.</Text>
        </View>
      }
      renderItem={({ item }) => {
        const progress = library[item.book.id];
        let status = 'Not started';
        if (progress?.finished) status = '✓ Finished';
        else if (progress?.started) status = `In progress · Chapter ${progress.chapterIndex + 1}`;
        else if (progress) status = 'In your queue';

        return (
          <BookRow
            bookId={item.book.id}
            title={item.book.title}
            subtitle={`${item.dateLabel} · ${item.book.author}`}
            cover={item.book.cover}
            status={status}
          />
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: 10 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyContainer: { flexGrow: 1 },
  emptyEmoji: { fontSize: 50 },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: COLORS.text, marginTop: 10 },
  emptyText: { fontSize: 15, color: COLORS.muted, textAlign: 'center', marginTop: 6 },
  warning: { color: COLORS.accent, marginHorizontal: 20, marginBottom: 6 },
});
