import { useState } from "react";
import { login } from "./api.js";

export default function Login({ onLoggedIn }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await login(username, password);
      onLoggedIn(data.token);
    } catch (err) {
      setError(err.message || "Login failed");
    }
  }

  return (
    <div className="app-shell">
      <div className="login-wrap">
        <div className="card login-card">
          <h1>Predictor</h1>
          <form className="grid-form" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="u">Username</label>
              <input
                id="u"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Abdelghany"
              />
            </div>
            <div>
              <label htmlFor="p">Password</label>
              <input
                id="p"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
              />
            </div>
            {error ? <p className="err">{error}</p> : null}
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
              Sign in
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
