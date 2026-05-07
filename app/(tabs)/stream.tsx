/**
 * Alterum — Stream Tab
 *
 * Main chronological stream + QuickCapture input.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StreamScreen } from '../../src/components/stream/StreamScreen';
import { StreamHeader } from '../../src/components/stream/StreamHeader';
import { QuickCapture } from '../../src/components/capture/QuickCapture';

export default function StreamTab() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StreamHeader />
      <View style={styles.content}>
        <StreamScreen />
        <QuickCapture />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  content: {
    flex: 1,
  },
});
