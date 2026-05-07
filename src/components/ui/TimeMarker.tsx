/**
 * Alterum — TimeMarker
 *
 * Date separator rendered between thoughts from different days in the stream.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface TimeMarkerProps {
  date: string;
}

export const TimeMarker: React.FC<TimeMarkerProps> = React.memo(({ date }) => (
  <View style={styles.container}>
    <View style={styles.line} />
    <Text style={styles.text}>{date}</Text>
    <View style={styles.line} />
  </View>
));

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#2C2C2E',
  },
  text: {
    fontSize: 12,
    fontWeight: '500',
    color: '#636366',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
