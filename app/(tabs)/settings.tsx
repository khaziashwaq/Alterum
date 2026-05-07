/**
 * Alterum — Settings Tab
 *
 * Local-only settings: encryption status, data export, clear data.
 * No cloud/analytics toggles — privacy by design.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDatabase } from '../../src/database/provider';
import { NoteService } from '../../src/services/NoteService';

export default function SettingsTab() {
  const { db, isReady } = useDatabase();
  const [thoughtCount, setThoughtCount] = useState<number | null>(null);

  React.useEffect(() => {
    if (!db || !isReady) return;
    const service = new NoteService(db.thoughts);
    service.getCount().then(setThoughtCount);
  }, [db, isReady]);

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all thoughts from this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            if (!db) return;
            await db.thoughts.remove();
            setThoughtCount(0);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Settings</Text>

        {/* Status Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Database</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Status</Text>
            <Text style={styles.value}>
              {isReady ? '🟢 Encrypted & Ready' : '⏳ Initializing...'}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Thoughts</Text>
            <Text style={styles.value}>
              {thoughtCount !== null ? thoughtCount.toLocaleString() : '—'}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Encryption</Text>
            <Text style={styles.value}>SQLCipher AES-256</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Storage</Text>
            <Text style={styles.value}>Shared App Group</Text>
          </View>
        </View>

        {/* Privacy Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Analytics</Text>
            <Text style={styles.value}>None</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Network Calls</Text>
            <Text style={styles.value}>Zero</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Data Location</Text>
            <Text style={styles.value}>On-device only</Text>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>
          <Pressable
            style={({ pressed }) => [
              styles.dangerButton,
              pressed && styles.dangerButtonPressed,
            ]}
            onPress={handleClearData}
          >
            <Text style={styles.dangerButtonText}>Clear All Data</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          Alterum v1.0.0{'\n'}All data stays on your device.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scroll: {
    padding: 20,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 32,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2C2C2E',
  },
  label: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  value: {
    fontSize: 15,
    color: '#8E8E93',
  },
  dangerButton: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF453A',
  },
  dangerButtonPressed: {
    backgroundColor: '#2C2C2E',
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF453A',
  },
  footer: {
    fontSize: 12,
    color: '#48484A',
    textAlign: 'center',
    marginTop: 40,
    lineHeight: 18,
  },
});
