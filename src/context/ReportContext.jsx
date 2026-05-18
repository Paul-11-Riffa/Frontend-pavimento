// ============================================================
// Report Context — Global state for reports
// ============================================================

import { createContext, useContext, useState, useCallback, useRef } from 'react';
import reportService from '../api/reportService';
import { emptyFeatureCollection } from '../utils/geoUtils';
import { useToast } from './ToastContext';

const ReportContext = createContext(null);

export function ReportProvider({ children }) {
  const toast = useToast();

  // State
  const [reports, setReports] = useState(emptyFeatureCollection());
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ status: '', damageLevel: '' });
  const [healthStatus, setHealthStatus] = useState(null);

  // Track current bbox for refreshing
  const currentBboxRef = useRef(null);

  // ---- Actions ----

  /**
   * Load reports from the API with optional bbox and active filters.
   */
  const loadReports = useCallback(
    async (bbox) => {
      try {
        setLoading(true);
        if (bbox) currentBboxRef.current = bbox;

        const data = await reportService.getReports({
          bbox: bbox || currentBboxRef.current,
          status: filters.status || undefined,
          damageLevel: filters.damageLevel || undefined,
        });

        setReports(data);
      } catch (err) {
        console.error('Error loading reports:', err);
        // Don't toast on every map move error, just log it
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  /**
   * Refresh reports using the last known bbox.
   */
  const refreshReports = useCallback(() => {
    return loadReports(currentBboxRef.current);
  }, [loadReports]);

  /**
   * Create a new report from a drawn geometry.
   */
  const createReport = useCallback(
    async (geometry, properties) => {
      const feature = {
        type: 'Feature',
        geometry,
        properties: {
          streetName: properties.streetName || '',
          description: properties.description || '',
          damageLevel: properties.damageLevel || 'moderado',
        },
      };

      const result = await reportService.createReport(feature);

      if (result.merged) {
        toast.info(
          `Reporte ya existente en esta zona. Confirmaciones: ${result.data.properties.confirmations}`
        );
      } else if (result.created) {
        toast.success('¡Reporte creado exitosamente!');
      }

      await refreshReports();
      return result;
    },
    [refreshReports, toast]
  );

  /**
   * Update a report's status or damage level.
   */
  const updateReport = useCallback(
    async (id, updates) => {
      const data = await reportService.updateReport(id, updates);
      toast.success('Reporte actualizado correctamente.');
      await refreshReports();

      // Update selected report if it's the one being edited
      if (selectedReport?.id === id) {
        setSelectedReport(data);
      }

      return data;
    },
    [refreshReports, selectedReport, toast]
  );

  /**
   * Confirm an existing report (+1 confirmation).
   */
  const confirmReport = useCallback(
    async (id) => {
      const data = await reportService.confirmReport(id);
      toast.success(
        `¡Confirmación registrada! Total: ${data.properties.confirmations}`
      );
      await refreshReports();

      if (selectedReport?.id === id) {
        setSelectedReport(data);
      }

      return data;
    },
    [refreshReports, selectedReport, toast]
  );

  /**
   * Delete a report.
   */
  const deleteReport = useCallback(
    async (id) => {
      await reportService.deleteReport(id);
      toast.success('Reporte eliminado.');
      await refreshReports();

      if (selectedReport?.id === id) {
        setSelectedReport(null);
      }
    },
    [refreshReports, selectedReport, toast]
  );

  /**
   * Check backend health.
   */
  const checkHealth = useCallback(async () => {
    try {
      const data = await reportService.checkHealth();
      setHealthStatus(data);
      return data;
    } catch {
      setHealthStatus({ status: 'error' });
      return null;
    }
  }, []);

  const value = {
    // State
    reports,
    selectedReport,
    loading,
    filters,
    healthStatus,

    // Actions
    setSelectedReport,
    setFilters,
    loadReports,
    refreshReports,
    createReport,
    updateReport,
    confirmReport,
    deleteReport,
    checkHealth,
  };

  return (
    <ReportContext.Provider value={value}>{children}</ReportContext.Provider>
  );
}

export function useReports() {
  const ctx = useContext(ReportContext);
  if (!ctx) throw new Error('useReports must be used within a ReportProvider');
  return ctx;
}

export default ReportContext;
