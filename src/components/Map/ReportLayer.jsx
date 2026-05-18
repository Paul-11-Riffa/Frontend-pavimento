// ============================================================
// ReportLayer — Renders reports as a styled GeoJSON layer
// ============================================================

import { useCallback } from 'react';
import { GeoJSON, useMap } from 'react-leaflet';
import { useReports } from '../../context/ReportContext';
import { getDamageColor } from '../../utils/constants';
import { hasFeatures } from '../../utils/geoUtils';
import ReportPopup from './ReportPopup';

export default function ReportLayer() {
  const { reports, setSelectedReport } = useReports();
  const map = useMap();

  /**
   * Style each feature based on its damageLevel and confirmations.
   */
  const getFeatureStyle = useCallback((feature) => {
    const damageLevel = feature.properties?.damageLevel || 'moderado';
    const confirmations = feature.properties?.confirmations || 1;
    const color = getDamageColor(damageLevel);

    // More confirmations = more opaque (0.2 base + 0.1 per confirmation, max 0.7)
    const fillOpacity = Math.min(0.2 + confirmations * 0.1, 0.7);

    return {
      color,
      weight: 3,
      opacity: 0.9,
      fillColor: color,
      fillOpacity,
      dashArray: feature.properties?.status === 'solucionado' ? '8 4' : null,
    };
  }, []);

  /**
   * Bind popup and click events to each feature layer.
   */
  const onEachFeature = useCallback(
    (feature, layer) => {
      layer.on('click', () => {
        setSelectedReport(feature);
      });

      // Hover effects
      layer.on('mouseover', () => {
        layer.setStyle({
          weight: 5,
          opacity: 1,
          fillOpacity: Math.min(
            (feature.properties?.confirmations || 1) * 0.15 + 0.3,
            0.85
          ),
        });
      });

      layer.on('mouseout', () => {
        layer.setStyle(getFeatureStyle(feature));
      });
    },
    [setSelectedReport, getFeatureStyle]
  );

  if (!hasFeatures(reports)) return null;

  return (
    <>
      <GeoJSON
        key={JSON.stringify(reports)}
        data={reports}
        style={getFeatureStyle}
        onEachFeature={onEachFeature}
      />
      <ReportPopup />
    </>
  );
}
