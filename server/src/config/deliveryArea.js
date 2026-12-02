// Central configuration for Chef Station's delivery area.
//
// The restaurant coordinates come from the official Google Maps location:
//   https://maps.app.goo.gl/tRw4YmUWUYvmBGqJ8
// (Chef's Station — resolved to 32.1060594, 74.2096247, Gujranwala).
//
// This is the single source of truth for the delivery radius: both the
// distance check on POST /api/orders and the value exposed to the frontend
// through GET /api/orders/delivery-zones read from here.
const RESTAURANT_COORDINATES = Object.freeze({
  latitude: 32.1060594,
  longitude: 74.2096247,
});

const DEFAULT_MAX_DELIVERY_RADIUS_KM = 6.5;

// Small tolerance (in km) so an order sitting exactly on the boundary is not
// rejected by floating-point rounding.
const DISTANCE_TOLERANCE_KM = 0.01;

const EARTH_RADIUS_KM = 6371;

function getMaxDeliveryRadiusKm() {
  const raw = Number(process.env.MAX_DELIVERY_RADIUS_KM);
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_MAX_DELIVERY_RADIUS_KM;
}

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function isValidLatitude(value) {
  return Number.isFinite(value) && value >= -90 && value <= 90;
}

function isValidLongitude(value) {
  return Number.isFinite(value) && value >= -180 && value <= 180;
}

function isValidCoordinate(location) {
  return (
    !!location &&
    isValidLatitude(location.latitude) &&
    isValidLongitude(location.longitude)
  );
}

// Great-circle distance between two { latitude, longitude } points (Haversine).
function haversineDistanceKm(from, to) {
  const dLat = toRadians(to.latitude - from.latitude);
  const dLng = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

// Evaluates a customer location against the configured delivery radius.
function checkDeliveryDistance(customerLocation) {
  const maxRadiusKm = getMaxDeliveryRadiusKm();
  const distanceKm = haversineDistanceKm(RESTAURANT_COORDINATES, customerLocation);

  return {
    distanceKm,
    maxRadiusKm,
    withinRadius: distanceKm <= maxRadiusKm + DISTANCE_TOLERANCE_KM,
  };
}

module.exports = {
  RESTAURANT_COORDINATES,
  DEFAULT_MAX_DELIVERY_RADIUS_KM,
  DISTANCE_TOLERANCE_KM,
  getMaxDeliveryRadiusKm,
  isValidLatitude,
  isValidLongitude,
  isValidCoordinate,
  haversineDistanceKm,
  checkDeliveryDistance,
};
