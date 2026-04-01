/**
 * components/PageUrgencyList.tsx - Urgency List Page View
 *
 * Displays heatmap data points sorted by temperature (highest first)
 * as an urgency-ranked list. Each item shows coordinates, temperature,
 * intensity, and a severity badge. Animates rows with GSAP stagger.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { HeatmapPoint } from '../types';
import { LoadingSpinner } from './LoadingSpinner';

interface PageUrgencyListProps {
  heatmapPoints: HeatmapPoint[];
  loading: boolean;
  localityName: string;
}

function getSeverityLabel(temp: number): { label: string; cls: string } {
  if (temp >= 45) return { label: 'EXTREME', cls: 'badge--extreme' };
  if (temp >= 38) return { label: 'HIGH', cls: 'badge--high' };
  if (temp >= 30) return { label: 'MODERATE', cls: 'badge--moderate' };
  return { label: 'LOW', cls: 'badge--low' };
}

export function PageUrgencyList({ heatmapPoints, loading, localityName }: PageUrgencyListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  const sorted = [...heatmapPoints].sort((a, b) => b.temperature - a.temperature);

  useEffect(() => {
    if (!listRef.current || loading || sorted.length === 0) return;
    const rows = listRef.current.querySelectorAll('.urgency-row');
    gsap.fromTo(
      rows,
      { opacity: 0, x: -20 },
      { opacity: 1, x: 0, duration: 0.35, stagger: 0.04, ease: 'power2.out' },
    );
  }, [loading, sorted.length]);

  return (
    <div className="page-content" ref={listRef}>
      <h2 className="page-title">
        Urgency List {localityName && <span className="page-subtitle">— {localityName}</span>}
      </h2>

      {loading && (
        <div className="page-loading">
          <LoadingSpinner size="large" label="Loading heat data..." />
        </div>
      )}

      {!loading && sorted.length === 0 && (
        <p className="page-empty">No heatmap data available. Search a location first.</p>
      )}

      {!loading && sorted.length > 0 && (
        <div className="urgency-table">
          <div className="urgency-header-row">
            <span className="urgency-col urgency-col--rank">#</span>
            <span className="urgency-col urgency-col--coords">Coordinates</span>
            <span className="urgency-col urgency-col--temp">Temp</span>
            <span className="urgency-col urgency-col--intensity">Intensity</span>
            <span className="urgency-col urgency-col--severity">Severity</span>
          </div>
          {sorted.map((point, i) => {
            const { label, cls } = getSeverityLabel(point.temperature);
            return (
              <div key={i} className="urgency-row">
                <span className="urgency-col urgency-col--rank">{i + 1}</span>
                <span className="urgency-col urgency-col--coords">
                  {point.lat.toFixed(4)}, {point.lon.toFixed(4)}
                </span>
                <span className="urgency-col urgency-col--temp">{point.temperature}°C</span>
                <span className="urgency-col urgency-col--intensity">
                  {Math.round(point.intensity * 100)}%
                </span>
                <span className="urgency-col urgency-col--severity">
                  <span className={`urgency-badge ${cls}`}>{label}</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
