// Export a kit3d model for Blender: node tools/export-glb.mjs <stillId> <out.glb>
import { bundle } from "@remotion/bundler"; import { renderStill, selectComposition } from "@remotion/renderer"; import http from "node:http"; import fs from "node:fs";
const [, , id, out] = process.argv; const browserExecutable = process.env.REMOTION_CHROME ?? null;
const srv = http.createServer((q, r) => { r.setHeader("Access-Control-Allow-Origin", "*"); r.setHeader("Access-Control-Allow-Headers", "*"); const c = []; q.on("data", (d) => c.push(d)); q.on("end", () => { if (q.method === "POST") { fs.writeFileSync(out, Buffer.concat(c)); console.log(out, Buffer.concat(c).length, "bytes"); } r.end("ok"); }); });
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const inputProps = { url: `http://127.0.0.1:${srv.address().port}/` }; const opt = { chromiumOptions: { gl: "swangle" }, browserExecutable, logLevel: "error" };
const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true }); const composition = await selectComposition({ serveUrl, id, inputProps, ...opt });
await renderStill({ serveUrl, composition, inputProps, output: "/tmp/export-glb.png", ...opt }); process.exit(0);
