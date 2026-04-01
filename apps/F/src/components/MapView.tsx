/**
 * components/MapView.tsx - Central Map Display
 *
 * Renders a dark-themed Leaflet map (CartoDB Dark Matter tiles)
 * with smooth flyTo transitions when location changes. Hosts
 * HeatmapLayer and ContourLayer overlays. The Re-center button
 * is positioned outside MapContainer for reliable click handling.
 */

import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { HeatmapLayer } from './HeatmapLayer';
import { ContourLayer } from './ContourLayer';
import { HeatmapPoint } from '../types';
import { useEffect } from 'react';

interface MapViewProps {
  lat: number;
  lon: number;
  heatmapPoints: HeatmapPoint[];
  onMapClick: (lat: number, lon: number) => void;
  onRecenter: () => void;
}

function MapFlyTo({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap();

  useEffect(() => {
    map.flyTo([lat, lon], 12, { duration: 1.5, easeLinearity: 0.25 });
  }, [lat, lon, map]);

  return null;
}

function ClickHandler({ onClick }: { onClick: (lat: number, lon: number) => void }) {
  const map = useMap();

  useEffect(() => {
    function handle(e: L.LeafletMouseEvent) {
      onClick(e.latlng.lat, e.latlng.lng);
    }
    map.on('click', handle);
    return () => {
      map.off('click', handle);
    };
  }, [map, onClick]);

  return null;
}

export function MapView({ lat, lon, heatmapPoints, onMapClick, onRecenter }: MapViewProps) {
  return (
    <div className="map-wrapper">
      <MapContainer
        center={[lat, lon]}
        zoom={12}
        className="map-container"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <MapFlyTo lat={lat} lon={lon} />
        <ClickHandler onClick={onMapClick} />
        <HeatmapLayer points={heatmapPoints} />
        <ContourLayer lat={lat} lon={lon} />
      </MapContainer>

      <button className="recenter-btn" onClick={onRecenter}>
        Re-center
      </button>
    </div>
  );
}
