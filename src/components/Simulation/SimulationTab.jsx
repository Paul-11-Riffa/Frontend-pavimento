// ============================================================
// SimulationTab — GPS Simulator integrated in sidebar
// ============================================================

import { useState, useCallback } from 'react';
import { useMonitoring } from '../../context/MonitoringContext';
import { useToast } from '../../context/ToastContext';
import { AlertTriangle, AlertCircle, CheckCircle2, Circle, Gamepad2, User, Inbox, MapPin, Upload, Loader, Footprints, Lightbulb, BarChart2 } from 'lucide-react';
import './SimulationTab.css';

export default function SimulationTab() {
  const { inmates, zones, sendGpsPosition } = useMonitoring();
  const toast = useToast();
  const [selectedInmate, setSelectedInmate] = useState('');
  const [lastResult, setLastResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const activeInmates = inmates.filter(i => i.status !== 'inactivo');

  // Get selected inmate's zone
  const selectedInmateData = inmates.find(i => i.id === selectedInmate);
  const selectedZone = selectedInmateData?.zoneId
    ? zones?.features?.find(f => f.id === selectedInmateData.zoneId)
    : null;

  // Get zone center coordinates
  const getZoneCenter = useCallback(() => {
    if (!selectedZone) return null;
    const coords = selectedZone.geometry.coordinates[0];
    const lat = coords.reduce((sum, c) => sum + c[1], 0) / coords.length;
    const lng = coords.reduce((sum, c) => sum + c[0], 0) / coords.length;
    return { lat, lng };
  }, [selectedZone]);

  // Send position
  const handleSendPosition = useCallback(async (lat, lng) => {
    if (!selectedInmate) {
      toast.error('Selecciona un reo primero.');
      return;
    }

    setLoading(true);
    try {
      const result = await sendGpsPosition(selectedInmate, lat, lng, 10);
      setLastResult(result);

      if (result.alert) {
        toast.error(
          `¡ALERTA ACTIVA!\n${result.alert.inmateName} se salió de la zona.\nDistancia: ${Math.round(result.alert.distanceMeters)}m`,
          'error',
          5000
        );
      } else if (!result.inside) {
        toast.warning(
          `FUERA de zona\nDistancia: ${Math.round(result.distanceMeters)}m`,
          'warning',
          3000
        );
      } else {
        toast.success('Dentro de zona', 'success', 2000);
      }
    } catch (err) {
      toast.error('Error: ' + err.message);
      setLastResult(null);
    } finally {
      setLoading(false);
    }
  }, [selectedInmate, sendGpsPosition, toast]);

  // Send inside position
  const handleSendInside = useCallback(() => {
    const center = getZoneCenter();
    if (center) {
      handleSendPosition(center.lat, center.lng);
    } else {
      toast.error('El reo no tiene zona asignada.');
    }
  }, [getZoneCenter, handleSendPosition, toast]);

  // Send outside position
  const handleSendOutside = useCallback(() => {
    const center = getZoneCenter();
    if (center) {
      // Move ~500 meters northeast (0.005 degrees ≈ 556 meters)
      handleSendPosition(center.lat + 0.005, center.lng + 0.005);
    } else {
      toast.error('El reo no tiene zona asignada.');
    }
  }, [getZoneCenter, handleSendPosition, toast]);

  // Simulate random walk outside zone
  const handleSimulateWalk = useCallback(async () => {
    const center = getZoneCenter();
    if (!center) {
      toast.error('El reo no tiene zona asignada.');
      return;
    }

    setLoading(true);
    let position = { lat: center.lat, lng: center.lng };

    // Start outside zone
    for (let i = 0; i < 5; i++) {
      position = {
        lat: position.lat + (Math.random() - 0.5) * 0.003,
        lng: position.lng + (Math.random() - 0.5) * 0.003,
      };

      try {
        await new Promise(resolve => setTimeout(resolve, 800));
        const result = await sendGpsPosition(selectedInmate, position.lat, position.lng, 10);
        setLastResult(result);

        if (result.alert) {
          toast.error(
            `¡ALERTA GENERADA EN EL PASO ${i + 1}!`,
            'error',
            3000
          );
          break;
        }
      } catch (err) {
        console.error('Error en simulación:', err);
      }
    }
    setLoading(false);
  }, [selectedInmate, getZoneCenter, sendGpsPosition, toast]);

  return (
    <div className="simulation-tab">
      <div className="simulation__section">
        <h3 className="simulation__title"><Gamepad2 className="lucide-icon inline-icon" size={20} /> Seleccionar Reo</h3>

        <div className="form-group">
          <select
            value={selectedInmate}
            onChange={(e) => {
              setSelectedInmate(e.target.value);
              setLastResult(null);
            }}
            disabled={loading}
            className="simulation__select"
          >
            <option value="">-- Seleccionar reo --</option>
            {activeInmates.map((inmate) => (
              <option key={inmate.id} value={inmate.id}>
                {inmate.name} {inmate.zoneName && ` (${inmate.zoneName})`}
              </option>
            ))}
          </select>
        </div>

        {activeInmates.length === 0 && (
          <div className="simulation__empty">
            <p><Inbox className="lucide-icon inline-icon" size={16} /> No hay reos activos.</p>
            <small>Crea un reo en la pestaña "Reos" primero.</small>
          </div>
        )}
      </div>

      {selectedInmate && selectedZone && (
        <>
          <div className="simulation__section">
            <h3 className="simulation__title"><MapPin className="lucide-icon inline-icon" size={20} /> Información</h3>

            <div className="simulation__info">
              <div className="info-item">
                <span className="info-label">Reo:</span>
                <span className="info-value">{selectedInmateData?.name}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Zona:</span>
                <span className="info-value">{selectedZone.properties.name}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Estado:</span>
                <span className={`info-value ${selectedInmateData?.status === 'fugado' ? 'danger' : 'success'}`}>
                  {selectedInmateData?.status === 'fugado' ? <><AlertTriangle className="lucide-icon inline-icon" size={16} /> Fugado</> : <><CheckCircle2 className="lucide-icon inline-icon" size={16} /> Activo</>}
                </span>
              </div>
            </div>
          </div>

          <div className="simulation__section">
            <h3 className="simulation__title"><Upload className="lucide-icon inline-icon" size={20} /> Enviar Posición</h3>

            <div className="simulation__buttons">
              <button
                className="btn btn-success simulation__btn"
                onClick={handleSendInside}
                disabled={loading}
              >
                <Circle className="lucide-icon inline-icon fill-green-500" size={16} /> DENTRO de zona
              </button>
              <button
                className="btn btn-danger simulation__btn"
                onClick={handleSendOutside}
                disabled={loading}
              >
                <Circle className="lucide-icon inline-icon fill-red-500" size={16} /> FUERA de zona
              </button>
            </div>

            <button
              className="btn btn-primary simulation__btn simulation__btn--full"
              onClick={handleSimulateWalk}
              disabled={loading}
            >
              {loading ? <><Loader className="lucide-icon inline-icon animate-spin" size={16} /> Simulando...</> : <><Footprints className="lucide-icon inline-icon" size={16} /> Simular Caminata</>}
            </button>

            <p className="simulation__hint">
              <Lightbulb className="lucide-icon inline-icon" size={16} /> Haz click en los botones para simular movimiento del reo.
            </p>
          </div>

          {lastResult && (
            <div className="simulation__section">
              <h3 className="simulation__title"><BarChart2 className="lucide-icon inline-icon" size={20} /> Último Resultado</h3>

              <div className={`simulation__result ${lastResult.inside ? 'inside' : 'outside'}`}>
                <div className="result-status">
                  {lastResult.inside ? <><Circle className="lucide-icon inline-icon fill-green-500" size={16} /> DENTRO</> : <><Circle className="lucide-icon inline-icon fill-red-500" size={16} /> FUERA</>}
                </div>

                {!lastResult.inside && (
                  <div className="result-details">
                    <p>
                      <strong>Distancia:</strong> {Math.round(lastResult.distanceMeters)}m
                    </p>
                    {lastResult.alert && (
                      <p style={{ color: '#ef4444', marginTop: 8 }}>
                        <strong><AlertTriangle className="lucide-icon inline-icon" size={16} /> ALERTA GENERADA</strong>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {selectedInmate && !selectedZone && (
        <div className="simulation__empty">
          <p><AlertCircle className="lucide-icon inline-icon" size={16} /> El reo no tiene zona asignada.</p>
          <small>Asigna una zona al reo en la pestaña "Reos".</small>
        </div>
      )}
    </div>
  );
}
