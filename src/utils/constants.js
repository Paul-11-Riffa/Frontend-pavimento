// ============================================================
// Constants & Configuration — GeoGuard Monitoreo
// ============================================================

export const API_BASE_URL = `${window.location.protocol}//${window.location.host}/api`;
const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
export const WS_URL = `${wsProtocol}//${window.location.host}/ws`;

// Default map center — Santa Cruz de la Sierra, Bolivia
export const MAP_DEFAULT_CENTER = [-17.7833, -63.1822];
export const MAP_DEFAULT_ZOOM = 14;
export const MAP_MIN_ZOOM = 10;
export const MAP_MAX_ZOOM = 22;

// Tile layer (light/voyager theme)
export const TILE_URL = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>';

// Inmate statuses
export const INMATE_STATUSES = [
  { value: 'activo', label: 'Activo', emoji: '🟢', color: '#4ade80' },
  { value: 'inactivo', label: 'Inactivo', emoji: '⚪', color: '#9ca3af' },
  { value: 'fugado', label: 'Fugado', emoji: '🔴', color: '#ef4444' },
];

// Alert statuses
export const ALERT_STATUSES = [
  { value: 'activa', label: 'Activa', emoji: '🚨', color: '#ef4444' },
  { value: 'reconocida', label: 'Reconocida', emoji: '👁️', color: '#fbbf24' },
  { value: 'resuelta', label: 'Resuelta', emoji: '✅', color: '#4ade80' },
];

// Zone statuses
export const ZONE_STATUSES = [
  { value: 'activa', label: 'Activa', color: '#6366f1' },
  { value: 'inactiva', label: 'Inactiva', color: '#9ca3af' },
];

// Helpers
export function getInmateStatus(value) {
  return INMATE_STATUSES.find((s) => s.value === value) || INMATE_STATUSES[0];
}

export function getAlertStatus(value) {
  return ALERT_STATUSES.find((s) => s.value === value) || ALERT_STATUSES[0];
}
