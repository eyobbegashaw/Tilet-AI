import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { getHealth, Health } from "./api";
import Header from "./components/Header";
import Navigation, { TabId } from "./components/Navigation";
import AboutPage from "./pages/AboutPage";
import ClassifyPage from "./pages/ClassifyPage";
import GeneratePage from "./pages/GeneratePage";
import SegmentPage from "./pages/SegmentPage";

export default function App() {
  const [tab, setTab] = useState<TabId>("classify");
  const [health, setHealth] = useState<Health | null>(null);
  const [offline, setOffline] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("tilet-theme");
    return saved === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("tilet-theme", theme);
  }, [theme]);

  useEffect(() => {
    getHealth()
      .then(setHealth)
      .catch(() => setOffline(true));
  }, []);

  return (
    <div className="app-shell">
      <div className="container">
        <Header theme={theme} onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))} />

        {offline && (
          <div className="banner error" role="alert">
            <AlertCircle size={17} aria-hidden="true" />
            <span>Cannot reach the backend server. Make sure FastAPI is running on port 8000.</span>
          </div>
        )}

        <Navigation activeTab={tab} onSelect={setTab} health={health} />

        <main className="app-main">
          {tab === "classify" && <ClassifyPage />}
          {tab === "segment" && <SegmentPage />}
          {tab === "generate" && <GeneratePage />}
          {tab === "about" && <AboutPage />}
        </main>
      </div>
    </div>
  );
}
