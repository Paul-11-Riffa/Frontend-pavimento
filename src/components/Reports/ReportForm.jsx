import { FileText } from 'lucide-react';
// ============================================================
// ReportForm — Form to create a new report from drawn geometry
// ============================================================

import { useState } from 'react';
import { useReports } from '../../context/ReportContext';
import { useToast } from '../../context/ToastContext';
import { DAMAGE_LEVELS } from '../../utils/constants';
import { getGeometryLabel } from '../../utils/geoUtils';
import Modal from '../UI/Modal';
import './ReportForm.css';

export default function ReportForm({ isOpen, onClose, geometry }) {
  const { createReport } = useReports();
  const toast = useToast();

  const [streetName, setStreetName] = useState('');
  const [description, setDescription] = useState('');
  const [damageLevel, setDamageLevel] = useState('moderado');
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setStreetName('');
    setDescription('');
    setDamageLevel('moderado');
    setSubmitting(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!geometry || submitting) return;

    setSubmitting(true);
    try {
      await createReport(geometry, { streetName, description, damageLevel });
      resetForm();
      onClose();
    } catch (err) {
      toast.error(err.message || 'Error al crear el reporte.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const geometryLabel = geometry ? getGeometryLabel(geometry) : '';
  const coordCount = geometry
    ? geometry.type === 'Polygon'
      ? geometry.coordinates[0]?.length || 0
      : geometry.coordinates?.length || 0
    : 0;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={<><FileText className="lucide-icon inline-icon" size={16} /> Nuevo Reporte de Pavimento</>}>
      <form className="report-form" onSubmit={handleSubmit} id="report-form">
        {/* Geometry preview */}
        {geometry && (
          <div className="report-form__geometry-preview">
            <span className="report-form__geometry-icon">
              {geometry.type === 'Polygon' ? '⬡' : '📏'}
            </span>
            <span>
              {geometryLabel} con {coordCount} puntos
            </span>
          </div>
        )}

        {/* Street name */}
        <div className="report-form__group">
          <label className="report-form__label" htmlFor="streetName">
            Nombre de la calle
          </label>
          <input
            type="text"
            id="streetName"
            className="report-form__input"
            placeholder="Ej: Av. Principal, Calle 5ta"
            value={streetName}
            onChange={(e) => setStreetName(e.target.value)}
            autoFocus
          />
        </div>

        {/* Description */}
        <div className="report-form__group">
          <label className="report-form__label" htmlFor="description">
            Descripción del daño
          </label>
          <textarea
            id="description"
            className="report-form__textarea"
            placeholder="Describe el tipo de daño, su extensión, si afecta el tránsito…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>

        {/* Damage level */}
        <div className="report-form__group">
          <label className="report-form__label" htmlFor="damageLevel">
            Nivel de daño
          </label>
          <select
            id="damageLevel"
            className="report-form__select"
            value={damageLevel}
            onChange={(e) => setDamageLevel(e.target.value)}
          >
            {DAMAGE_LEVELS.map((level) => (
              <option key={level.value} value={level.value}>
                {level.emoji} {level.label} — {level.description}
              </option>
            ))}
          </select>
        </div>

        {/* Actions */}
        <div className="report-form__actions">
          <button
            type="button"
            className="report-form__btn report-form__btn--secondary"
            onClick={handleClose}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="report-form__btn report-form__btn--primary"
            disabled={submitting || !geometry}
          >
            {submitting ? 'Enviando…' : '🚀 Crear Reporte'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
