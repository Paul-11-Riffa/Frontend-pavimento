import { AlertTriangle } from 'lucide-react';
// ============================================================
// AlertNotification — Full-screen breach alert popup
// ============================================================

import { useMonitoring } from '../../context/MonitoringContext';
import './AlertNotification.css';

export default function AlertNotification() {
  const { latestAlert, dismissLatestAlert } = useMonitoring();

  if (!latestAlert) return null;

  return (
    <div className="alert-notification" onClick={dismissLatestAlert}>
      <div className="alert-notification__card" onClick={(e) => e.stopPropagation()}>
        <div className="alert-notification__pulse" />
        <div className="alert-notification__icon"><AlertTriangle className="lucide-icon inline-icon" size={16} /> </div>
        <h2 className="alert-notification__title">¡ALERTA DE FUGA!</h2>
        <div className="alert-notification__details">
          <div className="alert-notification__row">
            <span className="alert-notification__label">Reo:</span>
            <span className="alert-notification__value">{latestAlert.inmateName}</span>
          </div>
          <div className="alert-notification__row">
            <span className="alert-notification__label">Zona:</span>
            <span className="alert-notification__value">{latestAlert.zoneName}</span>
          </div>
          <div className="alert-notification__row">
            <span className="alert-notification__label">Distancia:</span>
            <span className="alert-notification__value alert-notification__distance">
              {Math.round(latestAlert.distanceMeters)} metros fuera
            </span>
          </div>
          <div className="alert-notification__row">
            <span className="alert-notification__label">Hora:</span>
            <span className="alert-notification__value">
              {new Date(latestAlert.createdAt).toLocaleTimeString()}
            </span>
          </div>
        </div>
        <button className="btn btn-primary" onClick={dismissLatestAlert} style={{ marginTop: 20, width: '100%', justifyContent: 'center', padding: '12px 20px' }}>
          Entendido
        </button>
      </div>
    </div>
  );
}
