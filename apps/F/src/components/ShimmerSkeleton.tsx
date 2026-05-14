export default function ShimmerSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div className="shimmer-container">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="shimmer-line" style={{ width: `${70 + Math.random() * 30}%` }} />
      ))}
    </div>
  );
}
