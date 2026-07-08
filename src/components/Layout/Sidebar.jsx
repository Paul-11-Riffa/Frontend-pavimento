import { AlertTriangle, Gamepad2, User, Shield, Building } from 'lucide-react';
// ============================================================
// Sidebar — Main sidebar with tabs for Zones, Inmates, Alerts
// ============================================================

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMonitoring } from '../../context/MonitoringContext';
import { useAuth } from '../../context/AuthContext';
import ZoneList from '../Zones/ZoneList';
import InmateList from '../Inmates/InmateList';
import AlertPanel from '../Alerts/AlertPanel';
import SimulationTab from '../Simulation/SimulationTab';
import './Sidebar.css';

const TABS = [
  { id: 'zones', label: 'Zonas', icon: <Building className="lucide-icon inline-icon" size={16} /> },
  { id: 'inmates', label: 'Reos', icon: <User className="lucide-icon inline-icon" size={16} /> },
  { id: 'alerts', label: 'Alertas', icon: <AlertTriangle className="lucide-icon inline-icon" size={16} /> },
  { id: 'simulation', label: 'Simulación', icon: <Gamepad2 className="lucide-icon inline-icon" size={16} /> },
];

export default function Sidebar() {
  const [activeTab, setActiveTab] = useState('zones');
  const { alertStats, wsConnected } = useMonitoring();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="sidebar" id="sidebar" style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="sidebar__header">
        <h1 className="sidebar__title">
          <span className="sidebar__logo"><Shield className="lucide-icon inline-icon" size={16} /> </span>
          GeoGuard
        </h1>
        <div className={`sidebar__ws-status ${wsConnected ? 'connected' : 'disconnected'}`}>
          <span className="ws-dot" />
          {wsConnected ? 'En vivo' : 'Desconectado'}
        </div>
      </div>

      <nav className="sidebar__tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`sidebar__tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
            {tab.id === 'alerts' && alertStats.activa > 0 && (
              <span className="tab-badge">{alertStats.activa}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar__content">
        {activeTab === 'zones' && <ZoneList />}
        {activeTab === 'inmates' && <InmateList />}
        {activeTab === 'alerts' && <AlertPanel />}
        {activeTab === 'simulation' && <SimulationTab />}
      </div>

      <div className="sidebar__footer" style={{ padding: '16px', borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <span style={{ display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>Oficial a cargo</span>
            <strong style={{ color: 'var(--text-bright)' }}>{user?.username || 'Oficial'}</strong>
          </div>
          <button 
            onClick={handleLogout}
            style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              color: 'var(--danger)', 
              border: '1px solid rgba(239, 68, 68, 0.2)', 
              padding: '6px 12px', 
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              fontSize: '0.8rem',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
          >
            Salir
          </button>
        </div>
      </div>
    </div>
  );
}
