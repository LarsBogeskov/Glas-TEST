type Location = {
  id: string;
  lat: number;
  lng: number;
};

/**
 * Calculate distance between two points using Haversine formula
 */
function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Estimate drive time in minutes from distance in km
 * Assumes average speed of 40 km/h in urban areas
 */
function estimateDriveTime(distanceKm: number): number {
  return (distanceKm / 40) * 60;
}

/**
 * Nearest-neighbor route optimization
 * Returns optimized order of locations and total distance/time
 */
export function optimizeRoute(
  startLat: number,
  startLng: number,
  locations: Location[]
): {
  orderedLocations: Location[];
  totalDistanceKm: number;
  totalDriveTimeMinutes: number;
  legs: { fromId: string | null; toId: string; distanceKm: number; driveTimeMinutes: number }[];
} {
  if (locations.length === 0) {
    return { orderedLocations: [], totalDistanceKm: 0, totalDriveTimeMinutes: 0, legs: [] };
  }

  const remaining = [...locations];
  const ordered: Location[] = [];
  const legs: { fromId: string | null; toId: string; distanceKm: number; driveTimeMinutes: number }[] = [];

  let currentLat = startLat;
  let currentLng = startLng;
  let totalDistance = 0;
  let prevId: string | null = null;

  while (remaining.length > 0) {
    let nearestIdx = 0;
    let nearestDist = Infinity;

    for (let i = 0; i < remaining.length; i++) {
      const dist = haversineDistance(currentLat, currentLng, remaining[i].lat, remaining[i].lng);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = i;
      }
    }

    const nearest = remaining.splice(nearestIdx, 1)[0];
    ordered.push(nearest);
    totalDistance += nearestDist;

    legs.push({
      fromId: prevId,
      toId: nearest.id,
      distanceKm: nearestDist,
      driveTimeMinutes: estimateDriveTime(nearestDist),
    });

    currentLat = nearest.lat;
    currentLng = nearest.lng;
    prevId = nearest.id;
  }

  return {
    orderedLocations: ordered,
    totalDistanceKm: totalDistance,
    totalDriveTimeMinutes: estimateDriveTime(totalDistance),
    legs,
  };
}
