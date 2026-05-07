/**
 * Alterum — NoteService
 *
 * Handles all CRUD operations for Thought documents.
 * All operations are local-only — no network calls.
 *
 * Design:
 *   - Returns RxDB observables for reactive UI binding
 *   - Uses soft-delete for CRDT-compatible sync
 *   - Generates UUIDs locally (no server round-trip)
 *   - Timestamps are device-local (NTP-free)
 */

import * as Crypto from 'expo-crypto';
import type { MangoQuery } from 'rxdb';
import type { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import type { Thought, ThoughtType, ThoughtContext, ThoughtFilter } from '../types';
import type { ThoughtCollection, ThoughtDocument } from '../database/schema';

export class NoteService {
  private collection: ThoughtCollection;

  constructor(collection: ThoughtCollection) {
    this.collection = collection;
  }

  // ─── CREATE ─────────────────────────────────────────────────────────────────

  /**
   * Captures a new thought. Designed for < 2s latency from intent to persist.
   */
  async addThought(
    content: string,
    type: ThoughtType,
    context: ThoughtContext,
  ): Promise<ThoughtDocument> {
    const now = Date.now();

    const thought: Thought = {
      id: Crypto.randomUUID(),
      content,
      timestamp: now,
      type,
      context,
      aiMetadata: { tags: [], summary: null },
      created_at: now,
      updated_at: now,
      is_deleted: false,
    };

    return this.collection.insert(thought);
  }

  // ─── READ ───────────────────────────────────────────────────────────────────

  /**
   * Returns a reactive observable of thoughts in reverse-chronological order.
   * Used by the StreamScreen / FlashList for real-time UI updates.
   */
  getStream(limit: number = 50, offset: number = 0): Observable<Thought[]> {
    return this.collection
      .find({
        selector: {
          is_deleted: false,
        },
        sort: [{ timestamp: 'desc' }],
        skip: offset,
        limit,
      })
      .$.pipe(map((docs) => docs.map((doc) => doc.toJSON())));
  }

  /**
   * Fetches a single thought by ID (non-reactive).
   */
  async getThoughtById(id: string): Promise<Thought | null> {
    const doc = await this.collection.findOne({ selector: { id } }).exec();
    return doc ? doc.toJSON() : null;
  }

  /**
   * Queries thoughts by filter criteria.
   */
  async queryThoughts(filter: ThoughtFilter): Promise<Thought[]> {
    const selector: MangoQuery<Thought>['selector'] = {
      is_deleted: false,
    };

    if (filter.tags && filter.tags.length > 0) {
      selector['aiMetadata.tags'] = { $elemMatch: { $in: filter.tags } };
    }

    if (filter.dateRange) {
      selector.timestamp = {
        $gte: filter.dateRange.start,
        $lte: filter.dateRange.end,
      };
    }

    if (filter.source) {
      selector['context.source.origin'] = filter.source;
    }

    const query: MangoQuery<Thought> = {
      selector,
      sort: [{ timestamp: 'desc' }],
    };

    // Content search uses RxDB's built-in regex (local, no external search API)
    if (filter.searchQuery) {
      selector.content = {
        $regex: new RegExp(escapeRegex(filter.searchQuery), 'i'),
      };
    }

    const docs = await this.collection.find(query).exec();
    return docs.map((doc) => doc.toJSON());
  }

  // ─── UPDATE ─────────────────────────────────────────────────────────────────

  /**
   * Updates thought content. Bumps updated_at for CRDT resolution.
   */
  async updateThought(
    id: string,
    updates: Partial<Pick<Thought, 'content' | 'aiMetadata' | 'context'>>
  ): Promise<ThoughtDocument | null> {
    const doc = await this.collection.findOne({ selector: { id } }).exec();
    if (!doc) return null;

    return doc.patch({
      ...updates,
      updated_at: Date.now(),
    });
  }

  /**
   * Appends tags without overwriting existing ones.
   */
  async addTags(id: string, newTags: string[]): Promise<ThoughtDocument | null> {
    const doc = await this.collection.findOne({ selector: { id } }).exec();
    if (!doc) return null;

    const existingTags = doc.aiMetadata?.tags ?? [];
    const mergedTags = [...new Set([...existingTags, ...newTags])];

    return doc.patch({
      aiMetadata: { ...doc.aiMetadata, tags: mergedTags },
      updated_at: Date.now(),
    });
  }

  // ─── DELETE ─────────────────────────────────────────────────────────────────

  /**
   * Soft-deletes a thought (marks as deleted for sync tombstone propagation).
   */
  async deleteThought(id: string): Promise<boolean> {
    const doc = await this.collection.findOne({ selector: { id } }).exec();
    if (!doc) return false;

    await doc.patch({
      is_deleted: true,
      updated_at: Date.now(),
    });

    return true;
  }

  /**
   * Permanently removes a thought. Use only for local data cleanup.
   * Not called during normal operation — only from Settings > Clear Data.
   */
  async hardDelete(id: string): Promise<boolean> {
    const doc = await this.collection.findOne({ selector: { id } }).exec();
    if (!doc) return false;

    await doc.remove();
    return true;
  }

  // ─── UTILITIES ──────────────────────────────────────────────────────────────

  /**
   * Returns total count of active (non-deleted) thoughts.
   */
  async getCount(): Promise<number> {
    const docs = await this.collection
      .find({ selector: { is_deleted: false } })
      .exec();
    return docs.length;
  }

  /**
   * Returns all unique tags across all thoughts (for autocomplete/filter UI).
   */
  async getAllTags(): Promise<string[]> {
    const docs = await this.collection
      .find({ selector: { is_deleted: false } })
      .exec();

    const tagSet = new Set<string>();
    for (const doc of docs) {
      for (const tag of doc.aiMetadata.tags) {
        tagSet.add(tag);
      }
    }

    return Array.from(tagSet).sort();
  }
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
