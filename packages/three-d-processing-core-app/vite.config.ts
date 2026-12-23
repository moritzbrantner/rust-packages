import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  optimizeDeps: {
    exclude: ["@moritzbrantner/three-d-processing-core-wasm"],
  },
  plugins: [react()],
});
