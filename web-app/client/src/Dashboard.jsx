import { useState } from "react";
import GraphsTab from "./tabs/GraphsTab.jsx";
import ModelsTab from "./tabs/ModelsTab.jsx";
import PredictionTab from "./tabs/PredictionTab.jsx";

const TABS = [
  { id: "predict", label: "Prediction", icon: "◈" },
  { id: "graphs", label: "Graphs", icon: "▤" },
  { id: "models", label: "All Models", icon: "☰" },
];

export default function Dashboard({ token, onLogout }) {
  const [tab, setTab] = useState("predict");

  return (
    <div className="app-shell">
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0.75rem 1rem",
          borderBottom: "1px solid var(--border)",
          background: "rgba(26, 15, 46, 0.85)",
          backdropFilter: "blur(8px)",
        }}
      >
        <strong style={{ letterSpacing: "0.02em" }}>Titanic ML</strong>
        <button type="button" className="btn btn-ghost" onClick={onLogout}>
          Log out
        </button>
      </header>

      <div className="app-body">
        <main className="app-main">
          {tab === "predict" ? <PredictionTab token={token} /> : null}
          {tab === "graphs" ? <GraphsTab token={token} /> : null}
          {tab === "models" ? <ModelsTab token={token} /> : null}
        </main>

        <nav className="tab-bar" aria-label="Main">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tab-btn ${tab === t.id ? "active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              <span className="icon" aria-hidden>
                {t.icon}
              </span>
              {t.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
