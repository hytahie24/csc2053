import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Button, FlatList, StyleSheet, Text, View } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const ListOfBooks = () => {

  const [Books, setBooks] = useState();
  
  function getBooksFromAPI() {
  fetch('')
    .then((response) => response.json())
    .then((json) => {  
      console.log(json);   
      setBooks(json.books); 
    })
    .catch((error) => {
       console.error(error);
    });
}
         
  return (   

  );
}

const styles = StyleSheet.create({
    container: {
     paddingTop: 100,
     flex: 1,
     alignItems: "center",
     justifyContent: "center",
    },
    item: {
      padding: 10,
      fontSize: 20,
      height: 60,
    },
    border: {
      borderWidth: 1,
      borderColor: "gray",
      width: "100%"
    },
  });  

export default ListOfBooks;
  