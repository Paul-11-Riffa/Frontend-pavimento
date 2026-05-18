// ============================================================
// Formatting Utilities
// ============================================================

/**
 * Format an ISO date string to a localized, human-readable string.
 */
export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Format a date as relative time ("hace 2 horas", "hace 3 días", etc.)
 */
export function timeAgo(isoString) {
  if (!isoString) return '—';

  const now = new Date();
  const date = new Date(isoString);
  const seconds = Math.floor((now - date) / 1000);

  const intervals = [
    { label: 'año', seconds: 31536000 },
    { label: 'mes', seconds: 2592000 },
    { label: 'semana', seconds: 604800 },
    { label: 'día', seconds: 86400 },
    { label: 'hora', seconds: 3600 },
    { label: 'minuto', seconds: 60 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) {
      const plural = count !== 1 ? (interval.label === 'mes' ? 'es' : 's') : '';
      return `hace ${count} ${interval.label}${plural}`;
    }
  }

  return 'justo ahora';
}

/**
 * Truncate a string with ellipsis.
 */
export function truncate(str, maxLength = 60) {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength).trimEnd() + '…';
}

/**
 * Capitalize the first letter of a string.
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a number with locale separators.
 */
export function formatNumber(num) {
  if (num == null) return '0';
  return num.toLocaleString('es-ES');
}
