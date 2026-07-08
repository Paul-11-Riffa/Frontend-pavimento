import { AlertCircle, CheckCircle2, User, Loader, Building } from 'lucide-react';
// ============================================================
// InmateForm — Modal form to register a new inmate
// ============================================================

import { useState } from 'react';
import { useMonitoring } from '../../context/MonitoringContext';
import { useToast } from '../../context/ToastContext';

export default function InmateForm({ isOpen, onClose }) {
  const { createInmate, zones } = useMonitoring();
  const toast = useToast();
  const [name, setName] = useState('');
  const [identification, setIdentification] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [saving, setSaving] = useState(false);

  const activeZones = (zones?.features || []).filter(z => z.properties.status === 'activa');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !identification.trim()) {
      toast.error('Nombre e identificación son obligatorios.');
      return;
    }
    if (!zoneId) {
      toast.error('Seleccione una zona restringida.');
      return;
    }
    try {
      setSaving(true);
      await createInmate({
        name: name.trim(),
        identification: identification.trim(),
        zoneId,
        deviceId: `phone-${identification.trim()}`,
      });
      setName('');
      setIdentification('');
      setZoneId('');
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="form-overlay" onClick={onClose}>
      <div className="form-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="form-modal__title"><User className="lucide-icon inline-icon" size={16} /> Registrar Nuevo Reo</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="inmate-name">Nombre completo *</label>
            <input
              id="inmate-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre del reo"
              autoFocus
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="inmate-id">Identificación (CI) *</label>
            <input
              id="inmate-id"
              type="text"
              value={identification}
              onChange={(e) => setIdentification(e.target.value)}
              placeholder="Número de CI"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="inmate-zone">Zona restringida *</label>
            <select
              id="inmate-zone"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              required
            >
              <option value="">Seleccionar zona...</option>
              {activeZones.map((z) => (
                <option key={z.id} value={z.id}>
                  <Building className="lucide-icon inline-icon" size={16} /> {z.properties.name}
                </option>
              ))}
            </select>
            {activeZones.length === 0 && (
              <p style={{ color: '#f87171', fontSize: '0.75rem', marginTop: 4 }}>
                <AlertCircle className="lucide-icon inline-icon" size={16} /> No hay zonas activas. Crea una zona primero.
              </p>
            )}
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-danger" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving || activeZones.length === 0}>
              {saving ? <><Loader className="lucide-icon inline-icon" size={16} /> Guardando...</> : <><CheckCircle2 className="lucide-icon inline-icon" size={16} /> Registrar</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
