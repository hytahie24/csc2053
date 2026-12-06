
import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, Button, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link } from 'expo-router';

const Home = () => {

  const [dailyBook, setDailyBook] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  function getDailyBook() {

    fetch('https://librivox.org/api/feed/audiobooks/?format=json&limit=50&coverart=1')
      .then((response) => response.json())
      .then(async (json) => {

        const today = new Date().toDateString();

        const savedDate = await AsyncStorage.getItem('savedDate');
        const savedBook = await AsyncStorage.getItem('dailyBook');

        if (savedDate === today && savedBook) {
          setDailyBook(JSON.parse(savedBook));
        } else {

          const books = json.books;

          if (!books || books.length === 0) {
            setLoading(false);
            return;
          }

          const dayNumber = Math.floor(Date.now() / 86400000);
          const selectedBook = books[dayNumber % books.length];

          setDailyBook(selectedBook);

          await AsyncStorage.setItem('dailyBook', JSON.stringify(selectedBook));
          await AsyncStorage.setItem('savedDate', today);

          let history = await AsyncStorage.getItem('history');
          let historyList = history ? JSON.parse(history) : [];

          historyList.push(selectedBook);

          await AsyncStorage.setItem('history', JSON.stringify(historyList));
        }

        setLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setLoading(false);
      });
  }

  useEffect(() => {
    getDailyBook();
  }, []);

  async function addToQueue() {

    let queue = await AsyncStorage.getItem('queue');
    let queueList = queue ? JSON.parse(queue) : [];

    const alreadyAdded = queueList.some(
      (book: any) => book.id === dailyBook.id
    );

    if (!alreadyAdded) {
      queueList.push({
        ...dailyBook,
        status: 'Not Started'
      });

      await AsyncStorage.setItem('queue', JSON.stringify(queueList));
    }
  }

  if (loading) {
    return <Text>Loading today's audiobook...</Text>;
  }

  if (!dailyBook) {
    return <Text>Could not load today's audiobook.</Text>;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.heading}>Daily Listen</Text>

      <Text style={styles.subtitle}>
        Your free audiobook of the day
      </Text>

      {dailyBook.coverart_jpg && (
        <Image
          source={{ uri: dailyBook.coverart_jpg }}
          style={styles.image}
        />
      )}

      <Text style={styles.title}>{dailyBook.title}</Text>

      <Text style={styles.author}>
        {dailyBook.authors?.[0]?.first_name}{' '}
        {dailyBook.authors?.[0]?.last_name}
      </Text>

      <Text style={styles.description}>
        {dailyBook.description}
      </Text>

      <Button
        title="Add to Listening Queue"
        onPress={addToQueue}
      />

      <View style={styles.links}>
        <Link href="/history">View History</Link>
        <Link href="/queue">Listening Queue</Link>
      </View>

    </ScrollView>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 30,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    margin: 10,
  },
  image: {
    width: 180,
    height: 240,
    resizeMode: 'contain',
    margin: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  author: {
    fontSize: 16,
    margin: 8,
  },
  description: {
    textAlign: 'center',
    margin: 10,
  },
  links: {
    flexDirection: 'row',
    gap: 25,
    marginTop: 25,
    marginBottom: 20,
  },
});
