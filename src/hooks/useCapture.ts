/**
 * Alterum — useCapture hook
 *
 * Quick capture logic — handles creating thoughts from various sources.
 * Resolves location context on-device before persisting.
 */

import { useState, useCallback } from 'react';
import type { ThoughtType, SourceAppMetadata } from '../types';
import { NoteService } from '../services/NoteService';
import { useDatabase } from '../database/provider';
import { getCoarseLocation } from '../utils/location';

interface UseCaptureReturn {
  captureThought: (
    content: string,
    type: ThoughtType,
    source: SourceAppMetadata['origin']
  ) => Promise<void>;
  isCapturing: boolean;
  error: Error | null;
}

export function useCapture(): UseCaptureReturn {
  const { db, isReady } = useDatabase();
  const [isCapturing, setIsCapturing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const captureThought = useCallback(
    async (
      content: string,
      type: ThoughtType,
      source: SourceAppMetadata['origin']
    ) => {
      if (!db || !isReady) {
        setError(new Error('Database not ready'));
        return;
      }

      setIsCapturing(true);
      setError(null);

      try {
        const service = new NoteService(db.thoughts);

        // Don't block save on location — get it with a timeout
        let location = null;
        try {
          location = await Promise.race([
            getCoarseLocation(),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000)),
          ]);
        } catch {
          // location unavailable, proceed without it
        }

        await service.addThought(content, type, {
          source: { origin: source },
          location,
        });
      } catch (err) {
        const captureError =
          err instanceof Error ? err : new Error('Capture failed');
        setError(captureError);
        console.error('[Alterum Capture]', captureError.message);
      } finally {
        setIsCapturing(false);
      }
    },
    [db, isReady]
  );

  return { captureThought, isCapturing, error };
}
