import { ShieldCheck } from "lucide-react";

export default function PrivacyBanner() {
  return (
    <aside className="privacy-banner" aria-label="Privacy and cultural mission">
      <div className="privacy-content">
        <div className="privacy-icon" aria-hidden="true">
          <ShieldCheck size={20} />
        </div>
        <div className="privacy-text">
          <strong>Your photo is analysed in memory and is not stored.</strong>
          <span>Images are processed locally and discarded immediately after inference.</span>
        </div>
      </div>

      <div className="privacy-motif">
        <svg width="88" height="28" viewBox="0 0 88 28" fill="none" aria-hidden="true">
          <path d="M2 14L10 4L18 14L10 24L2 14Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M24 14L32 4L40 14L32 24L24 14Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M46 14L54 4L62 14L54 24L46 14Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M68 14L76 4L84 14L76 24L68 14Z" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="10" cy="14" r="2" fill="currentColor" />
          <circle cx="32" cy="14" r="2" fill="currentColor" />
          <circle cx="54" cy="14" r="2" fill="currentColor" />
          <circle cx="76" cy="14" r="2" fill="currentColor" />
        </svg>
        <span className="privacy-tagline">Celebrating Ethiopian Culture with AI.</span>
      </div>
    </aside>
  );
}
