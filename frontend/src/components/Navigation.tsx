import { BookOpen, Info, Layers, ScanSearch, Sparkles } from "lucide-react";
import { Health } from "../api";

export type TabId = "classify" | "segment" | "generate" | "about";

type NavItem = {
  id: TabId;
  label: string;
  needs?: keyof Health;
  icon: typeof ScanSearch;
};

const NAV_ITEMS: NavItem[] = [
  { id: "classify", label: "Recognise a Garment", needs: "classifier", icon: ScanSearch },
  { id: "segment", label: "Garment Segmentation", needs: "segmenter", icon: Layers },
  { id: "generate", label: "Design Ideas", needs: "generator", icon: Sparkles },
  { id: "about", label: "About Tilet", icon: Info },
];

type NavigationProps = {
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
  health: Health | null;
};

export default function Navigation({ activeTab, onSelect, health }: NavigationProps) {
  return (
    <nav className="app-nav" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon ?? BookOpen;
        const disabled = Boolean(item.needs && health !== null && !health[item.needs]);
        return (
          <button
            key={item.id}
            type="button"
            className={`nav-tab ${activeTab === item.id ? "active" : ""}`}
            onClick={() => onSelect(item.id)}
            disabled={disabled}
            aria-current={activeTab === item.id ? "page" : undefined}
            title={disabled ? "This model or dataset is not installed on the server" : undefined}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
