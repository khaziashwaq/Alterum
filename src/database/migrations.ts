/**
 * Alterum — Database Migrations
 *
 * RxDB schema version migrations.
 * Each migration function transforms documents from version N to N+1.
 *
 * Current schema version: 0 (initial release)
 * Future migrations will be added here as the schema evolves.
 */

import type { RxCollection } from 'rxdb';

/**
 * Migration strategies for each schema version increment.
 * Key = target version number.
 */
export const thoughtMigrations: Record<number, (doc: any) => any> = {
  // Example for future version 1:
  // 1: (oldDoc) => {
  //   return {
  //     ...oldDoc,
  //     newField: 'defaultValue',
  //   };
  // },
};

/**
 * Returns the migration strategies for use in collection creation.
 */
export function getMigrationStrategies(): Record<number, (doc: any) => any> {
  return thoughtMigrations;
}
