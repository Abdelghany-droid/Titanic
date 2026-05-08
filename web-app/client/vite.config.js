import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  // In dev, proxy /api to the backend API. Override with API_URL, VITE_API_URL, or VITE_BACKEND_URL.
  const API_URL =
    env.API_URL ||
    env.VITE_BACKEND_URL ||
    env.VITE_API_URL ||
    process.env.API_URL ||
    process.env.VITE_BACKEND_URL ||
    process.env.VITE_API_URL ||
    "http://127.0.0.1:3847";

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        "/api": {
          target: API_URL,
          changeOrigin: true,
        },
      },
    },
  };
});
