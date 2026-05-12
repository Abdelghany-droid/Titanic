import { createClient } from "@supabase/supabase-js";

let _client = null;

function getClient() {
  const url = String(process.env.SUPABASE_URL || "").trim();
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) return null;
  if (!_client) {
    _client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return _client;
}

export function supabaseConfigured() {
  return Boolean(getClient());
}

function clientIp(req) {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.length) {
    return xff.split(",")[0].trim() || null;
  }
  return req.socket?.remoteAddress || null;
}

export async function insertPrediction(req, { modelId, features, result }) {
  const sb = getClient();
  if (!sb) return;

  const row = {
    username: req.authUser || null,
    model_id: modelId,
    features: features ?? {},
    survived: Number(result?.survived) === 1 ? 1 : 0,
    probabilities: result?.probabilities ?? null,
    client_ip: clientIp(req),
  };

  const { error } = await sb.from("predictions").insert(row);
  if (error) {
    console.error("[supabase] predictions insert:", error.message);
  }
}

export async function insertLoginEvent(req, { username, success }) {
  const sb = getClient();
  if (!sb) return;

  const row = {
    username: String(username || ""),
    success: Boolean(success),
    client_ip: clientIp(req),
  };

  const { error } = await sb.from("login_events").insert(row);
  if (error) {
    console.error("[supabase] login_events insert:", error.message);
  }
}
