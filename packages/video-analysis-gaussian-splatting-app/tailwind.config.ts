import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}", "../video-analysis-ui/src/**/*.{ts,tsx}", "../video-analysis-ui/node_modules/@moritzbrantner/analysis-workbench/dist/**/*.js"],
  theme: {
    extend: {},
  },
  plugins: [],
} satisfies Config;
