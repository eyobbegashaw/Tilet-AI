import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Image as ImageIcon, Loader2, RefreshCw, ScanSearch, Trash2, UploadCloud } from "lucide-react";
import ImagePreview from "./ImagePreview";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

type GarmentUploadProps = {
  file: File | null;
  previewUrl: string | null;
  busy: boolean;
  error: string | null;
  actionLabel?: string;
  busyLabel?: string;
  onSelectFile: (file: File | null, validationError?: string) => void;
  onAnalyse: () => void;
  onClear: () => void;
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function GarmentUpload({
  file,
  previewUrl,
  busy,
  error,
  actionLabel = "Recognise Garment",
  busyLabel = "Analysing...",
  onSelectFile,
  onAnalyse,
  onClear,
}: GarmentUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  function handleCandidate(candidate: File | null) {
    if (!candidate) return;
    if (!ACCEPTED_TYPES.includes(candidate.type)) {
      onSelectFile(null, "Only JPEG, PNG, or WEBP images are accepted.");
      return;
    }
    if (candidate.size > MAX_BYTES) {
      onSelectFile(null, "Image is larger than the 5 MB upload limit.");
      return;
    }
    onSelectFile(candidate);
  }

  function onInputChange(e: ChangeEvent<HTMLInputElement>) {
    handleCandidate(e.target.files?.[0] ?? null);
    e.target.value = "";
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    handleCandidate(e.dataTransfer.files?.[0] ?? null);
  }

  return (
    <section className="card" aria-labelledby="garment-image-heading">
      <div className="card-header">
        <h2 className="card-title" id="garment-image-heading">
          <ImageIcon size={20} aria-hidden="true" />
          <span>Garment Image</span>
        </h2>
        {file && (
          <span className="status-pill success">
            <CheckCircle2 size={14} aria-hidden="true" />
            Ready
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        className="sr-only-input"
        accept="image/jpeg,image/png,image/webp"
        onChange={onInputChange}
        aria-label="Upload garment image"
      />

      <div
        className={`upload-dropzone ${dragging ? "dragging" : ""} ${previewUrl ? "has-image" : ""}`}
        onClick={() => { if (!previewUrl) inputRef.current?.click(); }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        role={previewUrl ? undefined : "button"}
        tabIndex={previewUrl ? undefined : 0}
        onKeyDown={(e) => {
          if (!previewUrl && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        {previewUrl ? (
          <ImagePreview src={previewUrl} alt={file ? `Preview of ${file.name}` : "Uploaded garment"} />
        ) : (
          <>
            <div className="upload-icon-wrap" aria-hidden="true">
              <UploadCloud size={24} />
            </div>
            <p className="upload-title">Click to upload or drag and drop a garment photo</p>
            <p className="upload-subtitle">JPEG, PNG, or WEBP up to 5 MB</p>
          </>
        )}
      </div>

      {file && (
        <div className="upload-status-row">
          <span className="status-pill neutral">
            {file.name} ({formatBytes(file.size)})
          </span>
        </div>
      )}

      {error && (
        <div className="banner error" role="alert">
          <AlertCircle size={17} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="upload-actions">
        <button
          type="button"
          className="btn-primary"
          onClick={onAnalyse}
          disabled={!file || busy}
        >
          {busy ? <Loader2 size={17} className="spin" aria-hidden="true" /> : <ScanSearch size={17} aria-hidden="true" />}
          <span>{busy ? busyLabel : actionLabel}</span>
        </button>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          <RefreshCw size={15} aria-hidden="true" />
          <span>{file ? "Change Image" : "Choose File"}</span>
        </button>

        {file && (
          <button
            type="button"
            className="btn-ghost-danger"
            onClick={onClear}
            disabled={busy}
          >
            <Trash2 size={15} aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>
    </section>
  );
}
