import { Shield } from 'lucide-react';
// ============================================================
// SimulatorPage — GPS Simulator for demo testing
// ============================================================

import { Link } from 'react-router-dom';
import GpsSimulator from '../components/Demo/GpsSimulator';

export default function SimulatorPage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      color: 'var(--text-primary)',
    }}>
      <div style={{
        maxWidth: 500,
        margin: '0 auto',
        padding: '20px',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
          paddingBottom: 16,
          borderBottom: '1px solid var(--border)',
        }}>
          <h1 style={{ fontSize: '1.3rem', margin: 0 }}><Shield className="lucide-icon inline-icon" size={16} /> GeoGuard — Simulador</h1>
          <Link
            to="/"
            style={{
              color: 'var(--accent)',
              textDecoration: 'none',
              fontSize: '0.85rem',
              padding: '8px 16px',
              borderRadius: 8,
              border: '1px solid var(--border)',
            }}
          >
            ← Volver al Mapa
          </Link>
        </div>
        <GpsSimulator />
      </div>
    </div>
  );
}
