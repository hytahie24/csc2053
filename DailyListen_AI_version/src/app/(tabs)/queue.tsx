// AI-generated (Claude) - DailyListen AI-assisted version. Not hand-coded; see README.md.
// QUEUE tab: books the user saved or started but hasn't finished.
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import BookRow from '@/components/BookRow';
import { COLORS } from '@/constants/colors';
import { useLibrary } from '@/context/LibraryContext';
import { formatTime } from '@/utils/daily';

export default function QueueScreen() {
  const { library, removeFromLibrary } = useLibrary();

  // Unfinished books, most recently listened first.
  const queue = Object.values(library)
    .filter((entry) => !entry.finished)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <FlatList
      data={queue}
      keyExtractor={(item) => item.id}
      contentContainerStyle={queue.length === 0 ? styles.emptyContainer : styles.list}
      ListHeaderComponent={
        queue.length > 0 ? (
          <Text style={styles.hint}>Tap a book to pick up where you left off.</Text>
        ) : undefined
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🎧</Text>
          <Text style={styles.emptyTitle}>Your queue is empty</Text>
          <Text style={styles.emptyText}>
            Start today's audiobook or tap "Save to Queue" and it will show up here.
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <View>
          <BookRow
            bookId={item.id}
            title={item.title}
            subtitle={item.author}
            cover={item.cover}
            status={
              item.started
                ? `Chapter ${item.chapterIndex + 1} of ${item.chapterCount} · ${formatTime(item.position)} in`
                : 'Not started'
            }
          />
          <Pressable onPress={() => removeFromLibrary(item.id)} style={styles.remove}>
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: 10 },
  hint: { color: COLORS.muted, marginHorizontal: 20, marginBottom: 4 },
  emptyContainer: { flexGrow: 1, justifyContent: 'center' },
  empty: { alignItems: 'center', padding: 40 },
  emptyEmoji: { fontSize: 50 },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: COLORS.text, marginTop: 10 },
  emptyText: { fontSize: 15, color: COLORS.muted, textAlign: 'center', marginTop: 6 },
  remove: { alignSelf: 'flex-end', marginRight: 24, marginBottom: 4 },
  removeText: { color: COLORS.muted, fontSize: 13 },
});
