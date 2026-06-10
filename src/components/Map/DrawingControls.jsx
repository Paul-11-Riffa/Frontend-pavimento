// ============================================================
// DrawingControls — Geoman integration for drawing zone polygons
// ============================================================

import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import '@geoman-io/leaflet-geoman-free';

export default function DrawingControls({ onGeometryCreated }) {
  const map = useMap();
  const callbackRef = useRef(onGeometryCreated);

  useEffect(() => {
    callbackRef.current = onGeometryCreated;
  }, [onGeometryCreated]);

  useEffect(() => {
    map.pm.addControls({
      position: 'topright',
      drawMarker: false,
      drawCircle: false,
      drawCircleMarker: false,
      drawRectangle: false, // <-- Deshabilitado, solo polígonos libres
      drawText: false,
      drawPolygon: true,
      drawPolyline: false,   // No lines — zones must be polygons
      editMode: false,
      dragMode: false,
      cutPolygon: false,
      removalMode: true,
      rotateMode: false,
    });

    map.pm.setGlobalOptions({
      pathOptions: {
        color: '#f43f5e',
        fillColor: '#f43f5e',
        fillOpacity: 0.2,
        weight: 3,
      },
      tooltips: true,
      templineStyle: { color: '#fb7185', dashArray: '6' },
      hintlineStyle: { color: '#fb7185', dashArray: '6' },
    });

    map.pm.setLang('es');

    function handleCreate(e) {
      const layer = e.layer;
      const geojson = layer.toGeoJSON();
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
