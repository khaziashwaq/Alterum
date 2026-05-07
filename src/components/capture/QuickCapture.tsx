/**
 * Alterum — QuickCapture
 *
 * Ultra-fast thought capture input. Target: < 2s from intent to persist.
 * Sits at the bottom of the stream screen with keyboard avoidance.
 */

import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCapture } from '../../hooks/useCapture';

export const QuickCapture: React.FC = () => {
  const [text, setText] = useState('');
  const inputRef = useRef<TextInput>(null);
  const { captureThought, isCapturing } = useCapture();

  const handleSubmit = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed || isCapturing) return;

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await captureThought(trimmed, 'text', 'manual');
    setText('');
    inputRef.current?.blur();
  }, [text, isCapturing, captureThought]);

  const handleVoicePress = useCallback(() => {
    // Voice capture handled by VoiceCapture component (sheet)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
      style={styles.keyboardAvoid}
    >
      <View style={styles.container}>
        <View style={styles.inputRow}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Capture a thought..."
            placeholderTextColor="#636366"
            multiline
            maxLength={5000}
            returnKeyType="default"
            blurOnSubmit={false}
            editable={!isCapturing}
          />

          <View style={styles.actions}>
            <Pressable
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.iconButtonPressed,
              ]}
              onPress={handleVoicePress}
            >
              <Ionicons name="mic-outline" size={20} color="#8E8E93" />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.sendButton,
                pressed && styles.sendButtonPressed,
                (!text.trim() || isCapturing) && styles.sendButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!text.trim() || isCapturing}
            >
              <Ionicons
                name="arrow-up"
                size={18}
                color={text.trim() ? '#FFFFFF' : '#636366'}
              />
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardAvoid: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    backgroundColor: '#000000',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#2C2C2E',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 40,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    maxHeight: 120,
    lineHeight: 22,
    paddingTop: 0,
    paddingBottom: 0,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButtonPressed: {
    backgroundColor: '#2C2C2E',
  },
  sendButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#0A84FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonPressed: {
    opacity: 0.7,
  },
  sendButtonDisabled: {
    backgroundColor: '#2C2C2E',
  },
});
