// AI-generated (Claude) - DailyListen AI-assisted version. Not hand-coded; see README.md.
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '@/constants/colors';

type Props = {
  bookId: string;
  title: string;
  subtitle: string; // author, or date featured
  cover: string | null;
  status?: string; // e.g. "Chapter 3 of 12" or "Finished"
};

// One tappable row used by the Queue and History lists. Tapping opens the player.
export default function BookRow({ bookId, title, subtitle, cover, status }: Props) {
  return (
    <Link href={{ pathname: '/book/[id]', params: { id: bookId } }} asChild>
      <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        {cover ? (
          <Image source={{ uri: cover }} style={styles.cover} contentFit="cover" />
        ) : (
          <View style={[styles.cover, styles.coverPlaceholder]}>
            <Text style={styles.placeholderText}>🎧</Text>
          </View>
        )}
        <View style={styles.text}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
          {status ? <Text style={styles.status}>{status}</Text> : null}
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    backgroundColor: COLORS.card,
    borderRadius: 12,
  },
  pressed: { opacity: 0.7 },
  cover: { width: 60, height: 60, borderRadius: 8, backgroundColor: COLORS.border },
  coverPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  placeholderText: { fontSize: 26 },
  text: { flex: 1, marginLeft: 12 },
  title: { fontSize: 16, fontWeight: '600', color: COLORS.text },
  subtitle: { fontSize: 14, color: COLORS.muted, marginTop: 2 },
  status: { fontSize: 13, color: COLORS.accent, marginTop: 4, fontWeight: '500' },
});
