// ============================================================
// MapPage — Main monitoring page with map + sidebar
// ============================================================

import { useState, useCallback } from 'react';
import Sidebar from '../components/Layout/Sidebar';
import MapView from '../components/Map/MapView';
import ZoneForm from '../components/Zones/ZoneForm';
import '../components/Layout/Sidebar.css';

export default function MapPage() {
  const [showZoneForm, setShowZoneForm] = useState(false);
  const [drawnGeometry, setDrawnGeometry] = useState(null);

  const handleGeometryCreated = useCallback((geometry) => {
    setDrawnGeometry(geometry);
    setShowZoneForm(true);
  }, []);

  const handleFormClose = useCallback(() => {
    setShowZoneForm(false);
    setDrawnGeometry(null);
  }, []);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <div style={{
        width: isSidebarOpen ? '420px' : '0px',
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden',
        flexShrink: 0
      }}>
        <Sidebar />
      </div>
      <div style={{ flex: 1, position: 'relative' }}>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            zIndex: 1000,
            background: 'var(--bg-glass-heavy)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border-accent)',
            color: 'var(--text-bright)',
            padding: '10px 16px',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-md)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 600,
            fontSize: '0.85rem',
            transition: 'all 0.2s ease'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = 'rgba(99, 102, 241, 0.2)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'var(--bg-glass-heavy)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          {isSidebarOpen ? '◀ Ocultar Panel' : '▶ Mostrar Panel'}
        </button>
        <MapView onGeometryCreated={handleGeometryCreated} />
      </div>

      <ZoneForm
        isOpen={showZoneForm}
        onClose={handleFormClose}
        geometry={drawnGeometry}
      />
    </div>
  );
}
