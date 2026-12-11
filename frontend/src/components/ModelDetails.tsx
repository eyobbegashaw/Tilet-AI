import { useState } from "react";
import { ChevronDown, ChevronUp, Cpu } from "lucide-react";
import { niceName } from "../api";
import PredictionBar from "./PredictionBar";

const MODEL_NAMES: Record<string, string> = {
  efficientnet_b0: "EfficientNet-B0",
  mobilenet_v3_large: "MobileNetV3 Large",
  resnet50: "ResNet-50",
};

function niceModelName(stem: string) {
  for (const [key, label] of Object.entries(MODEL_NAMES)) {
    if (stem.startsWith(key)) return label;
  }
  return stem.replace(/_seed\d+_best$/, "").replace(/_/g, " ");
}

type ModelDetailsProps = {
  modelsUsed: string[];
  perModel: Record<string, Record<string, number>>;
};

export default function ModelDetails({ modelsUsed, perModel }: ModelDetailsProps) {
  const [open, setOpen] = useState(true);

  if (modelsUsed.length === 0) return null;

  return (
    <div className="model-details">
      <button
        type="button"
        className="model-details-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <Cpu size={16} aria-hidden="true" />
          Individual Model Outputs ({modelsUsed.length})
        </span>
        {open ? <ChevronUp size={17} aria-hidden="true" /> : <ChevronDown size={17} aria-hidden="true" />}
      </button>

      {open && (
        <div className="models-grid">
          {modelsUsed.map((modelKey) => {
            const probs = perModel[modelKey] ?? {};
            const sorted = Object.entries(probs).sort((a, b) => b[1] - a[1]);
            const top = sorted[0];
            return (
              <div className="model-card" key={modelKey}>
                <div className="model-card-head">
                  <span className="model-card-name">{niceModelName(modelKey)}</span>
                  {top && (
                    <span className="model-card-badge">
                      {niceName(top[0])} · {(top[1] * 100).toFixed(0)}%
                    </span>
                  )}
                </div>
                <div className="prob-list">
                  {sorted.map(([cls, prob], idx) => (
                    <PredictionBar key={cls} label={niceName(cls)} probability={prob} isTop={idx === 0} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
