/**
 * Alterum — ThoughtCard
 *
 * Renders an individual thought in the stream.
 * Minimalist design: content + metadata in a card bubble.
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import type { Thought } from '../../types';

interface ThoughtCardProps {
  thought: Thought;
  onPress?: (thought: Thought) => void;
}

export const ThoughtCard: React.FC<ThoughtCardProps> = React.memo(
  ({ thought, onPress }) => {
    return (
      <Pressable
        style={({ pressed }) => [
          styles.card,
          pressed && styles.cardPressed,
        ]}
        onPress={() => onPress?.(thought)}
      >
        <Text style={styles.content}>{thought.content}</Text>

        <View style={styles.metaRow}>
          <Text style={styles.timestamp}>
            {formatTime(thought.timestamp)}
          </Text>

          {thought.context.location?.locality && (
            <Text style={styles.location}>
              {thought.context.location.locality}
            </Text>
          )}

          {thought.context.source.origin !== 'manual' && (
            <Text style={styles.source}>
              {formatSource(thought.context.source.origin)}
            </Text>
          )}
        </View>

        {thought.aiMetadata.tags.length > 0 && (
          <View style={styles.tagRow}>
            {thought.aiMetadata.tags.slice(0, 3).map((tag) => (
              <View key={tag} style={styles.tagPill}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
            {thought.aiMetadata.tags.length > 3 && (
              <Text style={styles.moreTag}>+{thought.aiMetadata.tags.length - 3}</Text>
            )}
          </View>
        )}
      </Pressable>
    );
  }
);

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatSource(origin: string): string {
  const labels: Record<string, string> = {
    action_button: '⚡ Action',
    siri: '🎙 Siri',
    widget: '📌 Widget',
    share_extension: '↗ Share',
  };
  return labels[origin] ?? origin;
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    padding: 14,
    marginVertical: 4,
  },
  cardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  content: {
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timestamp: {
    fontSize: 12,
    color: '#636366',
  },
  location: {
    fontSize: 12,
    color: '#636366',
  },
  source: {
    fontSize: 11,
    color: '#48484A',
    fontStyle: 'italic',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  tagPill: {
    backgroundColor: '#2C2C2E',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    fontSize: 11,
    color: '#A1A1A6',
    fontWeight: '500',
  },
  moreTag: {
    fontSize: 11,
    color: '#636366',
    alignSelf: 'center',
  },
});
