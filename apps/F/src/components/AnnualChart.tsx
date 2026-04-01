/**
 * components/AnnualChart.tsx - Annual Mean Temperature Bar Chart
 *
 * Renders a CSS bar chart showing real historical temperature
 * anomalies from the backend API. Bars above zero are orange,
 * below zero are blue. GSAP animates bar heights from zero
 * on data load with staggered timing.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { AnnualMean } from '../types';
import { LoadingSpinner } from './LoadingSpinner';

interface AnnualChartProps {
  bars: AnnualMean[];
  loading: boolean;
}

export function AnnualChart({ bars, loading }: AnnualChartProps) {
  const barsRef = useRef<HTMLDivElement>(null);

  const maxAbs = bars.length > 0
    ? Math.max(0.1, ...bars.map((b) => Math.abs(b.value)))
    : 0.25;

  useEffect(() => {
    if (!barsRef.current || bars.length === 0) return;
    const barEls = barsRef.current.querySelectorAll('.chart-bar');
    gsap.fromTo(
      barEls,
      { scaleY: 0 },
      {
        scaleY: 1,
        duration: 0.6,
        stagger: 0.06,
        ease: 'power2.out',
        delay: 0.4,
      },
    );
  }, [bars]);

  return (
    <div className="annual-chart">
      <h3 className="chart-title">Annual Mean °C</h3>

      {loading && (
        <div className="chart-loading">
          <LoadingSpinner size="small" label="Loading chart..." />
        </div>
      )}

      {!loading && bars.length === 0 && (
        <p className="chart-empty">No historical data available.</p>
      )}

      {!loading && bars.length > 0 && (
        <div className="chart-area">
          <div className="chart-y-axis">
            <span>{maxAbs.toFixed(1)}</span>
            <span>{(maxAbs / 2).toFixed(1)}</span>
            <span className="chart-zero">0</span>
            <span>-{(maxAbs / 2).toFixed(1)}</span>
            <span>-{maxAbs.toFixed(1)}</span>
          </div>

          <div className="chart-bars" ref={barsRef}>
            {bars.map((bar) => {
              const isPositive = bar.value >= 0;
              const heightPct = (Math.abs(bar.value) / maxAbs) * 50;

              return (
                <div key={bar.year} className="chart-bar-col">
                  <div className="chart-bar-track">
                    {isPositive ? (
                      <div
                        className="chart-bar chart-bar--positive"
                        style={{ height: `${heightPct}%`, bottom: '50%', transformOrigin: 'bottom' }}
                      />
                    ) : (
                      <div
                        className="chart-bar chart-bar--negative"
                        style={{ height: `${heightPct}%`, top: '50%', transformOrigin: 'top' }}
                      />
                    )}
                    <div className="chart-zero-line" />
                  </div>
                  <span className="chart-bar-label">{bar.year}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
