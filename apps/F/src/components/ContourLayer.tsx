/**
 * components/ContourLayer.tsx - Map Contour Lines Overlay
 *
 * Draws concentric contour circles (isolines) on the Leaflet map
 * with numeric labels (e.g., 600, 597, 582). Simulates atmospheric
 * pressure or temperature contour lines for scientific visualization.
 */

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { contourLabels } from '../data/mockData';

interface ContourLayerProps {
  lat: number;
  lon: number;
}

export function ContourLayer({ lat, lon }: ContourLayerProps) {
  const map = useMap();

  useEffect(() => {
    const layers: L.Layer[] = [];
    const baseRadius = 8000;

    contourLabels.forEach((contour) => {
      const radius = baseRadius * contour.radiusFactor;

      const circle = L.circle([lat, lon], {
        radius,
        color: 'rgba(255, 255, 255, 0.25)',
        weight: 1,
        fill: false,
        dashArray: '6,4',
      });
      circle.addTo(map);
      layers.push(circle);

      const labelLat = lat + (radius / 111000) * 0.7;
      const labelLon = lon + (radius / 111000) * 0.7;

      const label = L.marker([labelLat, labelLon], {
        icon: L.divIcon({
          className: 'contour-label',
          html: `<span>${contour.value}</span>`,
          iconSize: [30, 16],
        }),
        interactive: false,
      });
      label.addTo(map);
      layers.push(label);
    });

    return () => {
      layers.forEach((layer) => map.removeLayer(layer));
    };
  }, [map, lat, lon]);

  return null;
}
