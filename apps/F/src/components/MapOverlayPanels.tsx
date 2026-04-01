/**
 * components/MapOverlayPanels.tsx - Floating Info Cards Over Map
 *
 * Four linked white rounded cards showing live data from the
 * insights API: Area/Locality, Heatmap Risk Level (red highlight),
 * Peak Time Prediction, and Heat Index. GSAP slide-down animation
 * on data load. Shows skeleton placeholders while loading.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { InsightResult } from '../types';
import { LoadingSpinner } from './LoadingSpinner';

interface MapOverlayPanelsProps {
  insights: InsightResult | null;
  localityName: string;
  loading: boolean;
}

export function MapOverlayPanels({ insights, localityName, loading }: MapOverlayPanelsProps) {
  const panelsRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!panelsRef.current || loading || !insights) return;
    const cards = panelsRef.current.querySelectorAll('.overlay-card');
    gsap.fromTo(
      cards,
      { opacity: 0, y: -25, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.5,
        stagger: 0.1,
        ease: 'back.out(1.4)',
        onComplete: () => { hasAnimated.current = true; },
      },
    );
  }, [loading, insights]);

  if (loading && !hasAnimated.current) {
    return (
      <div className="overlay-panels">
        <div className="overlay-card overlay-card--skeleton">
          <LoadingSpinner size="small" />
        </div>
      </div>
    );
  }

  if (!insights) return null;

  return (
    <div className="overlay-panels" ref={panelsRef}>
      <div className="overlay-card">
        <span className="overlay-back-arrow">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2.5">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </span>
        <span className="overlay-label">Area / Locality</span>
        <span className="overlay-value">{localityName || 'Unknown'}</span>
      </div>

      <div className="overlay-card overlay-card--risk">
        <span className="overlay-label">Heatmap Risk Level</span>
        <span className="overlay-value">{insights.riskLevel}</span>
      </div>

      <div className="overlay-card">
        <span className="overlay-label">Peak Time Prediction:</span>
        <span className="overlay-value">{insights.peakTime}</span>
      </div>

      <div className="overlay-card">
        <span className="overlay-label">Heat Index</span>
        <span className="overlay-value">{insights.heatIndex}°C</span>
      </div>
    </div>
  );
}
