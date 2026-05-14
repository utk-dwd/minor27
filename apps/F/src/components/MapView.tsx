import { useEffect, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, useMap, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';
import { UhiGridCell, GridBbox } from '../types';

const TILES = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

function FitBounds({ bbox }: { bbox: GridBbox | null }) {
  const map = useMap();
  useEffect(() => {
    if (!bbox) return;
    map.fitBounds(
      [[bbox.south, bbox.west], [bbox.north, bbox.east]],
      { padding: [20, 20], maxZoom: 18 },
    );
  }, [map, bbox]);
  return null;
}

function hotspotLabel(uhi: number): string {
  if (uhi > 0.7) return 'Hotspot';
  if (uhi > 0.4) return 'Moderate';
  return 'Cool zone';
}

function HeatLayer({ cells, bbox }: { cells: UhiGridCell[]; bbox: GridBbox | null }) {
  const map = useMap();

  const heatData = useMemo(() => {
    if (!cells.length) return [];
    return cells.map((c) => [c.lat, c.lng, c.uhi] as [number, number, number]);
  }, [cells]);

  useEffect(() => {
    if (!heatData.length) return;

    const layer = (L as any).heatLayer(heatData, {
      radius: 30,
      blur: 20,
      minOpacity: 0.4,
      max: 0.85,
      gradient: {
        0.0: '#313695',
        0.3: '#74add1',
        0.5: '#fee090',
        0.7: '#f46d43',
        1.0: '#d73027',
      },
    });
    layer.addTo(map);

    return () => {
      map.removeLayer(layer);
    };
  }, [map, heatData]);

  const cellMarkers = useMemo(() => {
    if (!cells.length) return [];
    return cells.map((c) => ({
      lat: c.lat,
      lng: c.lng,
      temp: c.adjustedTemp,
      uhi: c.uhi,
    }));
  }, [cells]);

  useEffect(() => {
    if (!cellMarkers.length) return;

    const markers = cellMarkers.map((c) => {
      const circle = L.circleMarker([c.lat, c.lng], {
        radius: 12,
        fillOpacity: 0,
        color: 'transparent',
        weight: 0,
        interactive: true,
      });
      circle.bindTooltip(
        `${hotspotLabel(c.uhi)}: ${c.temp}°C`,
        { direction: 'top', offset: [0, -8], opacity: 0.9 },
      );
      return circle;
    });

    const group = L.layerGroup(markers);
    group.addTo(map);

    return () => {
      map.removeLayer(group);
    };
  }, [map, cellMarkers]);

  return null;
}

interface MapViewProps {
  lat: number;
  lng: number;
  cells: UhiGridCell[] | null;
  bbox: GridBbox | null;
}

export default function MapView({ lat, lng, cells, bbox }: MapViewProps) {
  return (
    <MapContainer
      center={[lat, lng]}
      zoom={16}
      className="uhi-map"
      zoomControl={false}
    >
      <TileLayer
        url={TILES}
        subdomains="abcd"
        attribution='&copy; <a href="https://carto.com/">CARTO</a>'
      />
      <FitBounds bbox={bbox} />
      {cells && <HeatLayer cells={cells} bbox={bbox} />}
    </MapContainer>
  );
}
