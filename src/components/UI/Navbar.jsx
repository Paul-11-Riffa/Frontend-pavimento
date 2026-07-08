// ============================================================
// Navbar — Top navigation bar with health indicator
// ============================================================

import { NavLink } from 'react-router-dom';
import { useEffect } from 'react';
import { Map, BarChart2 } from 'lucide-react';
import { useReports } from '../../context/ReportContext';
import './Navbar.css';

export default function Navbar() {
  const { healthStatus, checkHealth } = useReports();

  useEffect(() => {
    checkHealth();
    // Re-check every 60 seconds
    const interval = setInterval(checkHealth, 60000);
    return () => clearInterval(interval);
  }, [checkHealth]);

  const isOk = healthStatus?.status === 'ok';
  const isDegraded = healthStatus?.status === 'degraded';
  const healthDotClass = isOk
    ? 'navbar__health-dot--ok'
    : healthStatus
    ? 'navbar__health-dot--error'
    : 'navbar__health-dot--loading';

  const healthLabel = isOk
    ? 'Conectado'
    : isDegraded
    ? 'BD desconectada'
    : healthStatus
    ? 'Sin conexión'
    : 'Verificando…';

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar__brand">
        <span className="navbar__logo"><Map size={28} className="lucide-icon text-accent" /></span>
        <span className="navbar__title">
          Pavimento GIS
          <span className="navbar__subtitle">Sistema de Reportes</span>
        </span>
      </div>

      <div className="navbar__nav">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `navbar__link ${isActive ? 'navbar__link--active' : ''}`
          }
          id="nav-map"
        >
          <Map className="lucide-icon inline-icon" size={18} /> Mapa
        </NavLink>
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `navbar__link ${isActive ? 'navbar__link--active' : ''}`
          }
          id="nav-dashboard"
        >
          <BarChart2 className="lucide-icon inline-icon" size={18} /> Dashboard
        </NavLink>
      </div>

      <div className="navbar__right">
        <div className="navbar__health" title={healthLabel}>
          <span className={`navbar__health-dot ${healthDotClass}`} />
          <span>{healthLabel}</span>
        </div>
      </div>
    </nav>
  );
}
