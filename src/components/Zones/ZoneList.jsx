// ============================================================
// ZoneList — List of restricted zones in sidebar
// ============================================================

import { useMonitoring } from '../../context/MonitoringContext';
import { Building, User, Calendar, Trash2 } from 'lucide-react';

export default function ZoneList() {
  const { zones, deleteZone } = useMonitoring();
  const features = zones?.features || [];

  if (features.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state__icon"><Building className="lucide-icon inline-icon" size={16} /></div>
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
              <h3 className="list-card__title"><Building className="lucide-icon inline-icon" size={16} /> {feature.properties.name}</h3>
              <p className="list-card__subtitle">{feature.properties.description || 'Sin descripción'}</p>
            </div>
            <span className={`status-badge ${feature.properties.status}`}>
              {feature.properties.status}
            </span>
          </div>
          <div className="list-card__meta">
            <span><User className="lucide-icon inline-icon" size={16} /> {feature.properties.inmateCount} reo(s)</span>
            <span><Calendar className="lucide-icon inline-icon" size={16} /> {new Date(feature.properties.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="list-card__actions">
            <button
              className="btn btn-danger btn-sm"
              onClick={() => { if (confirm('¿Eliminar esta zona?')) deleteZone(feature.id); }}
            >
              <Trash2 className="lucide-icon inline-icon" size={16} /> Eliminar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
