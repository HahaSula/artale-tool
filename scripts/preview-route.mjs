import { build } from "vite";
import { writeFileSync } from "node:fs";
const result = await build({
  configFile: false,
  build: {
    write: false,
    cssCodeSplit: false,
    rollupOptions: {
      input: "src/RoutePreview.tsx",
      output: { inlineDynamicImports: true },
    },
  },
});
const js = result.output.find((x) => x.type === "chunk").code;
const css = result.output.find((x) => x.fileName.endsWith(".css")).source;
writeFileSync(
  "Artale-Route.html",
  `<!doctype html><html lang="zh-TW"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>練等路線規劃器 · Artale Toolbox</title><style>${css}</style><body style="margin:0"><div id="root"></div><script type="module">${js.replace(/<\/script/gi, "<\\/script")}</script></body></html>`,
);
