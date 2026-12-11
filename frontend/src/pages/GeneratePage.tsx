import { useEffect, useState } from "react";
import { AlertCircle, AlertTriangle, Loader2, Sparkles } from "lucide-react";
import { generate, getOptions, niceName } from "../api";

const LABELS: Record<string, string> = {
  garment: "Garment",
  base_color: "Base colour",
  embroidery_color: "Embroidery colour",
  motif: "Motif",
  occasion: "Occasion",
};

export default function GeneratePage() {
  const [opts, setOpts] = useState<Record<string, string[]> | null>(null);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [images, setImages] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getOptions()
      .then((o) => {
        setOpts(o.generator);
        if (o.generator?.garment?.length) setChoice({ garment: o.generator.garment[0] });
      })
      .catch((e) => setError(e.message));
  }, []);

  async function run() {
    setBusy(true);
    setError(null);
    try {
      const body: Record<string, string | number | null> = { n: 4 };
      for (const [k, v] of Object.entries(choice)) body[k] = v === "" ? null : v;
      const r = await generate(body);
      setImages(r.images);
      setNote(r.disclaimer);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <div className="card-header">
        <h2 className="card-title">
          <Sparkles size={20} aria-hidden="true" />
          <span>Design Ideas</span>
        </h2>
        <span className="status-pill warn">Experimental cGAN</span>
      </div>

      {error && (
        <div className="banner error" role="alert">
          <AlertCircle size={17} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {opts && (
        <div className="filters-bar">
          {Object.entries(opts).map(([k, values]) => (
            <label className="field" key={k}>
              <span>{LABELS[k] ?? k}</span>
              <select value={choice[k] ?? ""} onChange={(e) => setChoice({ ...choice, [k]: e.target.value })}>
                {k !== "garment" && <option value="">Any</option>}
                {values.map((v) => (
                  <option key={v} value={v}>
                    {k === "garment" ? niceName(v) : v}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button type="button" className="btn-gold" onClick={run} disabled={busy}>
            {busy ? <Loader2 size={16} className="spin" aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
            <span>{busy ? "Generating..." : "Generate Ideas"}</span>
          </button>
        </div>
      )}

      {images.length > 0 && (
        <div className="gen-grid">
          {images.map((src, i) => (
            <img key={i} src={src} alt={`generated concept ${i + 1}`} />
          ))}
        </div>
      )}

      {note && (
        <div className="banner warn">
          <AlertTriangle size={17} aria-hidden="true" />
          <span>{note}</span>
        </div>
      )}
    </section>
  );
}
