/**
 * Alterum — TagService
 *
 * Local auto-tagging using on-device NLP.
 * No external APIs — all inference runs locally.
 *
 * Strategy:
 *   - Keyword extraction via simple heuristics (v1)
 *   - Placeholder for future Core ML integration (v2)
 */

import type { Thought } from '../types';
import type { ThoughtCollection } from '../database/schema';

/** Common stop words to exclude from tag candidates */
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'can', 'shall', 'to', 'of', 'in', 'for',
  'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through', 'during',
  'before', 'after', 'above', 'below', 'between', 'out', 'off', 'over',
  'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when',
  'where', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more',
  'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own',
  'same', 'so', 'than', 'too', 'very', 'just', 'because', 'but', 'and',
  'or', 'if', 'while', 'about', 'up', 'that', 'this', 'it', 'its', 'i',
  'me', 'my', 'we', 'our', 'you', 'your', 'he', 'him', 'his', 'she',
  'her', 'they', 'them', 'their', 'what', 'which', 'who', 'whom',
]);

export class TagService {
  private collection: ThoughtCollection;

  constructor(collection: ThoughtCollection) {
    this.collection = collection;
  }

  /**
   * Extracts tag candidates from thought content using keyword extraction.
   * Returns top N most relevant tags.
   */
  extractTags(content: string, maxTags: number = 5): string[] {
    const words = content
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w));

    // Count word frequency
    const freq = new Map<string, number>();
    for (const word of words) {
      freq.set(word, (freq.get(word) ?? 0) + 1);
    }

    // Sort by frequency, take top N
    return Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, maxTags)
      .map(([word]) => word);
  }

  /**
   * Auto-tags a thought and persists the result.
   * Called asynchronously after capture (non-blocking).
   */
  async autoTag(thoughtId: string): Promise<void> {
    const doc = await this.collection
      .findOne({ selector: { id: thoughtId } })
      .exec();

    if (!doc) return;

    const tags = this.extractTags(doc.content);
    if (tags.length === 0) return;

    const existingTags = doc.aiMetadata?.tags ?? [];
    const mergedTags = [...new Set([...existingTags, ...tags])];

    await doc.patch({
      aiMetadata: {
        ...doc.aiMetadata,
        tags: mergedTags,
      },
      updated_at: Date.now(),
    });
  }

  /**
   * Generates a brief summary of thought content.
   * V1: first sentence or first N characters.
   * V2: Core ML summarization (future).
   */
  generateSummary(content: string, maxLength: number = 100): string {
    // Extract first sentence
    const sentenceEnd = content.search(/[.!?]\s/);
    if (sentenceEnd > 0 && sentenceEnd <= maxLength) {
      return content.slice(0, sentenceEnd + 1);
    }

    // Truncate at word boundary
    if (content.length <= maxLength) return content;
    const truncated = content.slice(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');
    return (lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated) + '…';
  }
}
