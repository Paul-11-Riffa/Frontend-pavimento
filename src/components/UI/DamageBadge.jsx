// ============================================================
// DamageBadge — Colored badge for damage level
// ============================================================

import { getDamageLevel } from '../../utils/constants';

export default function DamageBadge({ level, size = 'sm' }) {
  const config = getDamageLevel(level);

  const style = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: size === 'sm' ? '2px 8px' : '4px 12px',
    borderRadius: '9999px',
    fontSize: size === 'sm' ? 'var(--font-size-xs)' : 'var(--font-size-sm)',
    fontWeight: 'var(--font-weight-semibold)',
    color: config.color,
    backgroundColor: `var(--color-${level}-bg, rgba(255,255,255,0.08))`,
    border: `1px solid ${config.color}33`,
    whiteSpace: 'nowrap',
    letterSpacing: '0.01em',
  };

  return (
    <span className="damage-badge" style={style} data-level={level}>
      <span style={{ fontSize: size === 'sm' ? '10px' : '12px' }}>{config.emoji}</span>
      {config.label}
    </span>
  );
}
