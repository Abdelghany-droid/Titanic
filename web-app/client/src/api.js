/**
 * Default to same-origin so Vite can proxy `/api` in dev and production can deploy behind one origin.
 * Set VITE_API_URL to talk to the API directly (e.g. Capacitor/mobile or a remote API).
 */
const BASE = String(import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function requireApiBaseInProd() {
  // On Netlify (static hosting), `/api/*` doesn't exist unless you deploy the backend elsewhere.
  if (import.meta.env.PROD && !BASE) {
    const host = typeof window !== "undefined" ? window.location.hostname : "";
    const isLocal = host === "localhost" || host === "127.0.0.1";
    if (!isLocal) {
      throw new Error(
        "API is not configured. Set VITE_API_URL to your backend URL (e.g. https://your-api.com)."
      );
    }
  }
}

export async function login(username, password) {
  requireApiBaseInProd();
  const r = await fetch(`${BASE}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || "Login failed");
  return data;
}

function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export async function fetchModels(token) {
  requireApiBaseInProd();
  const r = await fetch(`${BASE}/api/models`, { headers: authHeaders(token) });
  const text = await r.text();
  if (!r.ok) {
    try {
      const j = JSON.parse(text);
      throw new Error(j.error || j.detail || "Failed to load models");
    } catch {
      throw new Error(text || "Failed to load models");
    }
  }
  return JSON.parse(text);
}

export async function predict(token, model, features) {
  requireApiBaseInProd();
  const r = await fetch(`${BASE}/api/predict`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ model, features }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || "Prediction failed");
  return data;
}

export async function fetchCharts(token) {
  requireApiBaseInProd();
  const r = await fetch(`${BASE}/api/charts`, { headers: authHeaders(token) });
  if (!r.ok) throw new Error("Failed to load charts");
  return r.json();
}
