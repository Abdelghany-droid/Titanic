/**
 * Default to same-origin so Vite can proxy `/api` in dev and production can deploy behind one origin.
 * Set VITE_API_URL to talk to the API directly (e.g. Capacitor/mobile or a remote API).
 */
const BASE = String(import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function login(username, password) {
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
  const r = await fetch(`${BASE}/api/models`, { headers: authHeaders(token) });
  if (!r.ok) throw new Error("Failed to load models");
  return r.json();
}

export async function predict(token, model, features) {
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
  const r = await fetch(`${BASE}/api/charts`, { headers: authHeaders(token) });
  if (!r.ok) throw new Error("Failed to load charts");
  return r.json();
}
