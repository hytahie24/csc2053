import React, { useState, useEffect } from 'react';
import { View, Text, Image, FlatList, StyleSheet, Button } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Queue() {

  const [queue, setQueue] = useState<any[]>([]);

  useEffect(() => {
    getQueue();
  }, []);

  async function getQueue() {

    const savedQueue = await AsyncStorage.getItem('queue');

    if (savedQueue !== null) {
      setQueue(JSON.parse(savedQueue));
    }
  }

  async function changeStatus(id: number) {

    const newQueue = queue.map((book) => {

      if (book.id === id) {

        if (book.status === 'Not Started') {
          return { ...book, status: 'In Progress' };
        } else {
          return { ...book, status: 'Not Started' };
        }
      }

      return book;
    });

    setQueue(newQueue);

    await AsyncStorage.setItem('queue', JSON.stringify(newQueue));
  }

  async function removeBook(id: number) {

    const newQueue = queue.filter((book) => book.id !== id);

    setQueue(newQueue);

    await AsyncStorage.setItem('queue', JSON.stringify(newQueue));
  }

  return (
    <View style={styles.container}>

      <Text style={styles.heading}>Listening Queue</Text>

      <FlatList
        data={queue}
        keyExtractor={(item, index) => index.toString()}
        ListEmptyComponent={<Text>Your listening queue is empty.</Text>}
        renderItem={({ item }) => (

          <View style={styles.book}>

            <Image
              source={{ uri: item.coverart_jpg || item.coverart_thumbnail }}
              style={styles.cover}
              resizeMode="contain"
            />

            <View style={styles.info}>

              <Text style={styles.title}>{item.title}</Text>
              <Text>Status: {item.status}</Text>

              <Button
                title="Change Status"
                onPress={() => changeStatus(item.id)}
              />

              <Button
                title="Remove"
                onPress={() => removeBook(item.id)}
              />

            </View>

          </View>
        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 100,
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  book: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 10,
    marginBottom: 10,
  },
  cover: {
    width: 70,
    height: 100,
    marginRight: 15,
  },
  info: {
    flex: 1,
    gap: 5,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});