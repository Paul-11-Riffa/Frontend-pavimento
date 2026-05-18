// ============================================================
// GeoJSON Utilities
// ============================================================

/**
 * Extract a bbox string from a Leaflet LatLngBounds object.
 * Returns "minLon,minLat,maxLon,maxLat"
 */
export function boundsToString(bounds) {
  if (!bounds) return null;
  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();
  return `${sw.lng},${sw.lat},${ne.lng},${ne.lat}`;
}

/**
 * Get the center of a GeoJSON geometry (simple centroid calculation).
 * Returns [lat, lng] for Leaflet.
 */
export function getGeometryCenter(geometry) {
  if (!geometry || !geometry.coordinates) return null;

  let coords = [];

  if (geometry.type === 'Polygon') {
    // Use the outer ring
    coords = geometry.coordinates[0];
  } else if (geometry.type === 'LineString') {
    coords = geometry.coordinates;
  } else {
    return null;
  }

  if (coords.length === 0) return null;

  let sumLon = 0;
  let sumLat = 0;
  for (const [lon, lat] of coords) {
    sumLon += lon;
    sumLat += lat;
  }

  const avgLat = sumLat / coords.length;
  const avgLon = sumLon / coords.length;

  return [avgLat, avgLon]; // Leaflet uses [lat, lng]
}

/**
 * Calculate the approximate area/length label for a geometry.
 */
export function getGeometryLabel(geometry) {
  if (!geometry) return '';
  if (geometry.type === 'Polygon') return 'Polígono';
  if (geometry.type === 'LineString') return 'Línea';
  return geometry.type;
}

/**
 * Check if a FeatureCollection has any features.
 */
export function hasFeatures(featureCollection) {
  return (
    featureCollection &&
    featureCollection.features &&
    featureCollection.features.length > 0
  );
}

/**
 * Create an empty GeoJSON FeatureCollection.
 */
export function emptyFeatureCollection() {
  return { type: 'FeatureCollection', features: [] };
}
