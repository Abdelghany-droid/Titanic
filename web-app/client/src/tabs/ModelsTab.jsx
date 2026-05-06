import { useEffect, useState } from "react";
import { fetchModels } from "../api.js";

export default function ModelsTab({ token }) {
  const [models, setModels] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchModels(token);
        if (!cancelled) setModels(data.models || []);
      } catch (e) {
        if (!cancelled) setErr(e.message || "Failed");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="card">
      <h2>All models</h2>
      <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
        Five scikit-learn classifiers trained on the same Titanic pipeline (see{" "}
        <code style={{ color: "var(--accent)" }}>ml_service/build_models.py</code>).
      </p>
      {err ? <p className="err">{err}</p> : null}
      <div className="model-list" style={{ marginTop: "1rem" }}>
        {models.map((m) => (
          <div key={m.id} className="model-row">
            <div>
              <strong>{m.name}</strong>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{m.id}</div>
            </div>
            <span className="badge">{(m.accuracy * 100).toFixed(2)}% accuracy</span>
          </div>
        ))}
      </div>
    </div>
  );
}
