/**
 * Alterum — Constants
 *
 * App-wide configuration values. All local — no remote config.
 */

/** iOS Shared App Group for cross-process DB/widget access */
export const APP_GROUP_ID = 'group.com.alterum.shared';

/** Bundle identifier */
export const BUNDLE_ID = 'com.alterum.app';

/** Database name */
export const DB_NAME = 'alterum_db';

/** Pagination */
export const PAGE_SIZE = 50;

/** Max content length for a single thought */
export const MAX_THOUGHT_LENGTH = 5000;

/** Max tags per thought */
export const MAX_TAGS_PER_THOUGHT = 10;

/** Encryption key storage alias */
export const ENCRYPTION_KEY_ALIAS = 'alterum.db.encryption.key';

/** Colors — Dark theme (matches iOS system dark) */
export const Colors = {
  background: '#000000',
  surface: '#1C1C1E',
  surfaceElevated: '#2C2C2E',
  text: '#FFFFFF',
  textSecondary: '#8E8E93',
  textTertiary: '#636366',
  textQuaternary: '#48484A',
  accent: '#0A84FF',
  destructive: '#FF453A',
  success: '#30D158',
  border: '#2C2C2E',
} as const;

/** Typography scales */
export const Typography = {
  largeTitle: { fontSize: 34, fontWeight: '700' as const, lineHeight: 41 },
  title: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
  body: { fontSize: 16, lineHeight: 22 },
  caption: { fontSize: 12, lineHeight: 16 },
  footnote: { fontSize: 13, lineHeight: 18 },
} as const;
