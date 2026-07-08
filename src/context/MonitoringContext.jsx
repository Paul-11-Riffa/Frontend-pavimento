// ============================================================
// Monitoring Context — Global state for the entire monitoring system
// Combines zones, inmates, GPS positions, and alerts in one provider.
// ============================================================

import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import zoneService from '../api/zoneService';
import inmateService from '../api/inmateService';
import gpsService from '../api/gpsService';
import alertService from '../api/alertService';
import useWebSocket from '../hooks/useWebSocket';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

const MonitoringContext = createContext(null);

// Alarm sound using Web Audio API
function playAlarmSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.frequency.value = 880;
    oscillator.type = 'square';
    gain.gain.value = 0.3;
    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
    oscillator.stop(ctx.currentTime + 0.8);
    // Second beep
    setTimeout(() => {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.frequency.value = 1200;
      osc2.type = 'square';
      gain2.gain.value = 0.3;
      osc2.start();
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      osc2.stop(ctx.currentTime + 0.6);
    }, 300);
  } catch {
    // Web Audio not available
  }
}

export function MonitoringProvider({ children }) {
  const toast = useToast();
  const { token } = useAuth();

  // ─── State ────────────────────────────────────────────────────────────────
  const [zones, setZones] = useState({ type: 'FeatureCollection', features: [] });
  const [inmates, setInmates] = useState([]);
  const [positions, setPositions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [alertStats, setAlertStats] = useState({ activa: 0, reconocida: 0, resuelta: 0, total: 0 });
  const [loading, setLoading] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);

  // Track new alerts for notification popup
  const [latestAlert, setLatestAlert] = useState(null);

  // ─── WebSocket Handlers ──────────────────────────────────────────────────
  const handlePositionUpdate = useCallback((data) => {
    setPositions((prev) => {
      const idx = prev.findIndex((p) => p.inmateId === data.inmateId);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], ...data };
        return updated;
      }
      return [...prev, data];
    });
  }, []);

  const handleNewAlert = useCallback((alert) => {
    setAlerts((prev) => [alert, ...prev]);
    setAlertStats((prev) => ({ ...prev, activa: prev.activa + 1, total: prev.total + 1 }));
    setLatestAlert(alert);
    playAlarmSound();
    toast.error(`🚨 ALERTA: ${alert.inmateName} salió de ${alert.zoneName}! Distancia: ${Math.round(alert.distanceMeters)}m`);
  }, [toast]);

  const handleAlertUpdate = useCallback((updated) => {
    setAlerts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    loadAlertStats();
  }, []);

  const { connected } = useWebSocket(token, {
    onPositionUpdate: handlePositionUpdate,
    onNewAlert: handleNewAlert,
    onAlertUpdate: handleAlertUpdate,
  });

  useEffect(() => {
    setWsConnected(connected);
  }, [connected]);

  // ─── Zone Actions ────────────────────────────────────────────────────────
  const loadZones = useCallback(async () => {
    try {
      const data = await zoneService.getZones();
      setZones(data);
    } catch (err) {
      console.error('Error loading zones:', err);
    }
  }, []);

  const createZone = useCallback(async (geometry, properties) => {
    const feature = { type: 'Feature', geometry, properties };
    const result = await zoneService.createZone(feature);
    toast.success(`Zona "${properties.name}" creada exitosamente.`);
    await loadZones();
    return result;
  }, [loadZones, toast]);

  const deleteZone = useCallback(async (id) => {
    await zoneService.deleteZone(id);
    toast.success('Zona eliminada.');
    await loadZones();
  }, [loadZones, toast]);

  // ─── Inmate Actions ──────────────────────────────────────────────────────
  const loadInmates = useCallback(async () => {
    try {
      const data = await inmateService.getInmates();
      setInmates(data);
    } catch (err) {
      console.error('Error loading inmates:', err);
    }
  }, []);

  const createInmate = useCallback(async (data) => {
    const result = await inmateService.createInmate(data);
    toast.success(`Reo "${data.name}" registrado.`);
    await loadInmates();
    await loadZones();
    return result;
  }, [loadInmates, loadZones, toast]);

  const deleteInmate = useCallback(async (id) => {
    await inmateService.deleteInmate(id);
    toast.success('Reo eliminado.');
    await loadInmates();
    await loadZones();
  }, [loadInmates, loadZones, toast]);

  // ─── GPS Actions ─────────────────────────────────────────────────────────
  const loadPositions = useCallback(async () => {
    try {
      const data = await gpsService.getLatestPositions();
      setPositions(data);
    } catch (err) {
      console.error('Error loading positions:', err);
    }
  }, []);

  const sendGpsPosition = useCallback(async (inmateId, lat, lng, accuracy) => {
    return await gpsService.sendPosition(inmateId, lat, lng, accuracy);
  }, []);

  // ─── Alert Actions ───────────────────────────────────────────────────────
  const loadAlerts = useCallback(async (filters) => {
    try {
      const data = await alertService.getAlerts(filters);
      setAlerts(data);
    } catch (err) {
      console.error('Error loading alerts:', err);
    }
  }, []);

  const loadAlertStats = useCallback(async () => {
    try {
      const data = await alertService.getStats();
      setAlertStats(data);
    } catch (err) {
      console.error('Error loading alert stats:', err);
    }
  }, []);

  const acknowledgeAlert = useCallback(async (id) => {
    const result = await alertService.acknowledgeAlert(id);
    toast.info('Alerta reconocida.');
    await loadAlertStats();
    return result;
  }, [toast, loadAlertStats]);

  const resolveAlert = useCallback(async (id) => {
    const result = await alertService.resolveAlert(id);
    toast.success('Alerta resuelta.');
    await loadAlertStats();
    return result;
  }, [toast, loadAlertStats]);

  const dismissLatestAlert = useCallback(() => {
    setLatestAlert(null);
  }, []);

  // ─── Initial Load ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!token) return;
    
    setLoading(true);
    Promise.all([loadZones(), loadInmates(), loadPositions(), loadAlerts(), loadAlertStats()])
      .finally(() => setLoading(false));
  }, [loadZones, loadInmates, loadPositions, loadAlerts, loadAlertStats, token]);

  // ─── Periodic position refresh ───────────────────────────────────────────
  useEffect(() => {
    if (!token) return;
    
    const interval = setInterval(loadPositions, 10000);
    return () => clearInterval(interval);
  }, [loadPositions, token]);

  const value = {
    // State
    zones, inmates, positions, alerts, alertStats,
    loading, wsConnected, latestAlert,
    // Zone actions
    loadZones, createZone, deleteZone,
    // Inmate actions
    loadInmates, createInmate, deleteInmate,
    // GPS actions
    loadPositions, sendGpsPosition,
    // Alert actions
    loadAlerts, loadAlertStats, acknowledgeAlert, resolveAlert, dismissLatestAlert,
  };

  return (
    <MonitoringContext.Provider value={value}>{children}</MonitoringContext.Provider>
  );
}

export function useMonitoring() {
  const ctx = useContext(MonitoringContext);
  if (!ctx) throw new Error('useMonitoring must be used within a MonitoringProvider');
  return ctx;
}

export default MonitoringContext;
