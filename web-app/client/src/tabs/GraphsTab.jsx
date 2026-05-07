import { useEffect, useState } from "react";
import { fetchCharts } from "../api.js";

function clamp01(x) {
  const n = Number(x);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function safeJsonParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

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

function Panel({ title, subtitle, children }) {
  return (
    <div
      style={{
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        borderRadius: 12,
        padding: "1rem",
        minHeight: 260,
      }}
    >
      <div style={{ marginBottom: "0.75rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem" }}>
          <h3 style={{ margin: 0, fontSize: "1rem" }}>{title}</h3>
        </div>
        {subtitle ? (
          <div style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: 4 }}>
            {subtitle}
          </div>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function Donut({ value01, label }) {
  const v = clamp01(value01);
  const size = 140;
  const r = 54;
  const c = 2 * Math.PI * r;
  const dash = Math.max(0.001, v) * c;
  const gap = c - dash;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
      <svg width={size} height={size} viewBox="0 0 140 140" aria-label={label || "Donut chart"}>
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--accent-dim)" />
            <stop offset="1" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="14"
        />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke="url(#g)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${gap}`}
          transform="rotate(-90 70 70)"
        />
        <text x="70" y="66" textAnchor="middle" fontSize="22" fill="var(--text)" fontWeight="700">
          {(v * 100).toFixed(0)}%
        </text>
        <text x="70" y="88" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
          survived
        </text>
      </svg>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 700 }}>{label}</div>
        <div style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
          Overall survival rate in training data
        </div>
      </div>
    </div>
  );
}

function MiniTable({ rows }) {
  if (!rows?.length) return null;
  return (
    <div style={{ marginTop: "0.75rem", overflow: "auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "0.35rem 0.75rem" }}>
        {rows.map((r) => (
          <div key={r.label} style={{ display: "contents" }}>
            <div style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{r.label}</div>
            <div style={{ fontSize: "0.85rem", textAlign: "right" }}>
              {(clamp01(r.rate) * 100).toFixed(0)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Radar({ rows, caption }) {
  const pts = (rows || []).slice(0, 6);
  if (!pts.length) return null;
  const n = pts.length;
  const cx = 120;
  const cy = 110;
  const R = 78;

  const toXY = (i, v01) => {
    const a = (-Math.PI / 2) + (2 * Math.PI * i) / n;
    const rr = R * clamp01(v01);
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  };

  const poly = pts
    .map((p, i) => {
      const [x, y] = toXY(i, p.rate);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div>
      <svg width="100%" viewBox="0 0 240 220" aria-label={caption || "Radar chart"}>
        <defs>
          <linearGradient id="rg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="rgba(168,85,247,0.55)" />
            <stop offset="1" stopColor="rgba(124,58,237,0.2)" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((k) => (
          <circle
            key={k}
            cx={cx}
            cy={cy}
            r={R * k}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1"
          />
        ))}
        {pts.map((p, i) => {
          const a = (-Math.PI / 2) + (2 * Math.PI * i) / n;
          const x2 = cx + R * Math.cos(a);
          const y2 = cy + R * Math.sin(a);
          return (
            <line
              key={p.label}
              x1={cx}
              y1={cy}
              x2={x2}
              y2={y2}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
          );
        })}
        <polygon points={poly} fill="url(#rg)" stroke="var(--accent)" strokeWidth="2" />
        {pts.map((p, i) => {
          const [x, y] = toXY(i, p.rate);
          return <circle key={p.label} cx={x} cy={y} r="3" fill="var(--accent)" />;
        })}
      </svg>
      {caption ? (
        <div style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: "-0.25rem" }}>
          {caption}
        </div>
      ) : null}
    </div>
  );
}

function LineChart({ rows }) {
  const pts = (rows || []).filter(Boolean);
  if (!pts.length) return null;
  const W = 320;
  const H = 160;
  const pad = 22;
  const innerW = W - pad * 2;
  const innerH = H - pad * 2;
  const n = pts.length;

  const xs = pts.map((_, i) => (n === 1 ? 0.5 : i / (n - 1)));
  const ys = pts.map((p) => 1 - clamp01(p.rate));

  const toX = (t) => pad + t * innerW;
  const toY = (t) => pad + t * innerH;

  const d = pts
    .map((p, i) => {
      const x = toX(xs[i]);
      const y = toY(ys[i]);
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} aria-label="Line chart">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--accent-dim)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
      </defs>
      <rect
        x="0"
        y="0"
        width={W}
        height={H}
        rx="10"
        fill="rgba(255,255,255,0.02)"
        stroke="rgba(255,255,255,0.06)"
      />
      <path d={d} fill="none" stroke="url(#lg)" strokeWidth="3" />
      {pts.map((p, i) => {
        const x = toX(xs[i]);
        const y = toY(ys[i]);
        return <circle key={p.label} cx={x} cy={y} r="3.5" fill="var(--accent)" />;
      })}
    </svg>
  );
}

function FeatureBars({ features }) {
  if (!features) return null;
  const f = features;
  const rows = [
    { label: "Age", v: clamp01(Number(f.Age) / 80) },
    { label: "Fare", v: clamp01(Number(f.Fare) / 200) },
    { label: "Family", v: clamp01((Number(f.SibSp) + Number(f.Parch)) / 6) },
    { label: "Class", v: clamp01((4 - Number(f.Pclass)) / 3) },
  ];
  return (
    <div>
      {rows.map((r) => (
        <div key={r.label} className="bar-row">
          <span className="label">{r.label}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${r.v * 100}%` }} />
          </div>
          <span style={{ fontSize: "0.8rem", minWidth: "3rem", textAlign: "right" }}>
            {(r.v * 100).toFixed(0)}%
          </span>
        </div>
      ))}
      <div style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginTop: "0.35rem" }}>
        Normalized feature view (for visualization only)
      </div>
    </div>
  );
}

export default function GraphsTab({ token }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [lastPred, setLastPred] = useState(null);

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

  useEffect(() => {
    const read = () => {
      const raw = localStorage.getItem("titanic:lastPrediction");
      setLastPred(raw ? safeJsonParse(raw) : null);
    };
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);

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

  const overall = (() => {
    const rows = data.bySex || [];
    const total = rows.reduce((s, r) => s + Number(r.total || 0), 0);
    const survived = rows.reduce((s, r) => s + Number(r.survived || 0), 0);
    return total ? survived / total : 0;
  })();

  const predProb =
    lastPred?.result?.probabilities?.survived ?? (lastPred?.result?.survived === 1 ? 1 : 0);
  const predLabel =
    lastPred?.result?.survived === 1 ? "Predicted: Survived" : "Predicted: Did not survive";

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
        <Panel
          title="Prediction • Live"
          subtitle={
            lastPred
              ? `${predLabel} • ${(clamp01(predProb) * 100).toFixed(1)}%`
              : "Run a prediction to see live graphs here"
          }
        >
          {lastPred ? (
            <>
              <Donut value01={predProb} label="Predicted survival probability" />
              <div style={{ marginTop: "0.75rem" }}>
                <FeatureBars features={lastPred.features} />
              </div>
            </>
          ) : (
            <div style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
              Go to the <strong>Prediction</strong> tab and click <strong>Run prediction</strong>.
            </div>
          )}
        </Panel>

        <Panel title="Graph 1 • Bars" subtitle="Survival rate comparisons">
          <BarGroup title="By sex" rows={data.bySex} />
          <BarGroup title="By class" rows={data.byPclass} />
        </Panel>

        <Panel title="Graph 2 • Donut + Bars" subtitle="Overall + category breakdown">
          <Donut value01={overall} label="Titanic survival" />
          <div style={{ marginTop: "0.75rem" }}>
            <BarGroup title="By embarked" rows={data.byEmbarked} />
          </div>
        </Panel>

        <Panel title="Graph 3 • Radar + Table" subtitle="Same values, different view">
          <Radar rows={data.byPclass} caption="Radar: survival rate by passenger class" />
          <MiniTable rows={data.byPclass} />
        </Panel>

        <Panel title="Graph 4 • Signal Curve" subtitle="Trend across age bands (training data)">
          <LineChart rows={data.ageBins} />
          <MiniTable rows={data.ageBins} />
        </Panel>
      </div>
    </div>
  );
}
