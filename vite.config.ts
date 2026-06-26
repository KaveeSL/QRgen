import path from "path";
import { fileURLToPath } from "url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: {
    alias: {
      html2canvas: path.resolve(rootDir, "src/stubs/html2canvas.ts"),
      dompurify: path.resolve(rootDir, "src/stubs/dompurify.ts"),
      canvg: path.resolve(rootDir, "src/stubs/canvg.ts"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/jspdf") || id.includes("node_modules/html2canvas")) {
            return "pdf";
          }
          if (id.includes("node_modules/qrcode")) {
            return "qrcode";
          }
          if (id.includes("node_modules/xlsx")) {
            return "xlsx";
          }
        },
      },
    },
  },
});
