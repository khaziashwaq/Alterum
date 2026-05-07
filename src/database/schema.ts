/**
 * Alterum — RxDB Schema Definition for "Thought"
 *
 * Uses RxDB's JSON Schema format with SQLite (JSI) storage adapter.
 * Schema is designed for:
 *   - Offline-first operation
 *   - CRDT-friendly soft deletes
 *   - Efficient chronological querying (indexed on timestamp)
 *   - Conflict resolution via updated_at
 */

import type { RxJsonSchema, RxCollection, RxDocument } from 'rxdb';
import type { Thought } from '../types';

export const THOUGHT_SCHEMA_VERSION = 0;

export const thoughtSchema: RxJsonSchema<Thought> = {
  version: THOUGHT_SCHEMA_VERSION,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id: {
      type: 'string',
      maxLength: 36, // UUIDv4
    },
    content: {
      type: 'string',
      maxLength: 10000,
    },
    timestamp: {
      type: 'number',
      minimum: 0,
      multipleOf: 1,
      description: 'Unix timestamp in milliseconds when thought was captured',
    },
    type: {
      type: 'string',
      maxLength: 10,
      enum: ['text', 'voice', 'image', 'link'],
      description: 'Type of thought capture',
    },
    context: {
      type: 'object',
      properties: {
        source: {
          type: 'object',
          properties: {
            origin: {
              type: 'string',
              enum: ['manual', 'action_button', 'siri', 'widget', 'share_extension'],
            },
            device_state: {
              type: 'string',
              enum: ['locked', 'unlocked', 'background'],
            },
          },
          required: ['origin'],
        },
        location: {
          type: ['object', 'null'],
          properties: {
            locality: {
              type: ['string', 'null'],
            },
            region: {
              type: ['string', 'null'],
            },
            semantic_label: {
              type: 'string',
            },
          },
        },
      },
      required: ['source'],
    },
    aiMetadata: {
      type: 'object',
      properties: {
        tags: {
          type: 'array',
          items: { type: 'string' },
          default: [],
        },
        summary: {
          type: ['string', 'null'],
        },
      },
      required: ['tags'],
    },
    created_at: {
      type: 'number',
      minimum: 0,
      multipleOf: 1,
    },
    updated_at: {
      type: 'number',
      minimum: 0,
      multipleOf: 1,
      description: 'Used for CRDT last-write-wins conflict resolution',
    },
    is_deleted: {
      type: 'boolean',
      default: false,
      description: 'Soft delete flag for replication tombstones',
    },
  },
  required: ['id', 'content', 'timestamp', 'type', 'context', 'aiMetadata', 'created_at', 'updated_at', 'is_deleted'],
  indexes: [
    'timestamp',          // Primary query: chronological stream
    'updated_at',         // Sync: pull changes since last checkpoint
    ['is_deleted', 'timestamp'], // Compound: active thoughts in order
    'type',               // Filter by thought type
  ],
};

// ─── Collection Types ───────────────────────────────────────────────────────

export type ThoughtDocument = RxDocument<Thought>;
export type ThoughtCollection = RxCollection<Thought>;

export interface AlterumDatabaseCollections {
  thoughts: ThoughtCollection;
}

export interface AlterumDatabaseCollections {
  thoughts: ThoughtCollection;
}
