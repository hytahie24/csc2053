
import React, { useState, useEffect } from 'react';
import { View, Text, Image, Button, StyleSheet, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link } from 'expo-router';

export default function Home() {

  const [book, setBook] = useState<any>(null);

  useEffect(() => {
    getDailyBook();
  }, []);

  async function getDailyBook() {

    const today = new Date().toDateString();

    const savedBook = await AsyncStorage.getItem('dailyBook');
    const savedDate = await AsyncStorage.getItem('savedDate');

    // Check if today's book is already saved
    if (savedBook !== null && savedDate === today) {
      setBook(JSON.parse(savedBook));
      return;
    }

    // Get books from LibriVox
    const response = await fetch(
      'https://librivox.org/api/feed/audiobooks/?format=json&limit=50&coverart=1'
    );

    const data = await response.json();

    const books = data.books;

    // Select a random book
    const randomNumber = Math.floor(Math.random() * books.length);
    const selectedBook = books[randomNumber];

    setBook(selectedBook);

    // Save today's book and date
    await AsyncStorage.setItem('dailyBook', JSON.stringify(selectedBook));
    await AsyncStorage.setItem('savedDate', today);

    // Add book to History
    const savedHistory = await AsyncStorage.getItem('history');

    let history = [];

    if (savedHistory !== null) {
      history = JSON.parse(savedHistory);
    }

    history.unshift(selectedBook);

    await AsyncStorage.setItem('history', JSON.stringify(history));
  }

  async function addToQueue() {

    const savedQueue = await AsyncStorage.getItem('queue');

    let queue = [];

    if (savedQueue !== null) {
      queue = JSON.parse(savedQueue);
    }

    queue.push({
      ...book,
      status: 'Not Started'
    });

    await AsyncStorage.setItem('queue', JSON.stringify(queue));
  }

  if (book === null) {
    return (
      <View style={styles.container}>
        <Text>Loading audiobook...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.heading}>Daily Listen</Text>
      <Text>Your free audiobook of the day</Text>

      <Image
        source={{ uri: book.coverart_jpg || book.coverart_thumbnail }}
        style={styles.cover}
        resizeMode="contain"
      />

      <Text style={styles.title}>{book.title}</Text>

      <Text>
        By {book.authors?.[0]?.first_name} {book.authors?.[0]?.last_name}
      </Text>

      <View style={styles.button}>
        <Button title="Add to Listening Queue" onPress={addToQueue} />
      </View>

      <View style={styles.links}>
        <Link href="./history">View History</Link>
        <Link href="./queue">Listening Queue</Link>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 100,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  cover: {
    width: 180,
    height: 250,
    margin: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    margin: 10,
  },
  button: {
    marginTop: 20,
  },
  links: {
    marginTop: 30,
    gap: 20,
    alignItems: 'center',
  },
});