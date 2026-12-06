// AI-generated (Claude) - DailyListen AI-assisted version. Not hand-coded; see README.md.
import { Stack } from 'expo-router';
import { setAudioModeAsync } from 'expo-audio';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';

import { COLORS } from '@/constants/colors';
import { LibraryProvider } from '@/context/LibraryContext';

// Root of the app: the three tabs live in (tabs), and the player screen opens on top of them.
export default function RootLayout() {
  useEffect(() => {
    // Let audiobooks play even when the phone's silent switch is on.
    setAudioModeAsync({ playsInSilentMode: true }).catch((error) =>
      console.error('Could not set audio mode', error)
    );
  }, []);

  return (
    <LibraryProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.accent,
          headerTitleStyle: { color: COLORS.text },
          contentStyle: { backgroundColor: COLORS.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="book/[id]" options={{ title: 'Now Playing', headerBackTitle: 'Back' }} />
      </Stack>
    </LibraryProvider>
  );
}
