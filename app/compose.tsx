import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCapture } from '../src/hooks/useCapture';
import { useDatabase } from '../src/database/provider';

const COLORS = ['#FFFFFF', '#FF453A', '#FF9F0A', '#30D158', '#0A84FF'];

type Alignment = 'left' | 'center' | 'right';

export default function Compose() {
  const router = useRouter();
  const { captureThought, isCapturing } = useCapture();
  const { isReady } = useDatabase();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  // Formatting state
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);
  const [strikethrough, setStrikethrough] = useState(false);
  const [activeColor, setActiveColor] = useState(COLORS[0]);
  const [alignment, setAlignment] = useState<Alignment>('left');

  // Undo/Redo stacks
  const [history, setHistory] = useState<string[]>(['']);
  const [historyIndex, setHistoryIndex] = useState(0);

  const bodyRef = useRef<TextInput>(null);

  const pushHistory = useCallback((text: string) => {
    setHistory((prev) => {
      const trimmed = prev.slice(0, historyIndex + 1);
      return [...trimmed, text];
    });
    setHistoryIndex((i) => i + 1);
  }, [historyIndex]);

  const handleBodyChange = (text: string) => {
    setBody(text);
    pushHistory(text);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setBody(history[newIndex]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setBody(history[newIndex]);
    }
  };

  const handleSave = async () => {
    if (isCapturing) return;
    const content = title ? `${title}\n\n${body}` : body;
    if (content.trim() && isReady) {
      await captureThought(content.trim(), 'text', 'manual');
    }
    router.back();
  };

  const todayDate = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <View style={styles.topBarLeft}>
            <Pressable onPress={handleUndo} hitSlop={8}>
              <Ionicons
                name="arrow-undo"
                size={22}
                color={historyIndex > 0 ? '#FFFFFF' : '#48484A'}
              />
            </Pressable>
            <Pressable onPress={handleRedo} hitSlop={8}>
              <Ionicons
                name="arrow-redo"
                size={22}
                color={historyIndex < history.length - 1 ? '#FFFFFF' : '#48484A'}
              />
            </Pressable>
          </View>

          <View style={styles.topBarCenter}>
            <Ionicons name="document-text-outline" size={18} color="#8E8E93" />
            <Text style={styles.dateText}>{todayDate}</Text>
          </View>

          <Pressable onPress={handleSave} style={styles.saveButton}>
            <Ionicons name="checkmark" size={22} color="#0A84FF" />
          </Pressable>
        </View>

        {/* Editor Area */}
        <ScrollView
          style={styles.editorScroll}
          contentContainerStyle={styles.editorContent}
          keyboardDismissMode="interactive"
        >
          <TextInput
            style={styles.titleInput}
            placeholder="Title"
            placeholderTextColor="#48484A"
            value={title}
            onChangeText={setTitle}
            multiline
            returnKeyType="next"
            blurOnSubmit
            onSubmitEditing={() => bodyRef.current?.focus()}
          />

          <TextInput
            ref={bodyRef}
            style={[
              styles.bodyInput,
              {
                fontWeight: bold ? '700' : '400',
                fontStyle: italic ? 'italic' : 'normal',
                textDecorationLine: underline && strikethrough
                  ? 'underline line-through'
                  : underline
                    ? 'underline'
                    : strikethrough
                      ? 'line-through'
                      : 'none',
                color: activeColor,
                textAlign: alignment,
              },
            ]}
            placeholder="Start writing..."
            placeholderTextColor="#48484A"
            value={body}
            onChangeText={handleBodyChange}
            multiline
            textAlignVertical="top"
          />
        </ScrollView>

        {/* Formatting Toolbar */}
        <View style={styles.toolbar}>
          {/* Color Palette */}
          <View style={styles.toolRow}>
            {COLORS.map((color) => (
              <Pressable
                key={color}
                onPress={() => setActiveColor(color)}
                style={[
                  styles.colorDot,
                  { backgroundColor: color },
                  activeColor === color && styles.colorDotActive,
                ]}
              />
            ))}

            <View style={styles.divider} />

            {/* Alignment */}
            <Pressable onPress={() => setAlignment('left')} hitSlop={4}>
              <Ionicons
                name="reorder-two-outline"
                size={20}
                color={alignment === 'left' ? '#0A84FF' : '#8E8E93'}
              />
            </Pressable>
            <Pressable onPress={() => setAlignment('center')} hitSlop={4}>
              <Ionicons
                name="menu-outline"
                size={20}
                color={alignment === 'center' ? '#0A84FF' : '#8E8E93'}
              />
            </Pressable>
            <Pressable onPress={() => setAlignment('right')} hitSlop={4}>
              <Ionicons
                name="reorder-three-outline"
                size={20}
                color={alignment === 'right' ? '#0A84FF' : '#8E8E93'}
              />
            </Pressable>
          </View>

          {/* Text Formatting */}
          <View style={styles.toolRow}>
            <Pressable
              onPress={() => setBold((v) => !v)}
              style={[styles.formatButton, bold && styles.formatButtonActive]}
            >
              <Text style={[styles.formatLabel, styles.boldLabel, bold && styles.formatLabelActive]}>
                B
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setItalic((v) => !v)}
              style={[styles.formatButton, italic && styles.formatButtonActive]}
            >
              <Text style={[styles.formatLabel, styles.italicLabel, italic && styles.formatLabelActive]}>
                I
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setUnderline((v) => !v)}
              style={[styles.formatButton, underline && styles.formatButtonActive]}
            >
              <Text style={[styles.formatLabel, styles.underlineLabel, underline && styles.formatLabelActive]}>
                U
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setStrikethrough((v) => !v)}
              style={[styles.formatButton, strikethrough && styles.formatButtonActive]}
            >
              <Text style={[styles.formatLabel, styles.strikeLabel, strikethrough && styles.formatLabelActive]}>
                S
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  flex: {
    flex: 1,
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
  topBarLeft: {
    flexDirection: 'row',
    gap: 16,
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
  saveButton: {
    padding: 4,
  },
  editorScroll: {
    flex: 1,
  },
  editorContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  titleInput: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
    lineHeight: 34,
  },
  bodyInput: {
    fontSize: 17,
    lineHeight: 26,
    color: '#FFFFFF',
    minHeight: 200,
  },
  toolbar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#2C2C2E',
    backgroundColor: '#1C1C1E',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
  },
  toolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorDotActive: {
    borderColor: '#0A84FF',
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: '#3A3A3C',
    marginHorizontal: 4,
  },
  formatButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2C2C2E',
  },
  formatButtonActive: {
    backgroundColor: '#0A84FF',
  },
  formatLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  formatLabelActive: {
    color: '#FFFFFF',
  },
  boldLabel: {
    fontWeight: '800',
  },
  italicLabel: {
    fontStyle: 'italic',
  },
  underlineLabel: {
    textDecorationLine: 'underline',
  },
  strikeLabel: {
    textDecorationLine: 'line-through',
  },
});
