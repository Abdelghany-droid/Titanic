import { useEffect, useState } from "react";
import Dashboard from "./Dashboard.jsx";
import Login from "./Login.jsx";

const TOKEN_KEY = "titanic_token";

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));

  useEffect(() => {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  }, [token]);

  if (!token) {
    return <Login onLoggedIn={setToken} />;
  }

  return <Dashboard token={token} onLogout={() => setToken(null)} />;
}
