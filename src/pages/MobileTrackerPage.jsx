import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import gpsService from '../api/gpsService';
import './MobileTrackerPage.css';

export default function MobileTrackerPage() {
  const [searchParams] = useSearchParams();
  const inmateId = searchParams.get('inmateId');
  
  const [isTracking, setIsTracking] = useState(false);
  const [status, setStatus] = useState('Inactivo');
  const [error, setError] = useState(null);
  const [lastPosition, setLastPosition] = useState(null);
  const watchIdRef = useRef(null);

  useEffect(() => {
    return () => stopTracking();
  }, []);

  const startTracking = () => {
    if (!inmateId) {
      setError('Falta el ID del reo en la URL.');
      return;
    }

    if (!navigator.geolocation) {
      setError('Tu dispositivo no soporta GPS.');
      return;
    }

    setError(null);
    setStatus('Conectando GPS...');
    setIsTracking(true);

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setLastPosition({ lat: latitude, lng: longitude, accuracy });
        setStatus('Transmitiendo');

        try {
          await gpsService.sendPosition(inmateId, latitude, longitude, accuracy);
        } catch (err) {
          console.error('Error enviando GPS:', err);
          setStatus('Error de conexión con el servidor');
        }
      },
      (err) => {
        setIsTracking(false);
        if (err.code === 1) {
          setError('Permiso de ubicación denegado. Por favor, habilítalo en tu navegador.');
        } else {
          setError(`Error GPS: ${err.message}`);
        }
        setStatus('Error de GPS');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const stopTracking = () => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
    setStatus('Inactivo');
  };

  if (!inmateId) {
    return (
      <div className="tracker-container">
        <div className="tracker-card error">
          <h2>Error</h2>
          <p>No se proporcionó un ID de reo válido.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="tracker-container">
      <div className="tracker-card">
        <div className="tracker-header">
          <div className={`status-indicator ${isTracking ? 'tracking' : ''}`}></div>
          <h2>GeoGuard Tracker</h2>
        </div>
        
        <div className="tracker-body">
          <p className="status-text">Estado: <strong>{status}</strong></p>
          
          {error && <div className="error-message">{error}</div>}
          
          {lastPosition && (
            <div className="position-info">
              <p>Lat: {lastPosition.lat.toFixed(6)}</p>
              <p>Lng: {lastPosition.lng.toFixed(6)}</p>
              <p>Precisión: ±{Math.round(lastPosition.accuracy)}m</p>
            </div>
          )}
        </div>

        <div className="tracker-actions">
          {!isTracking ? (
            <button className="btn-track start" onClick={startTracking}>
              ▶ Iniciar Transmisión
            </button>
          ) : (
            <button className="btn-track stop" onClick={stopTracking}>
              ⏹ Detener Transmisión
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
