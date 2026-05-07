/**
 * Alterum — useThoughts hook
 *
 * Provides reactive access to the thought stream for components.
 * Wraps RxDB observable in a React-friendly state pattern.
 */

import { useState, useEffect, useCallback } from 'react';
import type { Thought, ThoughtFilter } from '../types';
import { NoteService } from '../services/NoteService';
import { useDatabase } from '../database/provider';

interface UseThoughtsReturn {
  thoughts: Thought[];
  isLoading: boolean;
  error: Error | null;
  loadMore: () => void;
  refresh: () => void;
  hasMore: boolean;
}

const PAGE_SIZE = 50;

export function useThoughts(filter?: ThoughtFilter): UseThoughtsReturn {
  const { db, isReady } = useDatabase();
  const [thoughts, setThoughts] = useState<Thought[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // Subscribe to reactive stream directly when DB is ready
  useEffect(() => {
    if (!db || !isReady) return;

    const service = new NoteService(db.thoughts);
    setIsLoading(true);

    const subscription = service
      .getStream(PAGE_SIZE + offset)
      .subscribe({
        next: (data) => {
          setThoughts(data);
          setHasMore(data.length >= PAGE_SIZE + offset);
          setIsLoading(false);
        },
        error: (err) => {
          setError(err);
          setIsLoading(false);
        },
      });

    return () => subscription.unsubscribe();
  }, [db, isReady, offset]);

  const loadMore = useCallback(() => {
    if (hasMore && !isLoading) {
      setOffset((prev) => prev + PAGE_SIZE);
    }
  }, [hasMore, isLoading]);

  const refresh = useCallback(() => {
    setOffset(0);
  }, []);

  return { thoughts, isLoading, error, loadMore, refresh, hasMore };
}
