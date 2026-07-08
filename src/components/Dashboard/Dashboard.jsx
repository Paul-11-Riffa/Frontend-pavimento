import { AlertCircle, CheckCircle2, BarChart2, ClipboardList, X } from 'lucide-react';
// ============================================================
// Dashboard — Stats and overview page
// ============================================================

import { useEffect, useMemo } from 'react';
import { useReports } from '../../context/ReportContext';
import { DAMAGE_LEVELS, REPORT_STATUSES } from '../../utils/constants';
import { hasFeatures } from '../../utils/geoUtils';
import Loader from '../UI/Loader';
import './Dashboard.css';

export default function Dashboard() {
  const { reports, loading, healthStatus, checkHealth, loadReports } = useReports();

  // Load all reports (no bbox filter) for dashboard stats
  useEffect(() => {
    loadReports(); // No bbox = load all
    checkHealth();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Calculate stats
  const stats = useMemo(() => {
    const features = hasFeatures(reports) ? reports.features : [];
    const total = features.length;

    // Count by status
    const byStatus = {};
    REPORT_STATUSES.forEach((s) => (byStatus[s.value] = 0));
    features.forEach((f) => {
      const status = f.properties?.status || 'pendiente';
      byStatus[status] = (byStatus[status] || 0) + 1;
    });

    // Count by damage level
    const byDamage = {};
    DAMAGE_LEVELS.forEach((d) => (byDamage[d.value] = 0));
    features.forEach((f) => {
      const level = f.properties?.damageLevel || 'moderado';
      byDamage[level] = (byDamage[level] || 0) + 1;
    });

    // Total confirmations
    const totalConfirmations = features.reduce(
      (acc, f) => acc + (f.properties?.confirmations || 1),
      0
    );

    // Active reports (not solucionado or rechazado)
    const activeCount = features.filter(
      (f) =>
        f.properties?.status !== 'solucionado' &&
        f.properties?.status !== 'rechazado'
    ).length;

    return { total, byStatus, byDamage, totalConfirmations, activeCount };
  }, [reports]);

  if (loading && !hasFeatures(reports)) {
    return (
      <div className="dashboard" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Loader size={48} message="Cargando datos del dashboard…" />
      </div>
    );
  }

  const isHealthy = healthStatus?.status === 'ok';

  return (
    <div className="dashboard" id="dashboard">
      <div className="dashboard__header">
        <h1 className="dashboard__title"><BarChart2 className="lucide-icon inline-icon" size={16} /> Dashboard</h1>
        <p className="dashboard__subtitle">
          Resumen general del estado de reportes de pavimento
        </p>
      </div>

      {/* Stat cards */}
      <div className="dashboard__stats">
        <div className="stat-card" style={{ animationDelay: '0ms' }}>
          <div className="stat-card__label">Total Reportes</div>
          <div className="stat-card__value" style={{ color: 'var(--color-primary-light)' }}>
            {stats.total}
          </div>
          <div className="stat-card__detail">En toda la base de datos</div>
        </div>

        <div className="stat-card" style={{ animationDelay: '50ms' }}>
          <div className="stat-card__label">Reportes Activos</div>
          <div className="stat-card__value" style={{ color: 'var(--color-warning)' }}>
            {stats.activeCount}
          </div>
          <div className="stat-card__detail">Pendientes, en revisión o reparación</div>
        </div>

        <div className="stat-card" style={{ animationDelay: '100ms' }}>
          <div className="stat-card__label">Confirmaciones</div>
          <div className="stat-card__value" style={{ color: 'var(--color-success)' }}>
            {stats.totalConfirmations}
          </div>
          <div className="stat-card__detail">Total de ciudadanos que confirmaron</div>
        </div>

        <div className="stat-card" style={{ animationDelay: '150ms' }}>
          <div className="stat-card__label">Solucionados</div>
          <div className="stat-card__value" style={{ color: 'var(--color-solucionado)' }}>
            {stats.byStatus.solucionado || 0}
          </div>
          <div className="stat-card__detail">Reportes completados</div>
        </div>
      </div>

      {/* Distribution sections */}
      <div className="dashboard__grid">
        {/* By Status */}
        <div className="dashboard__section">
          <h2 className="dashboard__section-title"><ClipboardList className="lucide-icon inline-icon" size={16} /> Por Estado</h2>
          <div className="distribution">
            {REPORT_STATUSES.map((s) => {
              const count = stats.byStatus[s.value] || 0;
              const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
              return (
                <div key={s.value} className="distribution__item">
                  <div className="distribution__header">
                    <span className="distribution__label">
                      {s.emoji} {s.label}
                    </span>
                    <span className="distribution__count">{count}</span>
                  </div>
                  <div className="distribution__bar">
                    <div
                      className="distribution__fill"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: s.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* By Damage Level */}
        <div className="dashboard__section">
          <h2 className="dashboard__section-title"><AlertCircle className="lucide-icon inline-icon" size={16} /> Por Nivel de Daño</h2>
          <div className="distribution">
            {DAMAGE_LEVELS.map((d) => {
              const count = stats.byDamage[d.value] || 0;
              const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
              return (
                <div key={d.value} className="distribution__item">
                  <div className="distribution__header">
                    <span className="distribution__label">
                      {d.emoji} {d.label}
                    </span>
                    <span className="distribution__count">{count}</span>
                  </div>
                  <div className="distribution__bar">
                    <div
                      className="distribution__fill"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: d.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Health status */}
      <div className="dashboard__section">
        <h2 className="dashboard__section-title">🔗 Estado del Servicio</h2>
        <div className="health-card">
          <div
            className={`health-card__indicator ${
              isHealthy ? 'health-card__indicator--ok' : 'health-card__indicator--error'
            }`}
          >
            {isHealthy ? <><CheckCircle2 className="lucide-icon inline-icon" size={16} /> </> : <><X className="lucide-icon inline-icon" size={16} /> </>}
          </div>
          <div className="health-card__info">
            <p className="health-card__status">
              {isHealthy ? 'Todos los servicios operativos' : 'Servicio con problemas'}
            </p>
            <p className="health-card__detail">
              {healthStatus?.database?.postgis
                ? `PostGIS: ${healthStatus.database.postgis}`
                : 'No se pudo verificar la base de datos'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
