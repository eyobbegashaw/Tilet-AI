import { useEffect, useState } from "react";
import { CheckCircle2, Layers, Loader2 } from "lucide-react";
import { segment, SegmentationResult } from "../api";
import GarmentUpload from "../components/GarmentUpload";

export default function SegmentPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SegmentationResult | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleSelectFile(next: File | null, validationError?: string) {
    setResult(null);
    if (validationError) {
      setFile(null);
      setError(validationError);
      return;
    }
    setError(null);
    setFile(next);
  }

  function handleClear() {
    setFile(null);
    setResult(null);
    setError(null);
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await segment(file));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="workspace-grid">
      <GarmentUpload
        file={file}
        previewUrl={preview}
        busy={busy}
        error={error}
        actionLabel="Segment Garment"
        busyLabel="Segmenting..."
        onSelectFile={handleSelectFile}
        onAnalyse={run}
        onClear={handleClear}
      />

      <section className="card" aria-labelledby="segmentation-result-heading">
        <div className="card-header">
          <h2 className="card-title" id="segmentation-result-heading">
            <Layers size={20} aria-hidden="true" />
            <span>Segmentation Result</span>
          </h2>

          {result && (
            <span className="status-pill success">
              <CheckCircle2 size={14} aria-hidden="true" />
              U-Net Complete
            </span>
          )}
        </div>

        {busy && (
          <div className="empty-state" aria-live="polite">
            <Loader2 size={32} className="spin" aria-hidden="true" />
            <p>Running U-Net garment segmentation...</p>
          </div>
        )}

        {!busy && !result && (
          <div className="empty-state">
            <Layers size={34} aria-hidden="true" />
            <p>
              {file
                ? 'Click "Segment Garment" to generate the foreground mask and overlay.'
                : "Upload a traditional garment photo on the left to extract the U-Net segmentation mask."}
            </p>
          </div>
        )}

        {!busy && result && (
          <>
            <div className="result-hero">
              <div>
                <p className="result-hero-label">Garment Foreground Coverage</p>
                <h3 className="result-hero-name">
                  {result.width} × {result.height} px
                </h3>
              </div>
              <div className="result-hero-score">{result.foreground_pct.toFixed(1)}%</div>
            </div>

            <div className="seg-grid">
              <figure className="seg-card">
                <img src={result.overlay} alt="Segmentation overlay on garment" />
                <figcaption>Segmentation Overlay</figcaption>
              </figure>
              <figure className="seg-card">
                <img src={result.mask} alt="Predicted binary U-Net mask" />
                <figcaption>Predicted U-Net Mask</figcaption>
              </figure>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
