/**
 * Alterum — StreamScreen
 *
 * The primary UI surface. Renders thoughts in a reverse-chronological
 * feed using Shopify FlashList for 60fps scrolling performance.
 *
 * Design:
 *   - Chat-bubble aesthetic (thoughts as ephemeral captures)
 *   - Date separators for temporal anchoring
 *   - Pull-to-refresh (resets pagination)
 *   - Infinite scroll via onEndReached
 */

import React, { useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, RefreshControl } from 'react-native';
import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { useThoughts } from '../../hooks/useThoughts';
import { ThoughtCard } from './ThoughtCard';
import type { Thought } from '../../types';

// ─── Types ──────────────────────────────────────────────────────────────────

type StreamItem =
  | { type: 'thought'; data: Thought }
  | { type: 'date_separator'; date: string };

// ─── Component ──────────────────────────────────────────────────────────────

export const StreamScreen: React.FC = () => {
  const { thoughts, isLoading, loadMore, refresh, hasMore } = useThoughts();

  // Insert date separators between thoughts from different days
  const streamItems: StreamItem[] = useMemo(() => {
    const items: StreamItem[] = [];
    let lastDate = '';

    for (const thought of thoughts) {
      const date = formatDateHeader(thought.timestamp);
      if (date !== lastDate) {
        items.push({ type: 'date_separator', date });
        lastDate = date;
      }
      items.push({ type: 'thought', data: thought });
    }

    return items;
  }, [thoughts]);

  const renderItem = useCallback(({ item }: ListRenderItemInfo<StreamItem>) => {
    if (item.type === 'date_separator') {
      return <DateSeparator date={item.date} />;
    }
    return <ThoughtCard thought={item.data} />;
  }, []);

  const getItemType = useCallback((item: StreamItem) => item.type, []);

  const keyExtractor = useCallback((item: StreamItem, index: number) => {
    if (item.type === 'thought') return item.data.id;
    return `sep-${item.date}-${index}`;
  }, []);

  const handleEndReached = useCallback(() => {
    if (hasMore) loadMore();
  }, [hasMore, loadMore]);

  if (isLoading && thoughts.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyText}>Loading your thoughts...</Text>
      </View>
    );
  }

  if (!isLoading && thoughts.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>Your mind is clear</Text>
        <Text style={styles.emptyText}>
          Capture your first thought with the input below
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlashList
        data={streamItems}
        renderItem={renderItem}
        estimatedItemSize={88}
        keyExtractor={keyExtractor}
        getItemType={getItemType}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refresh}
            tintColor="#8E8E93"
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        inverted={false}
      />
    </View>
  );
};

// ─── Sub-components ─────────────────────────────────────────────────────────

const DateSeparator: React.FC<{ date: string }> = React.memo(({ date }) => (
  <View style={styles.separatorContainer}>
    <View style={styles.separatorLine} />
    <Text style={styles.separatorText}>{date}</Text>
    <View style={styles.separatorLine} />
  </View>
));

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatDateHeader(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) {
    return date.toLocaleDateString(undefined, { weekday: 'long' });
  }

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 100, // Space for QuickCapture input
  },
  emptyState: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
  },
  separatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  separatorLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#2C2C2E',
  },
  separatorText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#636366',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
