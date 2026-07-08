import { Trash2 } from 'lucide-react';
// ============================================================
// ReportPopup — Popup displayed when clicking a report on the map
// ============================================================

import { useEffect, useState, useCallback } from 'react';
import { Popup, useMap } from 'react-leaflet';
import { useReports } from '../../context/ReportContext';
import { useToast } from '../../context/ToastContext';
import { getGeometryCenter } from '../../utils/geoUtils';
import { formatDate, timeAgo } from '../../utils/formatters';
import { getValidTransitions, getStatus, getDamageLevel } from '../../utils/constants';
import StatusBadge from '../UI/StatusBadge';
import DamageBadge from '../UI/DamageBadge';
import ConfirmDialog from '../UI/ConfirmDialog';

export default function ReportPopup() {
  const map = useMap();
  const {
    selectedReport,
    setSelectedReport,
    confirmReport,
    updateReport,
    deleteReport,
  } = useReports();
  const toast = useToast();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showStatusSelect, setShowStatusSelect] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const report = selectedReport;
  const center = report ? getGeometryCenter(report.geometry) : null;

  // Pan to report when selected
  useEffect(() => {
    if (center) {
      map.panTo(center, { animate: true });
    }
  }, [center, map]);

  const handleConfirm = useCallback(async () => {
    if (!report?.id || isProcessing) return;
    setIsProcessing(true);
    try {
      await confirmReport(report.id);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsProcessing(false);
    }
  }, [report, confirmReport, toast, isProcessing]);

  const handleStatusChange = useCallback(
    async (newStatus) => {
      if (!report?.id || isProcessing) return;
      setIsProcessing(true);
      try {
        await updateReport(report.id, { status: newStatus });
        setShowStatusSelect(false);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setIsProcessing(false);
      }
    },
    [report, updateReport, toast, isProcessing]
  );

  const handleDelete = useCallback(async () => {
    if (!report?.id || isProcessing) return;
    setIsProcessing(true);
    try {
      await deleteReport(report.id);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsProcessing(false);
    }
  }, [report, deleteReport, toast, isProcessing]);

  if (!report || !center) return null;

  const props = report.properties || {};
  const validTransitions = getValidTransitions(props.status);

  const popupStyle = {
    minWidth: 280,
    maxWidth: 340,
  };

  const sectionStyle = {
    padding: '14px 16px',
    borderBottom: '1px solid var(--color-border)',
  };

  const lastSectionStyle = {
    padding: '12px 16px',
  };

  const btnBase = {
    padding: '6px 12px',
    borderRadius: 'var(--radius-sm)',
    fontSize: 'var(--font-size-xs)',
    fontWeight: 'var(--font-weight-semibold)',
    transition: 'all var(--transition-fast)',
    cursor: isProcessing ? 'wait' : 'pointer',
    opacity: isProcessing ? 0.6 : 1,
  };

  return (
    <>
      <Popup position={center} onClose={() => setSelectedReport(null)} {...popupStyle}>
        <div style={{ fontFamily: 'var(--font-family)' }}>
          {/* Header */}
          <div style={sectionStyle}>
            <h3
              style={{
                fontSize: 'var(--font-size-md)',
                fontWeight: 'var(--font-weight-semibold)',
                color: 'var(--color-text)',
                marginBottom: '6px',
              }}
            >
              {props.streetName || 'Sin nombre de calle'}
            </h3>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <StatusBadge status={props.status} />
              <DamageBadge level={props.damageLevel} />
            </div>
          </div>

          {/* Description */}
          {props.description && (
            <div style={sectionStyle}>
              <p
                style={{
                  color: 'var(--color-text-secondary)',
                  fontSize: 'var(--font-size-sm)',
                  lineHeight: 'var(--line-height-relaxed)',
                }}
              >
                {props.description}
              </p>
            </div>
          )}

          {/* Stats */}
          <div
            style={{
              ...sectionStyle,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <span
                style={{
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--color-text-muted)',
                  display: 'block',
                }}
              >
                Confirmaciones
              </span>
              <span
                style={{
                  fontSize: 'var(--font-size-xl)',
                  fontWeight: 'var(--font-weight-bold)',
                  color: 'var(--color-primary-light)',
                }}
              >
                {props.confirmations || 1}
              </span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span
                style={{
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--color-text-muted)',
                  display: 'block',
                }}
              >
                Creado
              </span>
              <span
                style={{
                  fontSize: 'var(--font-size-sm)',
                  color: 'var(--color-text-secondary)',
                }}
                title={formatDate(props.createdAt)}
              >
                {timeAgo(props.createdAt)}
              </span>
            </div>
          </div>

          {/* Status change */}
          {showStatusSelect && validTransitions.length > 0 && (
            <div style={sectionStyle}>
              <p
                style={{
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--color-text-muted)',
                  marginBottom: '8px',
                }}
              >
                Cambiar estado a:
              </p>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {validTransitions.map((s) => {
                  const cfg = getStatus(s);
                  return (
                    <button
                      key={s}
                      style={{
                        ...btnBase,
                        color: cfg.color,
                        background: `${cfg.color}18`,
                        border: `1px solid ${cfg.color}33`,
                      }}
                      onClick={() => handleStatusChange(s)}
                      disabled={isProcessing}
                    >
                      {cfg.emoji} {cfg.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actions */}
          <div
            style={{
              ...lastSectionStyle,
              display: 'flex',
              gap: '6px',
              flexWrap: 'wrap',
            }}
          >
            <button
              style={{
                ...btnBase,
                color: 'var(--color-primary-light)',
                background: 'var(--color-primary-ghost)',
              }}
              onClick={handleConfirm}
              disabled={isProcessing}
              title="Confirmar este reporte (+1)"
            >
              👍 Confirmar
            </button>

            {validTransitions.length > 0 && (
              <button
                style={{
                  ...btnBase,
                  color: 'var(--color-info)',
                  background: 'var(--color-info-bg)',
                }}
                onClick={() => setShowStatusSelect(!showStatusSelect)}
                disabled={isProcessing}
              >
                🔄 Estado
              </button>
            )}

            <button
              style={{
                ...btnBase,
                color: 'var(--color-error)',
                background: 'var(--color-error-bg)',
                marginLeft: 'auto',
              }}
              onClick={() => setShowDeleteConfirm(true)}
              disabled={isProcessing}
            >
              <Trash2 className="lucide-icon inline-icon" size={16} /> Eliminar
            </button>
          </div>
        </div>
      </Popup>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Eliminar reporte"
        message={`¿Deseas eliminar el reporte en "${props.streetName || 'esta ubicación'}"? Esta acción es permanente.`}
        confirmLabel="Eliminar"
      />
    </>
  );
}
