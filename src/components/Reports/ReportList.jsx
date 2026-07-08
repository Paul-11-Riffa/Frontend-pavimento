import { ClipboardList, Search } from 'lucide-react';
// ============================================================
// ReportList — Sidebar list of reports with filters
// ============================================================

import { useState, useMemo, useCallback } from 'react';
import { useReports } from '../../context/ReportContext';
import { DAMAGE_LEVELS, REPORT_STATUSES } from '../../utils/constants';
import { hasFeatures, getGeometryCenter } from '../../utils/geoUtils';
import ReportCard from './ReportCard';
import Loader from '../UI/Loader';
import './ReportList.css';

export default function ReportList({ onFlyToReport }) {
  const {
    reports,
    selectedReport,
    setSelectedReport,
    loading,
    filters,
    setFilters,
  } = useReports();

  const [searchQuery, setSearchQuery] = useState('');

  // Filter reports locally by search query
  const filteredFeatures = useMemo(() => {
    if (!hasFeatures(reports)) return [];

    let features = reports.features;

    // Text search (client-side filtering on street name)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      features = features.filter((f) => {
        const name = (f.properties?.streetName || '').toLowerCase();
        const desc = (f.properties?.description || '').toLowerCase();
        return name.includes(q) || desc.includes(q);
      });
    }

    return features;
  }, [reports, searchQuery]);

  const handleFilterChange = useCallback(
    (key, value) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [setFilters]
  );

  const handleCardClick = useCallback(
    (feature) => {
      setSelectedReport(feature);
      if (onFlyToReport) {
        const center = getGeometryCenter(feature.geometry);
        if (center) onFlyToReport(center);
      }
    },
    [setSelectedReport, onFlyToReport]
  );

  const totalCount = reports?.features?.length || 0;

  return (
    <div className="report-list" id="report-list">
      {/* Header with filters */}
      <div className="report-list__header">
        <div className="report-list__title">
          <ClipboardList className="lucide-icon inline-icon" size={16} /> Reportes
          <span className="report-list__count">{totalCount}</span>
        </div>

        <div className="report-list__filters">
          <select
            className="report-list__filter"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            id="filter-status"
          >
            <option value="">Todos los estados</option>
            {REPORT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.emoji} {s.label}
              </option>
            ))}
          </select>

          <select
            className="report-list__filter"
            value={filters.damageLevel}
            onChange={(e) => handleFilterChange('damageLevel', e.target.value)}
            id="filter-damage"
          >
            <option value="">Todos los niveles</option>
            {DAMAGE_LEVELS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.emoji} {d.label}
              </option>
            ))}
          </select>
        </div>

        <div className="report-list__search-wrapper">
          <span className="report-list__search-icon"><Search className="lucide-icon inline-icon" size={16} /> </span>
          <input
            type="text"
            className="report-list__search"
            placeholder="Buscar por calle o descripción…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="search-reports"
          />
        </div>
      </div>

      {/* Items */}
      <div className="report-list__items">
        {loading && filteredFeatures.length === 0 ? (
          <Loader message="Cargando reportes…" />
        ) : filteredFeatures.length === 0 ? (
          <div className="report-list__empty">
            <span className="report-list__empty-icon">🛣️</span>
            <p className="report-list__empty-title">Sin reportes</p>
            <p className="report-list__empty-message">
              {searchQuery
                ? 'No se encontraron reportes con esa búsqueda.'
                : 'No hay reportes en esta zona del mapa. Dibuja un polígono o línea para crear uno.'}
            </p>
          </div>
        ) : (
          filteredFeatures.map((feature) => (
            <ReportCard
              key={feature.id}
              feature={feature}
              isSelected={selectedReport?.id === feature.id}
              onClick={() => handleCardClick(feature)}
            />
          ))
        )}
      </div>
    </div>
  );
}
