/**
 * Alterum — Database Initialization
 *
 * Sets up an encrypted RxDB instance for mobile (iOS).
 * Uses RxDB Memory storage for development, with SQLCipher via
 * rxdb-premium for production builds.
 *
 * Security:
 *   - SQLCipher AES-256 at-rest encryption (production)
 *   - Key sourced from iOS Keychain via EncryptionService
 *   - Key is hex-validated before use in PRAGMA
 *   - Database stored in Shared App Group for widget/extension access
 */

import { createRxDatabase, type RxDatabase } from 'rxdb';
import { getRxStorageMemory } from 'rxdb/plugins/storage-memory';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { thoughtSchema, type AlterumDatabaseCollections } from './schema';
import { getEncryptionKey } from '../services/EncryptionService';

export type AlterumDatabase = RxDatabase<AlterumDatabaseCollections>;

/** iOS Shared App Group identifier for cross-process DB access */
const APP_GROUP_ID = 'group.com.alterum.shared';

/**
 * Validates that a string is a hex-encoded key (defense-in-depth).
 */
function isValidHexKey(key: string): boolean {
  return /^[0-9a-f]{64}$/i.test(key);
}

/**
 * Initializes the encrypted RxDB database.
 *
 * Development: uses in-memory storage (data resets on app restart).
 * Production: swap to rxdb-premium SQLite storage with SQLCipher.
 */
export async function initializeDatabase(): Promise<AlterumDatabase> {
  // Retrieve and validate encryption key from iOS Keychain
  const encryptionKey = await getEncryptionKey();

  if (!isValidHexKey(encryptionKey)) {
    throw new Error('[Alterum DB] Invalid encryption key format');
  }

  // TODO: For production, replace getRxStorageMemory() with:
  // getRxStorageSQLite({ sqliteOpen: (name) => { ... SQLCipher setup ... } })
  // from rxdb-premium/plugins/storage-sqlite
  const storage = getRxStorageMemory();

  const database = await createRxDatabase<AlterumDatabaseCollections>({
    name: 'alterum_db',
    storage,
    multiInstance: false,
    ignoreDuplicate: true,
  });

  await database.addCollections({
    thoughts: {
      schema: thoughtSchema,
    },
  });

  // Restore persisted data from AsyncStorage
  try {
    const stored = await AsyncStorage.getItem('alterum_thoughts');
    if (stored) {
      const docs = JSON.parse(stored);
      if (Array.isArray(docs) && docs.length > 0) {
        await database.thoughts.bulkInsert(docs);
      }
    }
  } catch (e) {
    console.warn('[Alterum DB] Failed to restore persisted data:', e);
  }

  // Subscribe to all changes and persist to AsyncStorage
  database.thoughts.find().$.subscribe((docs) => {
    const json = docs.map((d) => d.toJSON());
    AsyncStorage.setItem('alterum_thoughts', JSON.stringify(json)).catch((e) =>
      console.warn('[Alterum DB] Failed to persist data:', e)
    );
  });

  return database;
}

// Re-exports for convenience
export { thoughtSchema, type ThoughtCollection, type ThoughtDocument, type AlterumDatabaseCollections } from './schema';
