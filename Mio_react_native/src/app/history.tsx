import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const History = () => {

  const [books, setBooks] = useState<any[]>([]);

  useEffect(() => {
    getHistory();
  }, []);

  async function getHistory() {

    const history = await AsyncStorage.getItem('history');

    if (history) {
      setBooks(JSON.parse(history));
    }
  }

  return (
    <View style={styles.container}>

      <Text style={styles.heading}>Listening History</Text>

      <FlatList
        data={books}
        keyExtractor={(item, index) => item.id.toString() + index}
        renderItem={({ item }) => (

          <View style={styles.book}>

            {item.coverart_jpg && (
              <Image
                source={{ uri: item.coverart_jpg }}
                style={styles.image}
              />
            )}

            <View>
              <Text style={styles.title}>{item.title}</Text>

              <Text>
                {item.authors?.[0]?.first_name}{' '}
                {item.authors?.[0]?.last_name}
              </Text>
            </View>

          </View>
        )}
      />

    </View>
  );
};

export default History;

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
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 1,
    padding: 10,
  },
  image: {
    width: 60,
    height: 80,
    marginRight: 15,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});