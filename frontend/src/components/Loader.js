import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';

export default function Loader({ message = 'Loading...' }) {
  return (
    <View style={styles.container}>
      <View style={styles.box}>
        <ActivityIndicator size="large" color="#024BAB" />
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff',
  },
  box: {
    borderWidth: 2, borderColor: '#000', padding: 24, alignItems: 'center', gap: 12,
    shadowColor: '#000', shadowOpacity: 1, shadowRadius: 0,
    shadowOffset: { width: 4, height: 4 }, elevation: 4,
  },
  text: { fontSize: 14, fontWeight: '600', color: '#000' },
});
