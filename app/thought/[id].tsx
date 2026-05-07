import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDatabase } from '../../src/database/provider';
import { NoteService } from '../../src/services/NoteService';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import type { Thought } from '../../src/types';

type CanvasMode = 'view' | 'edit' | 'sketch' | 'photo' | 'voice';

const canvasActions = [
  { id: 'edit' as const, icon: 'create-outline' as const, color: '#0A84FF', label: 'Edit' },
  { id: 'sketch' as const, icon: 'brush-outline' as const, color: '#FF9F0A', label: 'Sketch' },
  { id: 'photo' as const, icon: 'camera-outline' as const, color: '#30D158', label: 'Photo' },
  { id: 'voice' as const, icon: 'mic-outline' as const, color: '#BF5AF2', label: 'Voice' },
];

export default function ThoughtCanvas() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { db, isReady } = useDatabase();
  const [thought, setThought] = useState<Thought | null>(null);
  const [mode, setMode] = useState<CanvasMode>('view');

  // Edit state
  const [editText, setEditText] = useState('');
  const editRef = useRef<TextInput>(null);

  // Media attachments on canvas
  const [images, setImages] = useState<string[]>([]);
  const [recordings, setRecordings] = useState<{ uri: string; duration: number }[]>([]);

  // Voice recording state
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sketch state
  const [sketchPaths, setSketchPaths] = useState<{ x: number; y: number }[][]>([]);
  const [currentPath, setCurrentPath] = useState<{ x: number; y: number }[]>([]);

  useEffect(() => {
    if (!db || !isReady || !id) return;
    const service = new NoteService(db.thoughts);
    service.getThoughtById(id).then((t) => {
      if (t) {
        setThought(t);
        setEditText(t.content);
      }
    });
  }, [db, isReady, id]);

  const handleSaveEdit = async () => {
    if (!db || !thought) return;
    const service = new NoteService(db.thoughts);
    await service.updateThought(thought.id, { content: editText });
    setThought({ ...thought, content: editText });
    setMode('view');
  };

  const handleAction = (actionId: string) => {
    switch (actionId) {
      case 'edit':
        setMode('edit');
        setTimeout(() => editRef.current?.focus(), 100);
        break;
      case 'sketch':
        setMode('sketch');
        break;
      case 'photo':
        pickImage();
        break;
      case 'voice':
        if (isRecording) {
          stopRecording();
        } else {
          startRecording();
        }
        break;
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImages((prev) => [...prev, result.assets[0].uri]);
      setMode('view');
    }
  };

  const startRecording = async () => {
    try {
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) {
        Alert.alert('Permission needed', 'Microphone access is required to record voice.');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(rec);
      setIsRecording(true);
      setMode('voice');
      setRecordingDuration(0);

      timerRef.current = setInterval(() => {
        setRecordingDuration((d) => d + 1);
      }, 1000);
    } catch (err) {
      console.error('[Voice] Failed to start recording', err);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setIsRecording(false);
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    const duration = recordingDuration;

    if (uri) {
      setRecordings((prev) => [...prev, { uri, duration }]);
    }

    setRecording(null);
    setRecordingDuration(0);
    setMode('view');

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
    });
  };

  const playRecording = async (uri: string) => {
    const { sound } = await Audio.Sound.createAsync({ uri });
    await sound.playAsync();
  };

  if (!thought) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const date = new Date(thought.timestamp).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const parts = thought.content.split('\n\n');
  const title = parts.length > 1 ? parts[0] : null;
  const body = parts.length > 1 ? parts.slice(1).join('\n\n') : thought.content;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
        </Pressable>

        <View style={styles.topBarCenter}>
          <Ionicons name="document-text-outline" size={16} color="#8E8E93" />
          <Text style={styles.dateText}>{date}</Text>
        </View>

        {mode === 'edit' ? (
          <Pressable onPress={handleSaveEdit} hitSlop={8}>
            <Ionicons name="checkmark" size={24} color="#0A84FF" />
          </Pressable>
        ) : (
          <Pressable hitSlop={8}>
            <Ionicons name="ellipsis-horizontal" size={22} color="#FFFFFF" />
          </Pressable>
        )}
      </View>

      {/* Canvas */}
      {mode === 'edit' ? (
        <ScrollView style={styles.canvas} contentContainerStyle={styles.canvasContent}>
          <TextInput
            ref={editRef}
            style={styles.editInput}
            value={editText}
            onChangeText={setEditText}
            multiline
            autoFocus
            textAlignVertical="top"
            placeholderTextColor="#48484A"
            placeholder="Start typing..."
          />
        </ScrollView>
      ) : mode === 'sketch' ? (
        <View
          style={styles.sketchCanvas}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          onResponderStart={(e) => {
            const { locationX, locationY } = e.nativeEvent;
            setCurrentPath([{ x: locationX, y: locationY }]);
          }}
          onResponderMove={(e) => {
            const { locationX, locationY } = e.nativeEvent;
            setCurrentPath((prev) => [...prev, { x: locationX, y: locationY }]);
          }}
          onResponderRelease={() => {
            if (currentPath.length > 0) {
              setSketchPaths((prev) => [...prev, currentPath]);
              setCurrentPath([]);
            }
          }}
        >
          {/* Render sketch paths as dots/lines */}
          {[...sketchPaths, currentPath].map((path, pathIdx) =>
            path.map((point, pointIdx) => (
              <View
                key={`${pathIdx}-${pointIdx}`}
                style={[
                  styles.sketchDot,
                  { left: point.x - 3, top: point.y - 3 },
                ]}
              />
            ))
          )}
          <Pressable
            style={styles.sketchDone}
            onPress={() => setMode('view')}
          >
            <Text style={styles.sketchDoneText}>Done</Text>
          </Pressable>
        </View>
      ) : mode === 'voice' ? (
        <View style={styles.voiceCanvas}>
          <View style={styles.voiceIndicator}>
            <Ionicons name="mic" size={48} color="#BF5AF2" />
            <Text style={styles.voiceTimer}>
              {Math.floor(recordingDuration / 60)}:{(recordingDuration % 60).toString().padStart(2, '0')}
            </Text>
            <Text style={styles.voiceHint}>Recording...</Text>
          </View>
          <Pressable style={styles.stopButton} onPress={stopRecording}>
            <Ionicons name="stop-circle" size={56} color="#FF453A" />
          </Pressable>
        </View>
      ) : (
        <ScrollView
          style={styles.canvas}
          contentContainerStyle={styles.canvasContent}
          showsVerticalScrollIndicator={false}
        >
          {title && <Text style={styles.title}>{title}</Text>}
          <Text style={styles.body}>{body}</Text>

          {/* Attached Images */}
          {images.length > 0 && (
            <View style={styles.mediaSection}>
              {images.map((uri, idx) => (
                <Image key={idx} source={{ uri }} style={styles.attachedImage} />
              ))}
            </View>
          )}

          {/* Attached Recordings */}
          {recordings.length > 0 && (
            <View style={styles.mediaSection}>
              {recordings.map((rec, idx) => (
                <Pressable
                  key={idx}
                  style={styles.recordingCard}
                  onPress={() => playRecording(rec.uri)}
                >
                  <Ionicons name="play-circle" size={28} color="#BF5AF2" />
                  <Text style={styles.recordingText}>
                    Voice note · {Math.floor(rec.duration / 60)}:{(rec.duration % 60).toString().padStart(2, '0')}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* Sketch preview */}
          {sketchPaths.length > 0 && (
            <View style={styles.sketchPreview}>
              {sketchPaths.map((path, pathIdx) =>
                path.map((point, pointIdx) => (
                  <View
                    key={`p-${pathIdx}-${pointIdx}`}
                    style={[
                      styles.sketchDotSmall,
                      { left: point.x * 0.5, top: point.y * 0.5 },
                    ]}
                  />
                ))
              )}
            </View>
          )}

          {thought.aiMetadata.tags.length > 0 && (
            <View style={styles.tagRow}>
              {thought.aiMetadata.tags.map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {/* Floating Action Cards — hidden during voice recording */}
      {mode !== 'voice' && mode !== 'sketch' && (
        <View style={styles.floatingActions}>
          {canvasActions.map((action) => (
            <Pressable
              key={action.id}
              style={({ pressed }) => [
                styles.actionCard,
                { backgroundColor: action.color + '1A' },
                mode === action.id && styles.actionCardActive,
                pressed && styles.actionCardPressed,
              ]}
              onPress={() => handleAction(action.id)}
            >
              <Ionicons name={action.icon} size={22} color={action.color} />
              <Text style={[styles.actionLabel, { color: action.color }]}>
                {action.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#8E8E93',
    fontSize: 16,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2C2C2E',
  },
  topBarCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  canvas: {
    flex: 1,
  },
  canvasContent: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 120,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
    lineHeight: 34,
  },
  body: {
    fontSize: 17,
    lineHeight: 28,
    color: '#E5E5EA',
  },
  editInput: {
    fontSize: 17,
    lineHeight: 28,
    color: '#FFFFFF',
    minHeight: 300,
  },
  // Sketch
  sketchCanvas: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    position: 'relative',
  },
  sketchDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF9F0A',
  },
  sketchDone: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    backgroundColor: '#FF9F0A',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  sketchDoneText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
  sketchPreview: {
    height: 150,
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    marginTop: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  sketchDotSmall: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#FF9F0A',
  },
  // Voice
  voiceCanvas: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
  },
  voiceIndicator: {
    alignItems: 'center',
    gap: 12,
  },
  voiceTimer: {
    fontSize: 48,
    fontWeight: '200',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  voiceHint: {
    fontSize: 15,
    color: '#8E8E93',
  },
  stopButton: {
    padding: 8,
  },
  // Media
  mediaSection: {
    marginTop: 20,
    gap: 12,
  },
  attachedImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: '#1C1C1E',
  },
  recordingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#1C1C1E',
    padding: 14,
    borderRadius: 12,
  },
  recordingText: {
    color: '#E5E5EA',
    fontSize: 14,
    fontWeight: '500',
  },
  // Tags
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 24,
  },
  tag: {
    backgroundColor: '#1C1C1E',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tagText: {
    fontSize: 12,
    color: '#A1A1A6',
    fontWeight: '500',
  },
  // Floating actions
  floatingActions: {
    position: 'absolute',
    bottom: 40,
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 10,
  },
  actionCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    gap: 4,
  },
  actionCardActive: {
    borderWidth: 1.5,
    borderColor: '#FFFFFF33',
  },
  actionCardPressed: {
    opacity: 0.6,
    transform: [{ scale: 0.95 }],
  },
  actionLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
});
