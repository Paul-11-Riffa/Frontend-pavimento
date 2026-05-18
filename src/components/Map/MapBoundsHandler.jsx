// ============================================================
// MapBoundsHandler — Listens to map bounds changes and loads reports
// ============================================================

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { useReports } from '../../context/ReportContext';
import { useMapBounds } from '../../hooks/useMapBounds';
import { boundsToString } from '../../utils/geoUtils';

export default function MapBoundsHandler() {
  const map = useMap();
  const { loadReports } = useReports();

  // Listen to map movement and load reports with debounce
  useMapBounds(loadReports, 400);

  // Load initial reports when the map is ready
  useEffect(() => {
    // Small delay to ensure the map is fully initialized
    const timeout = setTimeout(() => {
      const bbox = boundsToString(map.getBounds());
      if (bbox) {
        loadReports(bbox);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
