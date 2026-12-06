import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Button } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Queue = () => {

  const [books, setBooks] = useState<any[]>([]);

  useEffect(() => {
    getQueue();
  }, []);

  async function getQueue() {

    const queue = await AsyncStorage.getItem('queue');

    if (queue) {
      setBooks(JSON.parse(queue));
    }
  }

  async function updateStatus(id: number) {

    const updatedBooks = books.map((book) => {

      if (book.id === id) {

        return {
          ...book,
          status: book.status === 'Not Started'
            ? 'In Progress'
            : 'Not Started'
        };

      }

      return book;
    });

    setBooks(updatedBooks);

    await AsyncStorage.setItem(
      'queue',
      JSON.stringify(updatedBooks)
    );
  }

  async function removeBook(id: number) {

    const updatedBooks = books.filter(
      (book) => book.id !== id
    );

    setBooks(updatedBooks);

    await AsyncStorage.setItem(
      'queue',
      JSON.stringify(updatedBooks)
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.heading}>Listening Queue</Text>

      <FlatList
        data={books}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (

          <View style={styles.book}>

            <Text style={styles.title}>{item.title}</Text>

            <Text>Status: {item.status}</Text>

            <Button
              title="Change Status"
              onPress={() => updateStatus(item.id)}
            />

            <Button
              title="Remove from Queue"
              onPress={() => removeBook(item.id)}
            />

          </View>
        )}
      />

    </View>
  );
};

export default Queue;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  book: {
    borderWidth: 1,
    padding: 15,
    marginBottom: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
});