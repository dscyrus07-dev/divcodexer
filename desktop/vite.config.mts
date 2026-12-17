import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "./",
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "src"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      external: ["electron"],
      output: {
        codeSplitting: {
          groups: [
            { name: "monaco-editor", test: /monaco-editor/ },
            { name: "xterm", test: /@xterm/ },
            { name: "vendor", test: /node_modules.*(react|zustand|fuse\.js)/ },
          ],
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  optimizeDeps: {
    include: ["react", "react-dom", "zustand", "lucide-react"],
    exclude: ["@monaco-editor/react"],
  },
});
