import { useEffect, useState } from "react";
import { classify, Prediction } from "../api";
import GarmentUpload from "../components/GarmentUpload";
import RecognitionResult from "../components/RecognitionResult";
import Grid from "./Grid";

export default function ClassifyPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Prediction | null>(null);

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
      setResult(await classify(file));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="workspace-grid">
        <GarmentUpload
          file={file}
          previewUrl={preview}
          busy={busy}
          error={error}
          onSelectFile={handleSelectFile}
          onAnalyse={run}
          onClear={handleClear}
        />
        <RecognitionResult result={result} busy={busy} hasFile={Boolean(file)} />
      </div>

      {result && result.similar.length > 0 && (
        <section className="card" aria-labelledby="similar-designs-heading">
          <div className="card-header">
            <h2 className="card-title" id="similar-designs-heading">
              Similar Reference Designs
            </h2>
          </div>
          <Grid items={result.similar} />
        </section>
      )}
    </>
  );
}
