import { AlertTriangle, AlertCircle, Circle, Building } from 'lucide-react';
// ============================================================
// MapView — Main map with zones, inmate positions, and tracking
// ============================================================

import { useEffect } from 'react';
import { MapContainer, TileLayer, ZoomControl, Polygon, CircleMarker, Popup, Tooltip, useMap } from 'react-leaflet';
import { useMonitoring } from '../../context/MonitoringContext';
import {
  MAP_DEFAULT_CENTER, MAP_DEFAULT_ZOOM,
  MAP_MIN_ZOOM, MAP_MAX_ZOOM,
  TILE_URL, TILE_ATTRIBUTION,
} from '../../utils/constants';
import DrawingControls from './DrawingControls';
import 'leaflet/dist/leaflet.css';
import '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css';
import './MapView.css';

function MapResizer() {
  const map = useMap();
  useEffect(() => {
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    const container = document.getElementById('map-container');
    if (container) {
      resizeObserver.observe(container);
    }
    return () => resizeObserver.disconnect();
  }, [map]);
  return null;
}

function ZoneLayer() {
  const { zones } = useMonitoring();
  if (!zones?.features) return null;

  return zones.features.map((feature) => {
    const coords = feature.geometry.coordinates[0].map(([lng, lat]) => [lat, lng]);
    const isActive = feature.properties.status === 'activa';

    return (
      <Polygon
        key={feature.id}
        positions={coords}
        pathOptions={{
          color: isActive ? '#6366f1' : '#6b7280',
          fillColor: isActive ? '#6366f1' : '#6b7280',
          fillOpacity: 0.15,
          weight: 2,
          dashArray: isActive ? null : '8 4',
        }}
      >
        <Tooltip permanent direction="center" className="zone-tooltip">
          <Building className="lucide-icon inline-icon" size={16} /> {feature.properties.name}
        </Tooltip>
        <Popup>
          <div className="zone-popup">
            <h3><Building className="lucide-icon inline-icon" size={16} /> {feature.properties.name}</h3>
            <p>{feature.properties.description || 'Sin descripción'}</p>
            <div className="zone-popup__meta">
              <span>Estado: <strong>{feature.properties.status}</strong></span>
              <span>Reos: <strong>{feature.properties.inmateCount}</strong></span>
            </div>
          </div>
        </Popup>
      </Polygon>
    );
  });
}

function InmateMarkers() {
  const { positions } = useMonitoring();
  if (!positions?.length) return null;

  return positions.map((pos) => {
    const isInside = pos.isInsideZone;
    const color = isInside ? '#4ade80' : '#ef4444';

    return (
      <CircleMarker
        key={pos.inmateId}
        center={[pos.lat, pos.lng]}
        radius={isInside ? 8 : 12}
        pathOptions={{
          color: color,
          fillColor: color,
          fillOpacity: 0.9,
          weight: isInside ? 2 : 3,
          className: isInside ? '' : 'marker-pulse',
        }}
      >
        <Tooltip direction="top" offset={[0, -10]}>
          <span>{isInside ? <><Circle className="lucide-icon inline-icon" size={16} /> </> : <><Circle className="lucide-icon inline-icon" size={16} /> </>} {pos.inmateName || pos.inmateId}</span>
        </Tooltip>
        <Popup>
          <div className="inmate-popup">
            <h3>{isInside ? <><Circle className="lucide-icon inline-icon" size={16} /> </> : <><AlertTriangle className="lucide-icon inline-icon" size={16} /> </>} {pos.inmateName}</h3>
            <p><strong>Estado:</strong> {isInside ? 'Dentro de zona' : <><AlertCircle className="lucide-icon inline-icon" size={16} /> FUERA DE ZONA</>}</p>
            <p><strong>Zona:</strong> {pos.zoneName || 'No asignada'}</p>
            <p><strong>Última posición:</strong> {new Date(pos.recordedAt).toLocaleTimeString()}</p>
            {pos.accuracy && <p><strong>Precisión:</strong> {Math.round(pos.accuracy)}m</p>}
          </div>
        </Popup>
      </CircleMarker>
    );
  });
}

export default function MapView({ onGeometryCreated }) {
  const { loading } = useMonitoring();

  return (
    <div className="map-container" id="map-container" style={{ height: '100%', width: '100%' }}>
      {loading && (
        <div className="map-loading">
          <div className="map-loading__spinner" />
          Cargando datos…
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
        <MapResizer />
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} maxNativeZoom={19} maxZoom={MAP_MAX_ZOOM} />
        <ZoomControl position="bottomright" />
        <ZoneLayer />
        <InmateMarkers />
        <DrawingControls onGeometryCreated={onGeometryCreated} />
      </MapContainer>
    </div>
  );
}
