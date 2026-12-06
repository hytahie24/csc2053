// AI-generated (Claude) - DailyListen AI-assisted version. Not hand-coded; see README.md.
// Keeps the user's listening progress for every book they've saved or started,
// and saves it to the phone with AsyncStorage so it survives closing the app.
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

import type { Book } from '@/api/librivox';

const STORAGE_KEY = 'dailylisten.library.v1';

export type Progress = {
  id: string;
  title: string;
  author: string;
  cover: string | null;
  chapterCount: number;
  chapterIndex: number; // which chapter they're on
  position: number; // seconds into that chapter
  started: boolean;
  finished: boolean;
  updatedAt: number;
};

type LibraryContextValue = {
  library: Record<string, Progress>;
  loaded: boolean;
  addToQueue: (book: Book) => void;
  removeFromLibrary: (id: string) => void;
  saveProgress: (book: Book, chapterIndex: number, position: number) => void;
  markFinished: (book: Book) => void;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

function newEntry(book: Book): Progress {
  return {
    id: book.id,
    title: book.title,
    author: book.author,
    cover: book.cover,
    chapterCount: book.chapters.length,
    chapterIndex: 0,
    position: 0,
    started: false,
    finished: false,
    updatedAt: Date.now(),
  };
}

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [library, setLibrary] = useState<Record<string, Progress>>({});
  const [loaded, setLoaded] = useState(false);

  // Load saved progress once when the app starts.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((json) => {
        if (json) setLibrary(JSON.parse(json));
      })
      .catch((error) => console.error('Could not load library', error))
      .finally(() => setLoaded(true));
  }, []);

  // Save whenever the library changes (after the first load).
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(library)).catch((error) =>
      console.error('Could not save library', error)
    );
  }, [library, loaded]);

  function addToQueue(book: Book) {
    setLibrary((prev) => (prev[book.id] ? prev : { ...prev, [book.id]: newEntry(book) }));
  }

  function removeFromLibrary(id: string) {
    setLibrary((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }

  function saveProgress(book: Book, chapterIndex: number, position: number) {
    setLibrary((prev) => {
      const entry = prev[book.id] ?? newEntry(book);
      return {
        ...prev,
        [book.id]: {
          ...entry,
          chapterIndex,
          position: Math.floor(position),
          started: true,
          updatedAt: Date.now(),
        },
      };
    });
  }

  function markFinished(book: Book) {
    setLibrary((prev) => {
      const entry = prev[book.id] ?? newEntry(book);
      return {
        ...prev,
        [book.id]: { ...entry, started: true, finished: true, updatedAt: Date.now() },
      };
    });
  }

  return (
    <LibraryContext.Provider
      value={{ library, loaded, addToQueue, removeFromLibrary, saveProgress, markFinished }}>
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary(): LibraryContextValue {
  const value = useContext(LibraryContext);
  if (!value) throw new Error('useLibrary must be used inside <LibraryProvider>');
  return value;
}
