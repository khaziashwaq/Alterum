import React from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useThoughts } from '../src/hooks/useThoughts';
import type { Thought } from '../src/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - 16 * 2 - CARD_GAP) / 2;

const captureOptions = [
  { id: 'type', icon: 'create-outline' as const, color: '#0A84FF', label: 'Type' },
  { id: 'sketch', icon: 'brush-outline' as const, color: '#FF9F0A', label: 'Sketch' },
  { id: 'photo', icon: 'camera-outline' as const, color: '#30D158', label: 'Photo' },
  { id: 'voice', icon: 'mic-outline' as const, color: '#BF5AF2', label: 'Voice' },
];

function ThoughtTypeIcon({ type }: { type: string }) {
  const config: Record<string, { icon: any; color: string }> = {
    text: { icon: 'create-outline', color: '#0A84FF' },
    image: { icon: 'camera-outline', color: '#30D158' },
    voice: { icon: 'mic-outline', color: '#BF5AF2' },
    link: { icon: 'brush-outline', color: '#FF9F0A' },
  };
  const { icon, color } = config[type] ?? config.text;
  return <Ionicons name={icon} size={14} color={color} />;
}

function NoteCard({ thought, onPress }: { thought: Thought; onPress: () => void }) {
  return (
    <Pressable style={styles.noteCard} onPress={onPress}>
      <View style={styles.noteHeader}>
        <ThoughtTypeIcon type={thought.type} />
        <Text style={styles.noteTime}>{formatTime(thought.timestamp)}</Text>
        {thought.context.location?.locality && (
          <Text style={styles.noteLocation}>{thought.context.location.locality}</Text>
        )}
      </View>
      <Text style={styles.noteContent} numberOfLines={4}>
        {thought.content}
      </Text>
      {thought.aiMetadata.tags.length > 0 && (
        <View style={styles.tagRow}>
          {thought.aiMetadata.tags.slice(0, 3).map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}

export default function Home() {
  const { thoughts, isLoading } = useThoughts();
  const router = useRouter();

  const handleCapture = (id: string) => {
    if (id === 'type') {
      router.push('/compose');
    }
  };

  const hasNotes = thoughts.length > 0;

  // Landing page — no notes yet
  if (!hasNotes && !isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.landing}>
          <View style={styles.landingHeader}>
            <Text style={styles.title}>Capture it,</Text>
            <Text style={styles.subtitle}>before it's gone.</Text>
          </View>

          <View style={styles.cardGrid}>
            {captureOptions.map((option) => (
              <Pressable
                key={option.id}
                style={({ pressed }) => [
                  styles.card,
                  { backgroundColor: option.color + '1A' },
                  pressed && styles.cardPressed,
                ]}
                onPress={() => handleCapture(option.id)}
              >
                <Ionicons name={option.icon} size={32} color={option.color} />
                <Text style={[styles.cardLabel, { color: option.color }]}>
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Feed view — has notes
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Tap here,</Text>
          <Text style={styles.subtitle}>Dump all your thoughts</Text>
        </View>
      </View>

      {/* Capture Options Row */}
      <View style={styles.captureRow}>
        {captureOptions.map((option) => (
          <Pressable
            key={option.id}
            style={({ pressed }) => [
              styles.captureButton,
              { backgroundColor: option.color + '1A' },
              pressed && styles.captureButtonPressed,
            ]}
            onPress={() => handleCapture(option.id)}
          >
            <Ionicons name={option.icon} size={22} color={option.color} />
            <Text style={[styles.captureLabel, { color: option.color }]}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Section Heading */}
      <Text style={styles.sectionTitle}>🧠 Dump</Text>

      {/* Notes Feed — 2 columns */}
      <FlatList
        data={thoughts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NoteCard thought={item} onPress={() => router.push(`/thought/${item.id}`)} />
        )}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 28,
    fontWeight: '300',
    color: '#8E8E93',
    letterSpacing: -0.5,
  },
  captureRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 20,
  },
  captureButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    gap: 4,
  },
  captureButtonPressed: {
    opacity: 0.6,
    transform: [{ scale: 0.95 }],
  },
  captureLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: CARD_GAP,
  },
  noteCard: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    padding: 14,
    width: CARD_WIDTH,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  noteTime: {
    fontSize: 12,
    color: '#636366',
  },
  noteLocation: {
    fontSize: 12,
    color: '#636366',
    marginLeft: 'auto',
  },
  noteContent: {
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
  },
  tagRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
  },
  tag: {
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    fontSize: 11,
    color: '#A1A1A6',
    fontWeight: '500',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: '#48484A',
  },
  landing: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  landingHeader: {
    alignSelf: 'flex-start',
    marginBottom: 40,
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    width: '100%',
  },
  card: {
    width: '46%',
    aspectRatio: 1.2,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  cardPressed: {
    opacity: 0.6,
    transform: [{ scale: 0.96 }],
  },
  cardLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
});

