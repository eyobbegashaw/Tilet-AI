import { Moon, Sun } from "lucide-react";

type HeaderProps = {
  theme: "light" | "dark";
  onToggleTheme: () => void;
};

export default function Header({ theme, onToggleTheme }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
            <path d="M14 2L26 14L14 26L2 14L14 2Z" stroke="currentColor" strokeWidth="2.2" />
            <path d="M14 7L21 14L14 21L7 14L14 7Z" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="14" cy="14" r="2.2" fill="currentColor" />
          </svg>
        </div>
        <div className="brand-text">
          <h1>
            TILET <span className="brand-ethiopic">ጥለት</span> AI
            <span className="brand-badge">Version 1.0.0 Prototype</span>
          </h1>
          <p>Ethiopian Traditional Clothing Recognition and Design Support</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={theme === "dark"}
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          <span>{theme === "dark" ? "Light" : "Dark"}</span>
        </button>
      </div>
    </header>
  );
}
