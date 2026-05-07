/**
 * Alterum — Location Utilities
 *
 * On-device coarse location resolution.
 * Only stores locality/region — never precise GPS coordinates.
 * All processing is local; no geocoding API calls.
 */

import * as Location from 'expo-location';
import type { LocationContext } from '../types';

/**
 * Returns coarse location context (city/region level).
 * Returns null if permissions denied or location unavailable.
 * Never throws — gracefully degrades.
 */
export async function getCoarseLocation(): Promise<LocationContext | null> {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();
    if (status !== 'granted') {
      return null;
    }

    // Use low accuracy — we only need city-level data
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Low,
    });

    // Reverse geocode on-device (iOS uses local cache when available)
    const [geocode] = await Location.reverseGeocodeAsync({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    });

    if (!geocode) return null;

    return {
      locality: geocode.city ?? geocode.subregion ?? null,
      region: geocode.region ?? null,
      semantic_label: undefined, // Populated by TagService later
    };
  } catch {
    // Location unavailable — non-critical, return null
    return null;
  }
}

/**
 * Requests location permission. Called once from onboarding.
 */
export async function requestLocationPermission(): Promise<boolean> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  return status === 'granted';
}
