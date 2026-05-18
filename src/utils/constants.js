// ============================================================
// Constants & Configuration
// ============================================================

export const API_BASE_URL = 'http://localhost:3000/api';

// Default map center — Santa Cruz, Bolivia
export const MAP_DEFAULT_CENTER = [-17.7833, -63.1822]; // [lat, lng] for Leaflet
export const MAP_DEFAULT_ZOOM = 14;
export const MAP_MIN_ZOOM = 10;
export const MAP_MAX_ZOOM = 19;

// Tile layer
export const TILE_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>';

// Damage levels
export const DAMAGE_LEVELS = [
  { value: 'leve', label: 'Leve', emoji: '🟢', color: '#4ade80', description: 'Grietas superficiales, baches pequeños' },
  { value: 'moderado', label: 'Moderado', emoji: '🟡', color: '#fbbf24', description: 'Baches medianos, pavimento deteriorado' },
  { value: 'severo', label: 'Severo', emoji: '🟠', color: '#f97316', description: 'Daño estructural, intransitable' },
  { value: 'critico', label: 'Crítico', emoji: '🔴', color: '#ef4444', description: 'Peligro para vehículos y peatones' },
];

// Report statuses
export const REPORT_STATUSES = [
  { value: 'pendiente', label: 'Pendiente', emoji: '⏳', color: '#fbbf24' },
  { value: 'en_revision', label: 'En Revisión', emoji: '🔍', color: '#60a5fa' },
  { value: 'en_reparacion', label: 'En Reparación', emoji: '🔧', color: '#a78bfa' },
  { value: 'solucionado', label: 'Solucionado', emoji: '✅', color: '#4ade80' },
  { value: 'rechazado', label: 'Rechazado', emoji: '❌', color: '#f87171' },
];

// Valid status transitions (state machine)
export const STATUS_TRANSITIONS = {
  pendiente: ['en_revision', 'rechazado'],
  en_revision: ['en_reparacion', 'rechazado'],
  en_reparacion: ['solucionado'],
  solucionado: [],
  rechazado: [],
};

// Helper: get damage level config by value
export function getDamageLevel(value) {
  return DAMAGE_LEVELS.find((d) => d.value === value) || DAMAGE_LEVELS[1];
}

// Helper: get status config by value
export function getStatus(value) {
  return REPORT_STATUSES.find((s) => s.value === value) || REPORT_STATUSES[0];
}

// Helper: get next valid statuses for a given status
export function getValidTransitions(currentStatus) {
  return STATUS_TRANSITIONS[currentStatus] || [];
}

// Helper: get damage color for map styling
export function getDamageColor(damageLevel) {
  const level = getDamageLevel(damageLevel);
  return level.color;
}
