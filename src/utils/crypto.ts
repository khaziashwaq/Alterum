/**
 * Alterum — Crypto Utilities
 *
 * Local encryption helpers for data that needs
 * additional protection beyond SQLCipher at-rest encryption.
 */

import * as Crypto from 'expo-crypto';

/**
 * Generates a random hex string of the specified byte length.
 */
export async function generateRandomHex(byteLength: number): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(byteLength);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Creates a SHA-256 hash of the input string.
 * Useful for content-addressable identifiers.
 */
export async function sha256(input: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, input);
}

/**
 * Generates a UUID v4 using crypto-secure random bytes.
 */
export async function generateSecureUUID(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(16);
  // Set version (4) and variant (RFC 4122)
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join('-');
}
