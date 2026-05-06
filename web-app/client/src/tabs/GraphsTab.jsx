import { useEffect, useState } from "react";
import { fetchCharts } from "../api.js";

function BarGroup({ title, rows }) {
  if (!rows?.length) return null;
  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <h3 style={{ fontSize: "1rem" }}>{title}</h3>
      {rows.map((r) => (
        <div key={r.label} className="bar-row">
          <span className="label">{r.label}</span>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ width: `${Math.min(100, r.rate * 100)}%` }}
            />
          </div>
          <span style={{ fontSize: "0.8rem", minWidth: "4.5rem", textAlign: "right" }}>
            {(r.rate * 100).toFixed(0)}% ({r.survived}/{r.total})
          </span>
        </div>
      ))}
    </div>
  );
}

export default function GraphsTab({ token }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const d = await fetchCharts(token);
        if (!cancelled) setData(d);
      } catch (e) {
        if (!cancelled) setErr(e.message || "Failed to load");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (err) {
    return (
      <div className="card">
        <h2>Graphs</h2>
        <p className="err">{err}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card">
        <h2>Graphs</h2>
        <p style={{ color: "var(--text-muted)" }}>Loading chart data…</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>Graphs</h2>
      <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
        Survival rates from training data ({data.total} passengers). Resize the window or rotate
        your device — layout adapts to portrait and landscape.
      </p>
      <div
        style={{
          marginTop: "1rem",
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        }}
      >
        <div>
          <BarGroup title="By sex" rows={data.bySex} />
        </div>
        <div>
          <BarGroup title="By class" rows={data.byPclass} />
        </div>
        <div>
          <BarGroup title="By embarked" rows={data.byEmbarked} />
        </div>
        <div>
          <BarGroup title="By age band" rows={data.ageBins} />
        </div>
      </div>
    </div>
  );
}
