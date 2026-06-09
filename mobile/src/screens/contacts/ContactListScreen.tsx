import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function ContactListScreen() {
  return (
    <View style={styles.container}>
      <Text>Contact List Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
