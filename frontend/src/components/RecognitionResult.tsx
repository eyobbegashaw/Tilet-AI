import { AlertTriangle, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { niceName, Prediction } from "../api";
import ModelDetails from "./ModelDetails";
import PredictionBar from "./PredictionBar";

type RecognitionResultProps = {
  result: Prediction | null;
  busy: boolean;
  hasFile: boolean;
};

export default function RecognitionResult({ result, busy, hasFile }: RecognitionResultProps) {
  const sortedProbs = result ? Object.entries(result.probabilities).sort((a, b) => b[1] - a[1]) : [];

  return (
    <section className="card" aria-labelledby="recognition-result-heading">
      <div className="card-header">
        <h2 className="card-title" id="recognition-result-heading">
          <Sparkles size={20} aria-hidden="true" />
          <span>Recognition Result</span>
        </h2>

        {result && (
          <span className={`status-pill ${result.uncertain ? "warn" : "success"}`}>
            {result.uncertain ? <AlertTriangle size={14} aria-hidden="true" /> : <CheckCircle2 size={14} aria-hidden="true" />}
            {result.uncertain ? "Low Confidence" : "Confident Match"}
          </span>
        )}
      </div>

      {busy && (
        <div className="empty-state" aria-live="polite">
          <Loader2 size={32} className="spin" aria-hidden="true" />
          <p>Running ensemble inference across loaded CNN models...</p>
        </div>
      )}

      {!busy && !result && (
        <div className="empty-state">
          <Sparkles size={34} aria-hidden="true" />
          <p>
            {hasFile
              ? "Click \"Recognise Garment\" to analyse the uploaded image."
              : "Upload a traditional Ethiopian garment photo on the left to view AI predictions."}
          </p>
        </div>
      )}

      {!busy && result && (
        <>
          {result.uncertain && (
            <div className="banner warn" role="status">
              <AlertTriangle size={17} aria-hidden="true" />
              <span>
                Uncertain prediction: closest match is <strong>{niceName(result.label)}</strong> (
                {(result.confidence * 100).toFixed(0)}%, below the {(result.threshold * 100).toFixed(0)}% threshold).
                Try a clearer photo of a single garment.
              </span>
            </div>
          )}

          <div className="result-hero">
            <div>
              <p className="result-hero-label">Ensemble Prediction</p>
              <h3 className="result-hero-name">{niceName(result.label)}</h3>
            </div>
            <div className="result-hero-score">{(result.confidence * 100).toFixed(0)}%</div>
          </div>

          <div className="prob-list">
            {sortedProbs.map(([cls, prob], idx) => (
              <PredictionBar key={cls} label={niceName(cls)} probability={prob} isTop={idx === 0} />
            ))}
          </div>

          <ModelDetails modelsUsed={result.models_used} perModel={result.per_model} />
        </>
      )}
    </section>
  );
}
