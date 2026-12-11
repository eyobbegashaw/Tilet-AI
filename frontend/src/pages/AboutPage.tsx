import { Cpu, Info, Layers, ShieldCheck, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <section className="card">
      <div className="card-header">
        <h2 className="card-title">
          <Info size={20} aria-hidden="true" />
          <span>About Tilet (ጥለት) AI</span>
        </h2>
      </div>

      <p className="hint" style={{ marginBottom: 16 }}>
        TILET AI is an academic prototype dedicated to recognising Ethiopian traditional garments and supporting
        exploratory design inspiration.
      </p>

      <div className="about-grid">
        <article className="about-item">
          <h4>
            <Layers size={17} aria-hidden="true" />
            Recognised Garment Classes
          </h4>
          <p>
            Classifies Habesha Kemis (የሀበሻ ቀሚስ), Men&apos;s Traditional Clothing, and Netela / Gabi (ነጠላ / ጋቢ) using
            aspect-preserving square preprocessing.
          </p>
        </article>

        <article className="about-item">
          <h4>
            <Cpu size={17} aria-hidden="true" />
            From-Scratch CNN Ensemble
          </h4>
          <p>
            Combines EfficientNet-B0, MobileNetV3 Large, and ResNet-50 trained from random initialization, flagging
            predictions below the confidence threshold as uncertain.
          </p>
        </article>

        <article className="about-item">
          <h4>
            <Sparkles size={17} aria-hidden="true" />
            Conditional Design Generator
          </h4>
          <p>
            Uses a conditional GAN (EMA generator) to produce experimental garment concepts conditioned on garment type,
            colours, motif, and occasion.
          </p>
        </article>

        <article className="about-item">
          <h4>
            <ShieldCheck size={17} aria-hidden="true" />
            Privacy &amp; Cultural Care
          </h4>
          <p>
            Uploaded photos are analysed strictly in memory and never stored. Predictions do not determine regional or
            cultural origin.
          </p>
        </article>
      </div>
    </section>
  );
}
