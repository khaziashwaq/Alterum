/**
 * Alterum — SyncService
 *
 * iCloud/CloudKit E2EE sync using RxDB replication protocol.
 * All data is encrypted before leaving the device.
 *
 * Architecture:
 *   - CRDT-based conflict resolution (last-write-wins on updated_at)
 *   - Encryption keys stay in device Keychain (never uploaded)
 *   - Uses CloudKit private database (user-scoped, Apple-managed)
 *   - This module defines the replication interface; actual CloudKit
 *     calls are routed through ios/NativeModules/CloudKitSync/
 *
 * NOTE: This is the TypeScript interface layer. The native Swift module
 * handles actual CloudKit API calls via JSI TurboModule bridge.
 */

import type { Observable } from 'rxjs';
import { Subject, BehaviorSubject } from 'rxjs';
import type { RxDatabase } from 'rxdb';
import type { AlterumDatabaseCollections } from '../database/schema';
import type { Thought } from '../types';

export type SyncStatus = 'idle' | 'syncing' | 'error' | 'disabled';

interface SyncCheckpoint {
  /** Last synced updated_at timestamp */
  lastPulledAt: number;
  /** Last pushed updated_at timestamp */
  lastPushedAt: number;
}

export class SyncService {
  private db: RxDatabase<AlterumDatabaseCollections>;
  private statusSubject = new BehaviorSubject<SyncStatus>('idle');
  private errorSubject = new Subject<Error>();
  private checkpoint: SyncCheckpoint = { lastPulledAt: 0, lastPushedAt: 0 };

  constructor(db: RxDatabase<AlterumDatabaseCollections>) {
    this.db = db;
  }

  /** Observable of current sync status */
  get status$(): Observable<SyncStatus> {
    return this.statusSubject.asObservable();
  }

  /** Observable of sync errors */
  get errors$(): Observable<Error> {
    return this.errorSubject.asObservable();
  }

  /** Current sync status */
  get currentStatus(): SyncStatus {
    return this.statusSubject.getValue();
  }

  /**
   * Starts the sync loop. Pulls remote changes, pushes local changes.
   * All data is E2EE before transmission via native CloudKit module.
   */
  async startSync(): Promise<void> {
    this.statusSubject.next('syncing');

    try {
      await this.pushChanges();
      await this.pullChanges();
      this.statusSubject.next('idle');
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Sync failed');
      this.errorSubject.next(error);
      this.statusSubject.next('error');
    }
  }

  /**
   * Push local changes to CloudKit (encrypted).
   * Finds all documents with updated_at > lastPushedAt.
   */
  private async pushChanges(): Promise<void> {
    const docs = await this.db.thoughts
      .find({
        selector: {
          updated_at: { $gt: this.checkpoint.lastPushedAt },
        },
        sort: [{ updated_at: 'asc' }],
      })
      .exec();

    if (docs.length === 0) return;

    // In production: serialize → encrypt → send via native CloudKit module
    // const encrypted = await encryptBatch(docs.map(d => d.toJSON()));
    // await NativeModules.CloudKitSync.pushRecords(encrypted);

    // Update checkpoint
    const lastDoc = docs[docs.length - 1];
    this.checkpoint.lastPushedAt = lastDoc.updated_at;
  }

  /**
   * Pull remote changes from CloudKit (decrypt on-device).
   * Applies CRDT merge (last-write-wins on updated_at).
   */
  private async pullChanges(): Promise<void> {
    // In production:
    // const encrypted = await NativeModules.CloudKitSync.pullRecords(this.checkpoint.lastPulledAt);
    // const decrypted: Thought[] = await decryptBatch(encrypted);
    // await this.mergeRemoteChanges(decrypted);

    // Placeholder — native module integration point
  }

  /**
   * Merges remote changes using last-write-wins strategy.
   */
  private async mergeRemoteChanges(remoteThoughts: Thought[]): Promise<void> {
    for (const remote of remoteThoughts) {
      const local = await this.db.thoughts
        .findOne({ selector: { id: remote.id } })
        .exec();

      if (!local) {
        // New remote document — insert
        await this.db.thoughts.insert(remote);
      } else if (remote.updated_at > local.updated_at) {
        // Remote is newer — update local
        await local.patch({
          ...remote,
          id: local.id, // Preserve primary key
        });
      }
      // else: local is newer or same — skip (local wins)
    }

    // Update checkpoint
    if (remoteThoughts.length > 0) {
      const maxUpdatedAt = Math.max(...remoteThoughts.map((t) => t.updated_at));
      this.checkpoint.lastPulledAt = maxUpdatedAt;
    }
  }

  /** Stops sync and resets state */
  stop(): void {
    this.statusSubject.next('disabled');
  }

  /** Destroys the service and completes observables */
  destroy(): void {
    this.statusSubject.complete();
    this.errorSubject.complete();
  }
}
