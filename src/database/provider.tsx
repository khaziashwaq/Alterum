/**
 * Alterum — DatabaseProvider
 *
 * Initializes an encrypted RxDB instance via initializeDatabase()
 * and provides it to the React tree via Context.
 *
 * Security:
 *   - Encryption key derived from device Keychain (never hardcoded)
 *   - SQLCipher provides AES-256 at-rest encryption
 *   - Database is single-instance (no multi-tab concerns on iOS)
 */

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { RxDatabase } from 'rxdb';
import type { AlterumDatabaseCollections } from './schema';
import { initializeDatabase } from './index';

// ─── Types ──────────────────────────────────────────────────────────────────

type AlterumDatabase = RxDatabase<AlterumDatabaseCollections>;

interface DatabaseContextValue {
  db: AlterumDatabase | null;
  isReady: boolean;
  error: Error | null;
}

// ─── Context ────────────────────────────────────────────────────────────────

const DatabaseContext = createContext<DatabaseContextValue>({
  db: null,
  isReady: false,
  error: null,
});

// ─── Provider ───────────────────────────────────────────────────────────────

interface DatabaseProviderProps {
  children: React.ReactNode;
}

export const DatabaseProvider: React.FC<DatabaseProviderProps> = ({ children }) => {
  const [db, setDb] = useState<AlterumDatabase | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const initRef = useRef(false);

  const init = useCallback(async () => {
    // Prevent double initialization in StrictMode
    if (initRef.current) return;
    initRef.current = true;

    try {
      const database = await initializeDatabase();
      setDb(database);
      setIsReady(true);
    } catch (err) {
      const initError = err instanceof Error ? err : new Error('Database initialization failed');
      setError(initError);
      console.error('[Alterum DB] Init failed:', initError.message);
    }
  }, []);

  useEffect(() => {
    init();

    return () => {
      if (db) {
        db.close();
      }
    };
  }, [init]);

  return (
    <DatabaseContext.Provider value={{ db, isReady, error }}>
      {children}
    </DatabaseContext.Provider>
  );
};

// ─── Hook ───────────────────────────────────────────────────────────────────

export function useDatabase(): DatabaseContextValue {
  const context = useContext(DatabaseContext);
  if (context === undefined) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
}
