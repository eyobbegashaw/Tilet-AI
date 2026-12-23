const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");
const apiUrl = (path: string) => `${API_BASE}${path}`;

export type CatalogueItem = { uid: number; cls: string; image_url: string; color: string; occasion: string };

export type Prediction = {
  label: string; confidence: number; uncertain: boolean; decision: string; threshold: number;
  probabilities: Record<string, number>;
  per_model: Record<string, Record<string, number>>;
  models_used: string[];
  similar: CatalogueItem[];
};

export type Health = { classifier: boolean; generator: boolean; segmenter: boolean; catalogue: boolean };
export type SegmentationResult = {
  mask: string;
  overlay: string;
  foreground_pct: number;
  foreground_pixels: number;
  total_pixels: number;
  width: number;
  height: number;
};
export type Options = {
  generator: Record<string, string[]> | null;
  catalogue: { classes: string[]; colors: string[]; occasions: string[] } | null;
};
export type FamilyResult = { mother: CatalogueItem[]; father: CatalogueItem[]; children: CatalogueItem[]; notes: string[] };

async function parse<T>(r: Response): Promise<T> {
  if (!r.ok) {
    let msg = `Request failed (${r.status})`;
    try {
      const j = await r.json();
      if (j.detail) msg = typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail);
    } catch { /* body was not JSON */ }
    throw new Error(msg);
  }
  return (await r.json()) as T;
}

export const getHealth = () => fetch(apiUrl("/api/health")).then((r) => parse<Health>(r));
export const getOptions = () => fetch(apiUrl("/api/options")).then((r) => parse<Options>(r));

export function classify(file: File) {
  const fd = new FormData();
  fd.append("file", file);
  return fetch(apiUrl("/api/classify"), { method: "POST", body: fd }).then((r) => parse<Prediction>(r));
}

export function segment(file: File) {
  const fd = new FormData();
  fd.append("file", file);
  return fetch(apiUrl("/api/segment"), { method: "POST", body: fd }).then((r) => parse<SegmentationResult>(r));
}

export function generate(body: Record<string, string | number | null>) {
  return fetch(apiUrl("/api/generate"), {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  }).then((r) => parse<{ images: string[]; disclaimer: string }>(r));
}

const qs = (o: Record<string, string>) =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v !== "")).toString();

export const getCatalogue = (f: Record<string, string>) =>
  fetch(apiUrl(`/api/catalogue?${qs(f)}`)).then((r) => parse<{ items: CatalogueItem[] }>(r));
export const getFamily = (f: Record<string, string>) =>
  fetch(apiUrl(`/api/family?${qs(f)}`)).then((r) => parse<FamilyResult>(r));

export const CLASS_NAMES: Record<string, string> = {
  kemis: "Habesha kemis (የሀበሻ ቀሚስ)",
  men: "Men's traditional clothing",
  shawl_wrap: "Netela / Gabi (ነጠላ / ጋቢ)",
};
export const niceName = (k: string) => CLASS_NAMES[k] ?? k.replace(/_/g, " ");
