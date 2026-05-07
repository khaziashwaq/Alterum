/**
 * Alterum — VoiceCapture
 *
 * On-device speech-to-text capture using iOS Speech framework.
 * No audio ever leaves the device.
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCapture } from '../../hooks/useCapture';

interface VoiceCaptureProps {
  visible: boolean;
  onDismiss: () => void;
}

export const VoiceCapture: React.FC<VoiceCaptureProps> = ({
  visible,
  onDismiss,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const { captureThought, isCapturing } = useCapture();

  // Pulsing animation while recording
  useEffect(() => {
    if (isRecording) {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
      return () => animation.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isRecording, pulseAnim]);

  const handleRecordToggle = useCallback(async () => {
    if (isRecording) {
      // Stop recording — in production, this would finalize the speech recognition
      setIsRecording(false);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      if (transcript.trim()) {
        await captureThought(transcript.trim(), 'voice', 'manual');
        setTranscript('');
        onDismiss();
      }
    } else {
      // Start recording
      setIsRecording(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      // In production: start iOS Speech Recognition here
      // Speech recognition results would update `transcript` via callback
    }
  }, [isRecording, transcript, captureThought, onDismiss]);

  const handleCancel = useCallback(() => {
    setIsRecording(false);
    setTranscript('');
    onDismiss();
  }, [onDismiss]);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <Pressable style={styles.cancelButton} onPress={handleCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>

        <View style={styles.transcriptArea}>
          <Text style={styles.transcript}>
            {transcript || (isRecording ? 'Listening...' : 'Tap to speak')}
          </Text>
        </View>

        <Animated.View style={[styles.micWrapper, { transform: [{ scale: pulseAnim }] }]}>
          <Pressable
            style={[
              styles.micButton,
              isRecording && styles.micButtonActive,
            ]}
            onPress={handleRecordToggle}
            disabled={isCapturing}
          >
            <Ionicons
              name={isRecording ? 'stop' : 'mic'}
              size={32}
              color="#FFFFFF"
            />
          </Pressable>
        </Animated.View>

        <Text style={styles.hint}>
          {isRecording ? 'Tap to stop' : 'All processing happens on-device'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  cancelButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    padding: 12,
  },
  cancelText: {
    fontSize: 16,
    color: '#0A84FF',
  },
  transcriptArea: {
    minHeight: 100,
    justifyContent: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  transcript: {
    fontSize: 22,
    fontWeight: '300',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 32,
  },
  micWrapper: {
    marginBottom: 24,
  },
  micButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#0A84FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  micButtonActive: {
    backgroundColor: '#FF453A',
  },
  hint: {
    fontSize: 13,
    color: '#636366',
    textAlign: 'center',
  },
});
