import { defineConfig } from "vite";
export default defineConfig({
  base: "/artale-tool/",
  build: { rollupOptions: { input: ["index.html", "route.html"] } },
});
