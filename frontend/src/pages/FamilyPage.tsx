import { useEffect, useState } from "react";
import { AlertCircle, AlertTriangle, Users } from "lucide-react";
import { FamilyResult, getFamily, getOptions, Options } from "../api";
import Grid from "./Grid";

export default function FamilyPage() {
  const [opts, setOpts] = useState<Options["catalogue"]>(null);
  const [f, setF] = useState({ color: "", occasion: "" });
  const [res, setRes] = useState<FamilyResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getOptions().then((o) => setOpts(o.catalogue)).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    getFamily(f).then(setRes).catch((e) => setError(e.message));
  }, [f]);

  return (
    <section className="card">
      <div className="card-header">
        <h2 className="card-title">
          <Users size={20} aria-hidden="true" />
          <span>Family Matching</span>
        </h2>
      </div>

      <p className="hint">
        Choose a shared colour or occasion; the catalogue shows matching references for each family member. This is a
        catalogue filter, not AI image generation.
      </p>

      {error && (
        <div className="banner error" role="alert">
          <AlertCircle size={17} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {opts && (
        <div className="filters-bar">
          <label className="field">
            <span>Shared colour</span>
            <select value={f.color} onChange={(e) => setF({ ...f, color: e.target.value })}>
              <option value="">Any</option>
              {opts.colors.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Occasion</span>
            <select value={f.occasion} onChange={(e) => setF({ ...f, occasion: e.target.value })}>
              <option value="">Any</option>
              {opts.occasions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {res && (
        <>
          {res.notes.map((n, i) => (
            <div key={i} className="banner warn">
              <AlertTriangle size={17} aria-hidden="true" />
              <span>{n}</span>
            </div>
          ))}
          <h3 className="section-heading">Mother</h3>
          <Grid items={res.mother} />
          <h3 className="section-heading">Father</h3>
          <Grid items={res.father} />
          <h3 className="section-heading">Children</h3>
          <Grid items={res.children} />
        </>
      )}
    </section>
  );
}
