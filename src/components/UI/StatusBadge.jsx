// ============================================================
// StatusBadge — Colored badge for report status
// ============================================================

import { getStatus } from '../../utils/constants';

export default function StatusBadge({ status, size = 'sm' }) {
  const config = getStatus(status);

  const style = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: size === 'sm' ? '2px 8px' : '4px 12px',
    borderRadius: '9999px',
    fontSize: size === 'sm' ? 'var(--font-size-xs)' : 'var(--font-size-sm)',
    fontWeight: 'var(--font-weight-semibold)',
    color: config.color,
    backgroundColor: `var(--color-${status}-bg, rgba(255,255,255,0.08))`,
    border: `1px solid ${config.color}33`,
    whiteSpace: 'nowrap',
    letterSpacing: '0.01em',
  };

  return (
    <span className="status-badge" style={style} data-status={status}>
      <span style={{ fontSize: size === 'sm' ? '10px' : '12px' }}>{config.emoji}</span>
      {config.label}
    </span>
  );
}
