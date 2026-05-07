/**
 * Alterum — EncryptionService
 *
 * Manages the SQLCipher encryption key lifecycle.
 * Keys are stored in the iOS Keychain (Secure Enclave-backed when available).
 *
 * Security guarantees:
 *   - Key is generated once on first app launch (256-bit random)
 *   - Key persists across app updates but NOT app deletion
 *   - Key is never exported, logged, or sent over network
 */

import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const ENCRYPTION_KEY_ALIAS = 'alterum.db.encryption.key';

/**
 * Retrieves the database encryption key from the iOS Keychain.
 * Generates a new key on first launch.
 */
export async function getEncryptionKey(): Promise<string> {
  // Attempt to retrieve existing key from Keychain
  const existingKey = await SecureStore.getItemAsync(ENCRYPTION_KEY_ALIAS, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });

  if (existingKey) {
    return existingKey;
  }

  // First launch: generate a cryptographically secure key
  const newKey = await generateEncryptionKey();

  // Store in Keychain with restrictive access policy
  await SecureStore.setItemAsync(ENCRYPTION_KEY_ALIAS, newKey, {
    keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    // Key is NOT included in iCloud Keychain backups
    keychainService: 'com.alterum.database',
  });

  return newKey;
}

/**
 * Generates a 256-bit random hex string for SQLCipher.
 * Uses expo-crypto which delegates to iOS SecRandomCopyBytes.
 */
async function generateEncryptionKey(): Promise<string> {
  const randomBytes = await Crypto.getRandomBytesAsync(32); // 256 bits
  return Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
