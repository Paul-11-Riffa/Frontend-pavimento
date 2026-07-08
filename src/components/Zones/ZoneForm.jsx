import { CheckCircle2, Loader, Building } from 'lucide-react';
// ============================================================
// ZoneForm — Modal form to name a new restricted zone
// ============================================================

import { useState } from 'react';
import { useMonitoring } from '../../context/MonitoringContext';
import { useToast } from '../../context/ToastContext';

export default function ZoneForm({ isOpen, onClose, geometry }) {
  const { createZone } = useMonitoring();
  const toast = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Ingrese un nombre para la zona.');
      return;
    }
    try {
      setSaving(true);
      await createZone(geometry, { name: name.trim(), description: description.trim() });
      setName('');
      setDescription('');
      onClose();
    } catch (err) {
      // Check if it's a street validation error
      if (err.data?.error?.streets) {
        const streetNames = err.data.error.streets.map(s => s.name).join(', ');
        toast.error(`El área contiene calles: ${streetNames}. Solo se permiten recintos cerrados.`);
      } else {
        toast.error(err.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="form-overlay" onClick={onClose}>
      <div className="form-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="form-modal__title"><Building className="lucide-icon inline-icon" size={16} /> Nueva Zona Restringida</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="zone-name">Nombre de la zona *</label>
            <input
              id="zone-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Penitenciaría de Palmasola"
              autoFocus
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="zone-desc">Descripción</label>
            <textarea
              id="zone-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción opcional..."
              rows={3}
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-danger" onClick={onClose} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><Loader className="lucide-icon inline-icon" size={16} /> Validando...</> : <><CheckCircle2 className="lucide-icon inline-icon" size={16} /> Crear Zona</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
