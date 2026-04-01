/**
 * components/ActionPlan.tsx - AI Action Plan Card
 *
 * Renders a lavender card with real insight data from the API:
 * bold title, intro text derived from predictedTrend, and
 * long-term intervention items with double-arrow icons.
 * GSAP stagger animation on the action items.
 * Orange "Download Report" button triggers a JSON download.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { InsightResult } from '../types';
import { LoadingSpinner } from './LoadingSpinner';

interface ActionPlanProps {
  insights: InsightResult | null;
  loading: boolean;
  localityName: string;
}

export function ActionPlan({ insights, loading, localityName }: ActionPlanProps) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!listRef.current || !insights) return;
    const items = listRef.current.querySelectorAll('.action-plan-item');
    gsap.fromTo(
      items,
      { opacity: 0, x: -15 },
      { opacity: 1, x: 0, duration: 0.4, stagger: 0.1, ease: 'power2.out', delay: 0.6 },
    );
  }, [insights]);

  function handleDownload() {
    if (!insights) return;
    const report = {
      locality: localityName,
      generatedAt: new Date().toISOString(),
      severity: insights.severity,
      temperature: insights.currentTemperature,
      heatIndex: insights.heatIndex,
      riskLevel: insights.riskLevel,
      peakTime: insights.peakTime,
      trend: insights.predictedTrend,
      shortTermActions: insights.shortTermActions,
      longTermInterventions: insights.longTermInterventions,
      coolingPath: insights.optimalCoolingPath,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `heatmap-report-${localityName.replace(/\s+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="action-plan">
        <LoadingSpinner size="small" label="Generating action plan..." />
      </div>
    );
  }

  if (!insights) return null;

  return (
    <div className="action-plan">
      <h3 className="action-plan-title">Action Plan for Cooler Locality</h3>
      <p className="action-plan-intro">
        {insights.predictedTrend}. Based on the current {insights.severity}-severity assessment
        for {localityName}, the following interventions are recommended.
      </p>

      <ul className="action-plan-list" ref={listRef}>
        {insights.longTermInterventions.map((item, i) => (
          <li key={i} className="action-plan-item">
            <span className="action-arrow">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 4l8 8-8 8" />
                <path d="M13 4l8 8-8 8" />
              </svg>
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <button className="download-btn" onClick={handleDownload}>
        Download Report
      </button>
    </div>
  );
}
