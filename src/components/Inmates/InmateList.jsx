import { AlertCircle, Circle, User, MapPin, Trash2, Plus, Building, Clock, Smartphone } from 'lucide-react';
import { useState } from 'react';
import QRCode from 'react-qr-code';
import { useMonitoring } from '../../context/MonitoringContext';
import InmateForm from './InmateForm';

export default function InmateList() {
  const { inmates, deleteInmate } = useMonitoring();
  const [showForm, setShowForm] = useState(false);
  const [pairingInmate, setPairingInmate] = useState(null);

  return (
    <div className="inmate-list">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
          {inmates.length} reo(s) registrado(s)
        </span>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
          <Plus className="lucide-icon inline-icon" size={16} /> Registrar Reo
        </button>
      </div>

      {inmates.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon"><User className="lucide-icon inline-icon" size={16} /> </div>
          <p className="empty-state__text">
            No hay reos registrados.<br />
            Registra uno para comenzar el monitoreo.
          </p>
        </div>
      ) : (
        inmates.map((inmate) => (
          <div key={inmate.id} className="list-card">
            <div className="list-card__header">
              <div>
                <h3 className="list-card__title">
                  {inmate.status === 'fugado' ? <><Circle className="lucide-icon inline-icon" size={16} /> </> : <><Circle className="lucide-icon inline-icon" size={16} /> </>} {inmate.name}
                </h3>
                <p className="list-card__subtitle">CI: {inmate.identification}</p>
              </div>
              <span className={`status-badge ${inmate.status}`}>
                {inmate.status}
              </span>
            </div>
            <div className="list-card__meta">
              <span><Building className="lucide-icon inline-icon" size={16} /> {inmate.zoneName || 'Sin zona'}</span>
              {inmate.lastPosition && (
                <span>
                  <MapPin className="lucide-icon inline-icon" size={16} /> {inmate.lastPosition.isInsideZone ? 'Dentro' : <><AlertCircle className="lucide-icon inline-icon" size={16} /> Fuera</>}
                </span>
              )}
            </div>
            {inmate.lastPosition && (
              <div className="list-card__meta">
                <span><Clock className="lucide-icon inline-icon" size={16} /> {new Date(inmate.lastPosition.recordedAt).toLocaleTimeString()}</span>
              </div>
            )}
            <div className="list-card__actions" style={{ flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => setPairingInmate(inmate)}
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
              >
                <Smartphone className="lucide-icon inline-icon" size={16} /> Vincular GPS
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => { if (confirm(`¿Eliminar a ${inmate.name}?`)) deleteInmate(inmate.id); }}
              >
                <Trash2 className="lucide-icon inline-icon" size={16} /> Eliminar
              </button>
            </div>
          </div>
        ))
      )}

      {pairingInmate && (() => {
        const QRCodeComponent = QRCode.default || QRCode;
        return (
          <div className="form-overlay" onClick={() => setPairingInmate(null)}>
            <div className="form-modal" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
              <h2 className="form-modal__title"><Smartphone className="lucide-icon inline-icon" size={16} /> Vincular Dispositivo</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '20px' }}>
                Escanea este código QR con el teléfono del reo para empezar a transmitir su ubicación real.
              </p>
              <div style={{ background: 'white', padding: '16px', borderRadius: '12px', display: 'inline-block', marginBottom: '20px' }}>
                <QRCodeComponent 
                  value={`${window.location.protocol}//${window.location.host}/tracker?inmateId=${pairingInmate.id}`} 
                  size={220}
                />
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', wordBreak: 'break-all' }}>
                URL: {`${window.location.protocol}//${window.location.host}/tracker?inmateId=${pairingInmate.id}`}
              </p>
              <div className="form-actions" style={{ justifyContent: 'center' }}>
                <button type="button" className="btn btn-primary" onClick={() => setPairingInmate(null)}>
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      <InmateForm isOpen={showForm} onClose={() => setShowForm(false)} />
    </div>
  );
}
