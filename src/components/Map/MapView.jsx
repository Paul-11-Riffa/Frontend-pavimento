// ============================================================
// MapView — Main map container with tile layer
// ============================================================

import { MapContainer, TileLayer, ZoomControl } from 'react-leaflet';
import { useReports } from '../../context/ReportContext';
import {
  MAP_DEFAULT_CENTER,
  MAP_DEFAULT_ZOOM,
  MAP_MIN_ZOOM,
  MAP_MAX_ZOOM,
  TILE_URL,
  TILE_ATTRIBUTION,
} from '../../utils/constants';
import DrawingControls from './DrawingControls';
import ReportLayer from './ReportLayer';
import MapBoundsHandler from './MapBoundsHandler';
import 'leaflet/dist/leaflet.css';
import '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css';
import './MapView.css';

export default function MapView({ onGeometryCreated }) {
  const { loading } = useReports();

  return (
    <div className="map-container" id="map-container">
      {loading && (
        <div className="map-loading">
          <div className="map-loading__spinner" />
          Cargando reportes…
        </div>
      )}

      <MapContainer
        center={MAP_DEFAULT_CENTER}
        zoom={MAP_DEFAULT_ZOOM}
        minZoom={MAP_MIN_ZOOM}
        maxZoom={MAP_MAX_ZOOM}
        zoomControl={false}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <ZoomControl position="bottomright" />
        <MapBoundsHandler />
        <ReportLayer />
        <DrawingControls onGeometryCreated={onGeometryCreated} />
      </MapContainer>
    </div>
  );
}
