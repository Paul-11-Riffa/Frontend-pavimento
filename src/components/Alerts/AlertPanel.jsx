import { AlertTriangle, CheckCircle2, Eye } from 'lucide-react';
// ============================================================
// AlertPanel — Real-time alert list in sidebar
// ============================================================

import { useMonitoring } from '../../context/MonitoringContext';

export default function AlertPanel() {
  const { alerts, alertStats, acknowledgeAlert, resolveAlert } = useMonitoring();

  return (
    <div className="alert-panel">
      {/* Stats bar */}
      <div className="alert-stats" style={{
        display: 'flex', gap: 8, marginBottom: 16,
        padding: '10px 12px',
        background: 'rgba(255,255,255,0.03)',
        borderRadius: 10,
        fontSize: '0.78rem',
      }}>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ color: '#ef4444', fontWeight: 700, fontSize: '1.2rem' }}>{alertStats.activa}</div>
          <div style={{ color: '#94a3b8' }}>Activas</div>
        </div>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ color: '#fbbf24', fontWeight: 700, fontSize: '1.2rem' }}>{alertStats.reconocida}</div>
          <div style={{ color: '#94a3b8' }}>Reconocidas</div>
        </div>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ color: '#4ade80', fontWeight: 700, fontSize: '1.2rem' }}>{alertStats.resuelta}</div>
          <div style={{ color: '#94a3b8' }}>Resueltas</div>
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon"><><CheckCircle2 className="lucide-icon inline-icon" size={16} /></> </div>
          <p className="empty-state__text">
            No hay alertas.<br />
            Todos los reos están dentro de sus zonas.
          </p>
        </div>
      ) : (
        alerts.map((alert) => (
          <div
            key={alert.id}
            className="list-card"
            style={{
              borderLeftWidth: 3,
              borderLeftStyle: 'solid',
              borderLeftColor: alert.status === 'activa' ? '#ef4444' :
                               alert.status === 'reconocida' ? '#fbbf24' : '#4ade80',
            }}
          >
            <div className="list-card__header">
              <div>
                <h3 className="list-card__title">
                  {alert.status === 'activa' ? <><AlertTriangle className="lucide-icon inline-icon" size={16} /> </> : alert.status === 'reconocida' ? <><Eye className="lucide-icon inline-icon" size={16} /> </> : <><CheckCircle2 className="lucide-icon inline-icon" size={16} /> </>}{' '}
                  {alert.inmateName}
                </h3>
                <p className="list-card__subtitle">
                  Zona: {alert.zoneName} • {Math.round(alert.distanceMeters)}m fuera
                </p>
              </div>
              <span className={`status-badge ${alert.status}`}>
                {alert.status}
              </span>
            </div>
            <div className="list-card__meta">
              <span>🕐 {new Date(alert.createdAt).toLocaleString()}</span>
            </div>
            {alert.status !== 'resuelta' && (
              <div className="list-card__actions">
                {alert.status === 'activa' && (
                  <button
                    className="btn btn-warning btn-sm"
                    onClick={() => acknowledgeAlert(alert.id)}
                  >
                    <><Eye className="lucide-icon inline-icon" size={16} /> Reconocer</>
                  </button>
                )}
                <button
                  className="btn btn-success btn-sm"
                  onClick={() => resolveAlert(alert.id)}
                >
                  <><CheckCircle2 className="lucide-icon inline-icon" size={16} /> Resolver</>
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
