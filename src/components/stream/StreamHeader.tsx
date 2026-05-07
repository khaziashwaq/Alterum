/**
 * Alterum — StreamHeader
 *
 * Minimal header for the stream screen.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const StreamHeader: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Alterum</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: '#000000',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
});
