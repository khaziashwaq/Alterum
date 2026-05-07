/**
 * Alterum — TagPill
 *
 * Compact pill-shaped tag display used in ThoughtCard and filters.
 */

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

interface TagPillProps {
  tag: string;
  onPress?: (tag: string) => void;
  active?: boolean;
}

export const TagPill: React.FC<TagPillProps> = React.memo(
  ({ tag, onPress, active = false }) => {
    const content = (
      <View style={[styles.pill, active && styles.pillActive]}>
        <Text style={[styles.text, active && styles.textActive]}>{tag}</Text>
      </View>
    );

    if (onPress) {
      return (
        <Pressable onPress={() => onPress(tag)}>{content}</Pressable>
      );
    }

    return content;
  }
);

const styles = StyleSheet.create({
  pill: {
    backgroundColor: '#2C2C2E',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pillActive: {
    backgroundColor: '#0A84FF',
  },
  text: {
    fontSize: 11,
    color: '#A1A1A6',
    fontWeight: '500',
  },
  textActive: {
    color: '#FFFFFF',
  },
});
