import { useEffect, useState } from "react";
import { AlertCircle, LayoutGrid } from "lucide-react";
import { CatalogueItem, getCatalogue, getOptions, niceName, Options } from "../api";
import Grid from "./Grid";

export default function CataloguePage() {
  const [opts, setOpts] = useState<Options["catalogue"]>(null);
  const [f, setF] = useState({ cls: "", color: "", occasion: "" });
  const [items, setItems] = useState<CatalogueItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getOptions().then((o) => setOpts(o.catalogue)).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    getCatalogue(f).then((r) => setItems(r.items)).catch((e) => setError(e.message));
  }, [f]);

  const sel = (key: "cls" | "color" | "occasion", label: string, values: string[], show = (v: string) => v) => (
    <label className="field">
      <span>{label}</span>
      <select value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })}>
        <option value="">Any</option>
        {values.map((v) => (
          <option key={v} value={v}>
            {show(v)}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <section className="card">
      <div className="card-header">
        <h2 className="card-title">
          <LayoutGrid size={20} aria-hidden="true" />
          <span>Try Designs — Reference Catalogue</span>
        </h2>
      </div>

      {error && (
        <div className="banner error" role="alert">
          <AlertCircle size={17} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {opts && (
        <div className="filters-bar">
          {sel("cls", "Garment", opts.classes, niceName)}
          {sel("color", "Colour", opts.colors)}
          {sel("occasion", "Occasion", opts.occasions)}
        </div>
      )}

      <p className="hint">
        Colour is estimated from the image; occasion comes from the source collection. Showing a random selection.
      </p>
      <Grid items={items} />
    </section>
  );
}
