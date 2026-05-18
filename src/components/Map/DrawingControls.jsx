// ============================================================
// DrawingControls — Leaflet-Geoman integration for drawing
// ============================================================

import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import '@geoman-io/leaflet-geoman-free';

export default function DrawingControls({ onGeometryCreated }) {
  const map = useMap();
  const callbackRef = useRef(onGeometryCreated);

  // Keep the callback ref current without re-running the effect
  useEffect(() => {
    callbackRef.current = onGeometryCreated;
  }, [onGeometryCreated]);

  useEffect(() => {
    // Add Geoman controls
    map.pm.addControls({
      position: 'topright',
      drawMarker: false,
      drawCircle: false,
      drawCircleMarker: false,
      drawRectangle: false,
      drawText: false,
      drawPolygon: true,
      drawPolyline: true,
      editMode: false,
      dragMode: false,
      cutPolygon: false,
      removalMode: true,
      rotateMode: false,
    });

    // Configure draw style
    map.pm.setGlobalOptions({
      pathOptions: {
        color: '#6366f1',
        fillColor: '#6366f1',
        fillOpacity: 0.2,
        weight: 3,
      },
      tooltips: true,
      templineStyle: {
        color: '#818cf8',
        dashArray: '6',
      },
      hintlineStyle: {
        color: '#818cf8',
        dashArray: '6',
      },
    });

    // Customize toolbar tooltips to Spanish
    map.pm.setLang('es');

    // Handle shape creation
    function handleCreate(e) {
      const layer = e.layer;
      const geojson = layer.toGeoJSON();

      // Remove the drawn layer — we'll re-render it via the GeoJSON layer
      // after the report is created
      map.removeLayer(layer);

      if (callbackRef.current) {
        callbackRef.current(geojson.geometry);
      }
    }

    map.on('pm:create', handleCreate);

    return () => {
      map.off('pm:create', handleCreate);
      map.pm.removeControls();
    };
  }, [map]);

  return null;
}
