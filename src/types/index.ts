/**
 * Alterum — TypeScript type definitions
 * All types are local-only. No external service references.
 */

/** Enum of thought capture types */
export type ThoughtType = 'text' | 'voice' | 'image' | 'link';

export interface AiMetadata {
  /** On-device auto-generated tags */
  tags: string[];
  /** On-device generated summary (null until processed) */
  summary: string | null;
}

export interface ThoughtContext {
  /** Source/origin of the capture */
  source: SourceAppMetadata;
  /** Coarse location at time of capture */
  location: LocationContext | null;
}

export interface Thought {
  id: string;
  content: string;
  timestamp: number; // Unix ms
  type: ThoughtType;
  context: ThoughtContext;
  aiMetadata: AiMetadata;
  created_at: number;
  updated_at: number;
  is_deleted: boolean; // Soft-delete for CRDT sync
}

export interface SourceAppMetadata {
  /** Origin of the thought capture */
  origin: 'manual' | 'action_button' | 'siri' | 'widget' | 'share_extension';
  /** Device context at time of capture */
  device_state?: 'locked' | 'unlocked' | 'background';
}

export interface LocationContext {
  /** Coarse location only — no precise GPS stored */
  locality: string | null; // e.g., "Brooklyn"
  region: string | null;   // e.g., "New York"
  /** Semantic label derived on-device */
  semantic_label?: string; // e.g., "Home", "Office", "Transit"
}

export interface ThoughtFilter {
  tags?: string[];
  dateRange?: { start: number; end: number };
  source?: SourceAppMetadata['origin'];
  searchQuery?: string;
}

export interface DatabaseConfig {
  name: string;
  encryptionKey: string;
  multiInstance: boolean;
}
