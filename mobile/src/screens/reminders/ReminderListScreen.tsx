import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function ReminderListScreen() {
  return (
    <View style={styles.container}>
      <Text>Reminder List Screen</Text>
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
