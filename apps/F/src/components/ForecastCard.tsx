/**
 * components/ForecastCard.tsx - Temperature Forecast Card
 *
 * Displays live forecast data from the API: locality name,
 * current date, and current time with a clock icon. The card
 * has a lavender border indicating "selected" state. GSAP
 * fade-in animation on data load.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { LoadingSpinner } from './LoadingSpinner';

interface ForecastCardProps {
  localityName: string;
  loading: boolean;
}

function formatDate(): string {
  return new Date().toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'numeric',
    year: '2-digit',
  });
}

function formatTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function ForecastCard({ localityName, loading }: ForecastCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current || loading) return;
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, x: 20 },
      { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out', delay: 0.5 },
    );
  }, [loading]);

  if (loading) {
    return (
      <div className="forecast-card">
        <LoadingSpinner size="small" label="Loading forecast..." />
      </div>
    );
  }

  return (
    <div className="forecast-card" ref={cardRef}>
      <div className="forecast-header">
        <span className="forecast-title">Temperature Forecast</span>
      </div>
      <div className="forecast-body">
        <span className="forecast-location">{localityName || 'Unknown'}</span>
        <span className="forecast-date">{formatDate()}</span>
      </div>
      <div className="forecast-time">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C4B7E6" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <span>{formatTime()}</span>
      </div>
    </div>
  );
}
