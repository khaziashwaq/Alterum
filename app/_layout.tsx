/**
 * Alterum — Root Layout
 *
 * Wraps the entire app in DatabaseProvider and SafeAreaProvider.
 * Uses Expo Router's Stack for navigation management.
 */

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DatabaseProvider } from '../src/database/provider';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DatabaseProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="index" />
          <Stack.Screen
            name="compose"
            options={{ animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="thought/[id]"
            options={{ animation: 'slide_from_right' }}
          />
        </Stack>
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}
