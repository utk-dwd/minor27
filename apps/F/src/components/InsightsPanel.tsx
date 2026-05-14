import ShimmerSkeleton from './ShimmerSkeleton';
import { AIAnalysis } from '../types';

const SEVERITY_COLORS: Record<string, string> = {
  Low: '#2ecc71',
  Moderate: '#f1c40f',
  High: '#e67e22',
  Extreme: '#e74c3c',
};

const SEVERITY_EMOJI: Record<string, string> = {
  Low: '\u{1F7E2}',
  Moderate: '\u{1F7E1}',
  High: '\u{1F7E0}',
  Extreme: '\u{1F534}',
};

interface Props {
  insights: AIAnalysis | null;
  loading: boolean;
  onClose: () => void;
}

export default function InsightsPanel({ insights, loading, onClose }: Props) {
  return (
    <div className="insights-panel">
      <div className="insights-header">
        <h2>Urban Heat Analysis</h2>
        <button className="insights-close" onClick={onClose}>&times;</button>
      </div>

      <div className="insights-body">
        {loading ? (
          <ShimmerSkeleton lines={5} />
        ) : insights ? (
          <>
            <div className="insight-card urgency-card">
              <div className="card-label">Urgency Status</div>
              <div className="urgency-badge" style={{ borderColor: SEVERITY_COLORS[insights.severity] }}>
                <span className="urgency-emoji">{SEVERITY_EMOJI[insights.severity]}</span>
                <div>
                  <div className="urgency-level" style={{ color: SEVERITY_COLORS[insights.severity] }}>
                    {insights.severity} - {insights.area}
                  </div>
                  <div className="urgency-risk">{insights.riskLevel}</div>
                  <div className="urgency-peak">Peak: {insights.peakTime}</div>
                </div>
              </div>
            </div>

            <div className="insight-card">
              <div className="card-label">Urban Interventions</div>
              {insights.interventions.map((iv, i) => (
                <div key={i} className="intervention-item">
                  <div className="intervention-action">{iv.action}</div>
                  <div className="intervention-meta">
                    <span className="intervention-cost">{iv.cost}</span>
                    <span className="intervention-reduction">{iv.reduction}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="insight-card">
              <div className="card-label">Recommended Flora</div>
              <div className="flora-chips">
                {insights.flora.map((f, i) => (
                  <span key={i} className="flora-chip">{f}</span>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="insights-empty">AI analysis unavailable</div>
        )}
      </div>
    </div>
  );
}
