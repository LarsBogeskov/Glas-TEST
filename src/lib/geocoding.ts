/**
 * Geocoding placeholder
 *
 * TODO: Replace with actual geocoding service:
 * - Google Maps Geocoding API
 * - OpenStreetMap Nominatim
 * - Mapbox Geocoding
 *
 * For now, returns random coordinates in Denmark for demo purposes.
 */
export async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  if (!address) return null;

  // Placeholder: Generate deterministic coordinates in Denmark based on address string
  // Denmark approximate bounds: lat 54.5-57.8, lng 8.0-15.2
  const hash = simpleHash(address);
  const lat = 54.5 + (hash % 330) / 100;
  const lng = 8.0 + ((hash >> 8) % 720) / 100;

  return { lat, lng };
}

function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash + char) | 0;
  }
  return Math.abs(hash);
}
