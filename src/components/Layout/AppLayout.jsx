// ============================================================
// AppLayout — Main layout with navbar, sidebar, and content
// ============================================================

import { useState, useCallback, useEffect, useRef } from 'react';
import Navbar from '../UI/Navbar';
import './AppLayout.css';

export default function AppLayout({ sidebar, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const contentRef = useRef(null);

  const handleToggle = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  // After sidebar animation ends, trigger a resize event so Leaflet recalculates
  useEffect(() => {
    const timer = setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 300); // matches the CSS transition duration
    return () => clearTimeout(timer);
  }, [sidebarOpen]);

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-layout__content" ref={contentRef}>
        {sidebar && (
          <aside
            className={`app-layout__sidebar ${
              !sidebarOpen ? 'app-layout__sidebar--collapsed' : ''
            }`}
          >
            {sidebar}
          </aside>
        )}

        <main className="app-layout__main">
          {/* Toggle button inside main — always visible over the map */}
          {sidebar && (
            <button
              className="sidebar-toggle"
              onClick={handleToggle}
              title={sidebarOpen ? 'Ocultar panel de reportes' : 'Mostrar panel de reportes'}
              id="sidebar-toggle"
            >
              {sidebarOpen ? '◀' : '📋'}
            </button>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
