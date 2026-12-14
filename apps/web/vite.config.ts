import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Prefer TypeScript sources over any stale compiled .js files
    extensions: [".mjs", ".ts", ".tsx", ".jsx", ".js", ".json"],
  },
  server: {
    port: 5173
  }
});
