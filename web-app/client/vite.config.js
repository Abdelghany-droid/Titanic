import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// In dev, proxy /api to the backend API. Override with API_URL or VITE_API_URL.
const API_URL = process.env.API_URL || process.env.VITE_API_URL || "http://127.0.0.1:3847";

export default defineConfig({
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
});
