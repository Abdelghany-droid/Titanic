import { useEffect, useMemo, useState } from "react";
import { fetchModels, predict } from "../api.js";

const DEFAULT_FEATURES = {
  Pclass: 3,
  Sex: "male",
  Age: 30,
  SibSp: 0,
  Parch: 0,
  Fare: 20,
  Embarked: "S",
};

const STORAGE_KEY = "titanic:lastPrediction";

function readStoredPrediction() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw);
    if (!o?.result || o.result.ok !== true) return null;
    return {
      model: typeof o.model === "string" ? o.model : "logistic_regression",
      features: { ...DEFAULT_FEATURES, ...o.features },
      result: o.result,
    };
  } catch {
    return null;
  }
}

export default function PredictionTab({ token }) {
  const initial = useMemo(() => {
    const s = readStoredPrediction();
    return {
      model: s?.model ?? "logistic_regression",
      features: { ...DEFAULT_FEATURES, ...s?.features },
      result: s?.result ?? null,
    };
  }, []);

  const [models, setModels] = useState([]);
  const [model, setModel] = useState(initial.model);
  const [features, setFeatures] = useState(initial.features);
  const [result, setResult] = useState(initial.result);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchModels(token);
        if (!cancelled && data.models?.length) {
          setModels(data.models);
          setModel((prev) => {
            const ids = new Set(data.models.map((m) => m.id));
            return ids.has(prev) ? prev : data.models[0].id;
          });
        }
      } catch {
        if (!cancelled) setErr("Could not load models. Run ml_service/build_models.py");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  function setField(key, value) {
    setFeatures((f) => ({ ...f, [key]: value }));
  }

  async function onPredict(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    setResult(null);
    try {
      const payload = {
        Pclass: Number(features.Pclass),
        Sex: features.Sex,
        Age: Number(features.Age),
        SibSp: Number(features.SibSp),
        Parch: Number(features.Parch),
        Fare: Number(features.Fare),
        Embarked: features.Embarked,
      };
      const data = await predict(token, model, payload);
      setResult(data);
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            at: Date.now(),
            model,
            features: payload,
            result: data,
          })
        );
      } catch {
        // ignore storage errors (private mode, etc.)
      }
    } catch (e2) {
      setErr(e2.message || "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h2>Prediction</h2>
      <p style={{ color: "var(--text-muted)", marginTop: "-0.25rem", fontSize: "0.9rem" }}>
        Choose a model and passenger features. Works in portrait or landscape layouts.
      </p>

      <form onSubmit={onPredict} style={{ marginTop: "1rem" }}>
        <div className="grid-form cols-2">
          <div>
            <label htmlFor="model">Model</label>
            <select
              id="model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({(m.accuracy * 100).toFixed(1)}%)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pclass">Passenger class</label>
            <select
              id="pclass"
              value={features.Pclass}
              onChange={(e) => setField("Pclass", e.target.value)}
            >
              <option value={1}>1st</option>
              <option value={2}>2nd</option>
              <option value={3}>3rd</option>
            </select>
          </div>
          <div>
            <label htmlFor="sex">Sex</label>
            <select
              id="sex"
              value={features.Sex}
              onChange={(e) => setField("Sex", e.target.value)}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <div>
            <label htmlFor="age">Age</label>
            <input
              id="age"
              type="number"
              min={0}
              max={120}
              step={1}
              value={features.Age}
              onChange={(e) => setField("Age", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="sib">Siblings / spouses</label>
            <input
              id="sib"
              type="number"
              min={0}
              value={features.SibSp}
              onChange={(e) => setField("SibSp", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="par">Parents / children</label>
            <input
              id="par"
              type="number"
              min={0}
              value={features.Parch}
              onChange={(e) => setField("Parch", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="fare">Fare</label>
            <input
              id="fare"
              type="number"
              min={0}
              step={0.01}
              value={features.Fare}
              onChange={(e) => setField("Fare", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="emb">Embarked</label>
            <select
              id="emb"
              value={features.Embarked}
              onChange={(e) => setField("Embarked", e.target.value)}
            >
              <option value="S">S</option>
              <option value="C">C</option>
              <option value="Q">Q</option>
            </select>
          </div>
        </div>

        {err ? <p className="err">{err}</p> : null}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ marginTop: "1rem", width: "100%" }}
          disabled={loading}
        >
          {loading ? "Running…" : "Run prediction"}
        </button>
      </form>

      {result ? (
        <div
          style={{
            marginTop: "1.25rem",
            padding: "1rem",
            borderRadius: "8px",
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
          }}
        >
          <strong>Outcome: </strong>
          <span className="badge" style={{ marginLeft: "0.5rem" }}>
            {result.survived === 1 ? "Survived" : "Did not survive"}
          </span>
          {result.probabilities ? (
            <div style={{ marginTop: "0.75rem" }}>
              <div className="bar-row">
                <span className="label">Survived</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${result.probabilities.survived * 100}%` }}
                  />
                </div>
                <span style={{ fontSize: "0.8rem", minWidth: "3rem" }}>
                  {(result.probabilities.survived * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
