// AI-generated (Claude) - DailyListen AI-assisted version. Not hand-coded; see README.md.
import { Tabs } from 'expo-router/js-tabs';
import React from 'react';
import { Text } from 'react-native';

import { COLORS } from '@/constants/colors';

// Small emoji icons so we don't need an extra icon library.
function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: { backgroundColor: COLORS.card },
        headerStyle: { backgroundColor: COLORS.background },
        headerTitleStyle: { color: COLORS.text },
        sceneStyle: { backgroundColor: COLORS.background },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          headerTitle: 'DailyListen',
          tabBarIcon: ({ focused }) => <TabIcon emoji="☀️" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="queue"
        options={{
          title: 'Queue',
          headerTitle: 'Listening Queue',
          tabBarIcon: ({ focused }) => <TabIcon emoji="🎧" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ focused }) => <TabIcon emoji="📚" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
