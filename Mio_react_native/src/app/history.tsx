import React, { useState, useEffect } from 'react';
import { View, Text, Image, FlatList, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function History() {

  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    getHistory();
  }, []);

  async function getHistory() {

    const savedHistory = await AsyncStorage.getItem('history');

    if (savedHistory !== null) {
      setHistory(JSON.parse(savedHistory));
    }
  }

  return (
    <View style={styles.container}>

      <Text style={styles.heading}>Listening History</Text>

      <FlatList
        data={history}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={<Text>No books in your history yet.</Text>}
        renderItem={({ item }) => (

          <View style={styles.book}>

            <Image
              source={{ uri: item.coverart_jpg || item.coverart_thumbnail }}
              style={styles.cover}
              resizeMode="contain"
            />

            <View>
              <Text style={styles.title}>{item.title}</Text>
              <Text>
                {item.authors?.[0]?.first_name} {item.authors?.[0]?.last_name}
              </Text>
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
    padding: 50,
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
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
});