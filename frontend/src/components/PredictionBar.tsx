type PredictionBarProps = {
  label: string;
  probability: number;
  isTop?: boolean;
};

export default function PredictionBar({ label, probability, isTop = false }: PredictionBarProps) {
  const pct = Math.max(0, Math.min(100, probability * 100));
  return (
    <div className={`prob-row ${isTop ? "is-top" : ""}`}>
      <div className="prob-meta">
        <span className="prob-name">{label}</span>
        <span className="prob-pct">{pct.toFixed(0)}%</span>
      </div>
      <div className="prob-track" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="prob-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
