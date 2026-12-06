# DailyListen: AI-ASSISTED VERSION

> **This folder contains AI-generated code.** It was written by **Claude (Anthropic)** from our project
> description, without seeing our own code. It is **not** hand-coded by our team.
> Our original, hand-written version is in [`../Mio_react_native`](../Mio_react_native).
> The two projects are kept separate on purpose so they can be compared.

Team: Zoey Rustogi, Mio Huynh · CSC 2053 Platform-Based Computing · Fall 2026

## Which files are AI-written

Every file below starts with an `AI-generated (Claude)` comment.

| File | What it does |
|---|---|
| `src/app/_layout.tsx` | Stack navigator: the tabs, plus the player screen |
| `src/app/(tabs)/_layout.tsx` | Bottom tabs: Today, Queue, History |
| `src/app/(tabs)/index.tsx` | Today: the featured audiobook |
| `src/app/(tabs)/queue.tsx` | Listening Queue |
| `src/app/(tabs)/history.tsx` | History of past featured books |
| `src/app/book/[id].tsx` | Audio player (expo-audio): chapters, play/pause, skip, resume |
| `src/api/librivox.ts` | Fetches books from the LibriVox API |
| `src/context/LibraryContext.tsx` | Saves listening progress (React Context and AsyncStorage) |
| `src/utils/daily.ts` | Picks today's book and builds the history list |
| `src/data/featuredBooks.ts` | The 20 featured LibriVox book IDs |
| `src/components/BookRow.tsx` | Book row used by Queue and History |
| `src/constants/colors.ts` | App colors |

Everything else (`assets/`, `scripts/`, the other files in `src/components`, `src/hooks` and `src/constants/theme.ts`, and the config files) comes from the default `create-expo-app` template and is unchanged.

## How to run

```
cd DailyListen_AI_version
npm install
npx expo start
```

Scan the QR code with Expo Go (iPhone: Camera app; Android: Expo Go). On campus Wi-Fi use `npx expo start --tunnel`.
No API key is needed. Data comes from the free [LibriVox API](https://librivox.org/api/info).

## How it differs from our original

Our original version loads a daily book, queue and history, but it has **no audio playback**. This AI version adds a
chapter-by-chapter audio player with saved progress, and fixes our original's UTC day-change bug. See our project
summary for the full comparison.
