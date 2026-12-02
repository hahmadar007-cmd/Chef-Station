/**
 * Shared client-side helpers for the delivery-radius feature.
 *
 * The authoritative radius and restaurant coordinates live in the backend
 * (server/src/config/deliveryArea.js) and are fetched from
 * GET /api/orders/delivery-zones. The frontend only mirrors them for instant
 * feedback — the server always recalculates and enforces on submit.
 */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface DeliveryAreaConfig {
  restaurant: Coordinates;
  maxRadiusKm: number;
}

// Must match DISTANCE_TOLERANCE_KM in server/src/config/deliveryArea.js so the
// preview agrees with the server at the exact boundary.
export const DISTANCE_TOLERANCE_KM = 0.01;

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Great-circle distance between two points using the Haversine formula. */
export function haversineDistanceKm(from: Coordinates, to: Coordinates): number {
  const dLat = toRadians(to.latitude - from.latitude);
  const dLng = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function isWithinRadius(distanceKm: number, maxRadiusKm: number): boolean {
  return distanceKm <= maxRadiusKm + DISTANCE_TOLERANCE_KM;
}

export function formatDistanceKm(distanceKm: number): string {
  return `${distanceKm.toFixed(1)} km`;
}

export function outOfRangeMessage(maxRadiusKm: number): string {
  return `Sorry, your location is outside our delivery area. We currently deliver within ${maxRadiusKm} km of Chef Station.`;
}
