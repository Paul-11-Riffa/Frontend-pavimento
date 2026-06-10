// ============================================================
// ZoneList — List of restricted zones in sidebar
// ============================================================

import { useMonitoring } from '../../context/MonitoringContext';

export default function ZoneList() {
  const { zones, deleteZone } = useMonitoring();
  const features = zones?.features || [];

  if (features.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon">🏢</div>
        <p className="empty-state__text">
          No hay zonas restringidas.<br />
          Dibuja un polígono en el mapa para crear una.
        </p>
      </div>
    );
  }

  return (
    <div className="zone-list">
      <div style={{ marginBottom: 12, color: '#94a3b8', fontSize: '0.78rem' }}>
        {features.length} zona(s) registrada(s)
      </div>
      {features.map((feature) => (
        <div key={feature.id} className="list-card">
          <div className="list-card__header">
            <div>
              <h3 className="list-card__title">🏢 {feature.properties.name}</h3>
              <p className="list-card__subtitle">{feature.properties.description || 'Sin descripción'}</p>
            </div>
            <span className={`status-badge ${feature.properties.status}`}>
              {feature.properties.status}
            </span>
          </div>
          <div className="list-card__meta">
            <span>👤 {feature.properties.inmateCount} reo(s)</span>
            <span>📅 {new Date(feature.properties.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="list-card__actions">
            <button
              className="btn btn-danger btn-sm"
              onClick={() => { if (confirm('¿Eliminar esta zona?')) deleteZone(feature.id); }}
            >
              🗑️ Eliminar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
