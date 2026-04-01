/**
 * components/LoadingSpinner.tsx - Reusable Loading Indicator
 *
 * Renders a compact animated spinner with optional label text.
 * Two sizes: 'small' for inline use, 'large' for full-area overlays.
 * Uses pure CSS keyframe animation for the rotating ring.
 */

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  label?: string;
}

export function LoadingSpinner({ size = 'small', label }: LoadingSpinnerProps) {
  const dimension = size === 'large' ? 40 : 18;

  return (
    <div className={`spinner-wrapper spinner-wrapper--${size}`}>
      <svg
        className="spinner-svg"
        width={dimension}
        height={dimension}
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle
          className="spinner-track"
          cx="12"
          cy="12"
          r="10"
          stroke="#333"
          strokeWidth="3"
        />
        <circle
          className="spinner-ring"
          cx="12"
          cy="12"
          r="10"
          stroke="#C4B7E6"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="31.4 31.4"
        />
      </svg>
      {label && <span className="spinner-label">{label}</span>}
    </div>
  );
}
