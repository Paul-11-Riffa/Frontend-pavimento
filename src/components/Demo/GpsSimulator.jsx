import { Circle, MapPin, Footprints } from 'lucide-react';
// ============================================================
// GpsSimulator — Demo tool to simulate GPS positions
// ============================================================

import { useState, useRef, useCallback, useEffect } from 'react';
import { useMonitoring } from '../../context/MonitoringContext';
import { useToast } from '../../context/ToastContext';
import './GpsSimulator.css';

export default function GpsSimulator() {
  const { inmates, sendGpsPosition, zones } = useMonitoring();
  const toast = useToast();
  const [selectedInmate, setSelectedInmate] = useState('');
  const [mode, setMode] = useState('manual'); // manual | auto | phone
  const [autoRunning, setAutoRunning] = useState(false);
  const [clickPosition, setClickPosition] = useState(null);
  const [lastResult, setLastResult] = useState(null);
  const intervalRef = useRef(null);
  const stepRef = useRef(0);

  const activeInmates = inmates.filter(i => i.status !== 'inactivo');

  // Get the selected inmate's zone center for auto-walk
  const getZoneCenter = useCallback(() => {
    const inmate = inmates.find(i => i.id === selectedInmate);
    if (!inmate?.zoneId) return null;
    const zone = zones?.features?.find(f => f.id === inmate.zoneId);
    if (!zone) return null;
    const coords = zone.geometry.coordinates[0];
    const lat = coords.reduce((sum, c) => sum + c[1], 0) / coords.length;
    const lng = coords.reduce((sum, c) => sum + c[0], 0) / coords.length;
    return { lat, lng };
  }, [selectedInmate, inmates, zones]);

  // Send GPS position manually
  const handleSendPosition = useCallback(async (lat, lng) => {
    if (!selectedInmate) {
      toast.error('Selecciona un reo primero.');
      return;
    }
    try {
      const result = await sendGpsPosition(selectedInmate, lat, lng, 10);
      setLastResult(result);
      if (!result.inside) {
        toast.error(` ¡FUERA DE ZONA! Distancia: ${Math.round(result.distanceMeters)}m`);
      }
    } catch (err) {
      toast.error(err.message);
    }
  }, [selectedInmate, sendGpsPosition, toast]);

  // Auto-walk: gradually move the inmate out of the zone
  const startAutoWalk = useCallback(() => {
    const center = getZoneCenter();
    if (!center) {
      toast.error('El reo no tiene zona asignada.');
      return;
    }

    stepRef.current = 0;
    setAutoRunning(true);

    intervalRef.current = setInterval(() => {
      const step = stepRef.current;
      // Move slightly northeast each step (0.0002 degrees ≈ 22 meters)
      const lat = center.lat + step * 0.0002;
      const lng = center.lng + step * 0.0002;
      handleSendPosition(lat, lng);
      stepRef.current += 1;

      // Stop after 30 steps
      if (step >= 30) {
        clearInterval(intervalRef.current);
        setAutoRunning(false);
        toast.info('Auto-walk completado.');
      }
    }, 3000);
  }, [getZoneCenter, handleSendPosition, toast]);

  const stopAutoWalk = useCallback(() => {
    clearInterval(intervalRef.current);
    setAutoRunning(false);
    stepRef.current = 0;
  }, []);

  // Phone GPS mode
  const startPhoneGps = useCallback(() => {
    if (!navigator.geolocation) {
      toast.error('Geolocalización no disponible en este navegador.');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        handleSendPosition(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        toast.error(`Error GPS: ${err.message}`);
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );

    intervalRef.current = watchId;
    setAutoRunning(true);
  }, [handleSendPosition, toast]);

  const stopPhoneGps = useCallback(() => {
    if (intervalRef.current !== null) {
      navigator.geolocation.clearWatch(intervalRef.current);
    }
    setAutoRunning(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      if (mode === 'phone' && intervalRef.current !== null) {
        navigator.geolocation.clearWatch(intervalRef.current);
      }
    };
  }, [mode]);

  // Listen for map clicks
  useEffect(() => {
    const handleMapClick = (e) => {
      if (mode === 'manual' && e.detail) {
        setClickPosition(e.detail);
        handleSendPosition(e.detail.lat, e.detail.lng);
      }
    };
    window.addEventListener('simulator:mapclick', handleMapClick);
    return () => window.removeEventListener('simulator:mapclick', handleMapClick);
  }, [mode, handleSendPosition]);

  // Send to zone center (inside position)
  const sendInsidePosition = useCallback(() => {
    const center = getZoneCenter();
    if (center) handleSendPosition(center.lat, center.lng);
    else toast.error('No se pudo obtener el centro de la zona.');
  }, [getZoneCenter, handleSendPosition, toast]);

  // Send outside position
  const sendOutsidePosition = useCallback(() => {
    const center = getZoneCenter();
    if (center) handleSendPosition(center.lat + 0.005, center.lng + 0.005);
    else toast.error('No se pudo obtener el centro de la zona.');
  }, [getZoneCenter, handleSendPosition, toast]);

  return (
    <div className="gps-simulator">
      <div className="simulator-header">
        <h3>📡 Simulador GPS</h3>
        <p className="simulator-subtitle">Herramienta de demo para simular posiciones GPS</p>
      </div>

      <div className="form-group">
        <label>Reo a simular</label>
        <select value={selectedInmate} onChange={(e) => setSelectedInmate(e.target.value)}>
          <option value="">Seleccionar reo...</option>
          {activeInmates.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name} — {i.zoneName || 'Sin zona'}
            </option>
          ))}
        </select>
      </div>

      {selectedInmate && (
        <>
          <div className="simulator-modes">
            <button
              className={`simulator-mode-btn ${mode === 'manual' ? 'active' : ''}`}
              onClick={() => setMode('manual')}
            >
              <MapPin className="lucide-icon inline-icon" size={16} /> Manual
            </button>
            <button
              className={`simulator-mode-btn ${mode === 'auto' ? 'active' : ''}`}
              onClick={() => setMode('auto')}
            >
              <Footprints className="lucide-icon inline-icon" size={16} /> Auto-Walk
            </button>
            <button
              className={`simulator-mode-btn ${mode === 'phone' ? 'active' : ''}`}
              onClick={() => setMode('phone')}
            >
              📱 Mi Teléfono
            </button>
          </div>

          {mode === 'manual' && (
            <div className="simulator-actions">
              <button className="btn btn-success" onClick={sendInsidePosition}>
                <Circle className="lucide-icon inline-icon" size={16} /> Enviar DENTRO de zona
              </button>
              <button className="btn btn-danger" onClick={sendOutsidePosition}>
                <Circle className="lucide-icon inline-icon" size={16} /> Enviar FUERA de zona
              </button>
            </div>
          )}

          {mode === 'auto' && (
            <div className="simulator-actions">
              {!autoRunning ? (
                <button className="btn btn-warning" onClick={startAutoWalk}>
                  <Footprints className="lucide-icon inline-icon" size={16} /> Iniciar Auto-Walk (sale de la zona gradualmente)
                </button>
              ) : (
                <button className="btn btn-danger" onClick={stopAutoWalk}>
                  ⏹️ Detener Auto-Walk
                </button>
              )}
              <p style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: 8 }}>
                Envía posiciones cada 3s, alejándose del centro de la zona.
              </p>
            </div>
          )}

          {mode === 'phone' && (
            <div className="simulator-actions">
              {!autoRunning ? (
                <button className="btn btn-primary" onClick={startPhoneGps}>
                  📱 Usar GPS de mi teléfono
                </button>
              ) : (
                <button className="btn btn-danger" onClick={stopPhoneGps}>
                  ⏹️ Detener GPS
                </button>
              )}
              <p style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: 8 }}>
                Usa la geolocalización real de este dispositivo.
              </p>
            </div>
          )}

          {lastResult && (
            <div className={`simulator-result ${lastResult.inside ? 'inside' : 'outside'}`}>
              <span>{lastResult.inside ? <><Circle className="lucide-icon inline-icon" size={16} /> DENTRO</> : <><Circle className="lucide-icon inline-icon" size={16} /> FUERA</>}</span>
              {!lastResult.inside && (
                <span> — {Math.round(lastResult.distanceMeters)}m de distancia</span>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
