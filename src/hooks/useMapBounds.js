// ============================================================
// useMapBounds — Hook for tracking map bounds with debounce
// ============================================================

import { useCallback, useRef } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';
import { boundsToString } from '../utils/geoUtils';

/**
 * Hook that listens to map moveend/zoomend events and calls
 * the provided callback with the current bbox string.
 *
 * @param {Function} onBoundsChange - Callback receiving bbox string "minLon,minLat,maxLon,maxLat"
 * @param {number} debounceMs - Debounce delay in ms (default 300)
 */
export function useMapBounds(onBoundsChange, debounceMs = 300) {
  const timerRef = useRef(null);
  const map = useMap();

  const handleBoundsChange = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      const bounds = map.getBounds();
      const bbox = boundsToString(bounds);
      if (bbox && onBoundsChange) {
        onBoundsChange(bbox);
      }
    }, debounceMs);
  }, [map, onBoundsChange, debounceMs]);

  useMapEvents({
    moveend: handleBoundsChange,
    zoomend: handleBoundsChange,
  });

  // Return a function to get current bbox on demand
  const getCurrentBbox = useCallback(() => {
    return boundsToString(map.getBounds());
  }, [map]);

  return { getCurrentBbox };
}

export default useMapBounds;
