// ============================================================
// MapPage — Page component combining map + sidebar
// ============================================================

import { useState, useCallback, useRef } from 'react';
import AppLayout from '../components/Layout/AppLayout';
import MapView from '../components/Map/MapView';
import ReportList from '../components/Reports/ReportList';
import ReportForm from '../components/Reports/ReportForm';

export default function MapPage() {
  const [showForm, setShowForm] = useState(false);
  const [drawnGeometry, setDrawnGeometry] = useState(null);
  const mapRef = useRef(null);

  const handleGeometryCreated = useCallback((geometry) => {
    setDrawnGeometry(geometry);
    setShowForm(true);
  }, []);

  const handleFormClose = useCallback(() => {
    setShowForm(false);
    setDrawnGeometry(null);
  }, []);

  const handleFlyToReport = useCallback((center) => {
    // This would require access to the map instance
    // For now, the popup handles panning via useMap
  }, []);

  return (
    <AppLayout sidebar={<ReportList onFlyToReport={handleFlyToReport} />}>
      <MapView ref={mapRef} onGeometryCreated={handleGeometryCreated} />

      <ReportForm
        isOpen={showForm}
        onClose={handleFormClose}
        geometry={drawnGeometry}
      />
    </AppLayout>
  );
}
