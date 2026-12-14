import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  server: { host: true, port: 5173 },
  /* one self-contained index.html: every module + three.js inlined */
  plugins: [viteSingleFile()],
});