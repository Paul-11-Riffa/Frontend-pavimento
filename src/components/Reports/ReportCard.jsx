// ============================================================
// ReportCard — Individual report card for the sidebar list
// ============================================================

import StatusBadge from '../UI/StatusBadge';
import DamageBadge from '../UI/DamageBadge';
import { timeAgo, truncate } from '../../utils/formatters';
import { getGeometryLabel } from '../../utils/geoUtils';
import './ReportCard.css';

export default function ReportCard({ feature, isSelected, onClick }) {
  const props = feature.properties || {};

  return (
    <div
      className={`report-card ${isSelected ? 'report-card--selected' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      <div className="report-card__header">
        <span className="report-card__street">
          {props.streetName || 'Sin nombre'}
        </span>
        <span className="report-card__geometry-type">
          {feature.geometry ? getGeometryLabel(feature.geometry) : ''}
        </span>
      </div>

      {props.description && (
        <p className="report-card__description">
          {truncate(props.description, 80)}
        </p>
      )}

      <div className="report-card__badges">
        <StatusBadge status={props.status} />
        <DamageBadge level={props.damageLevel} />
      </div>

      <div className="report-card__footer">
        <span className="report-card__confirmations">
          👥{' '}
          <span className="report-card__confirmations-count">
            {props.confirmations || 1}
          </span>{' '}
          confirmación{(props.confirmations || 1) !== 1 ? 'es' : ''}
        </span>
        <span className="report-card__time" title={props.createdAt}>
          {timeAgo(props.createdAt)}
        </span>
      </div>
    </div>
  );
}
