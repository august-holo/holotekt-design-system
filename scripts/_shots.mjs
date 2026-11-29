import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { join, extname } from "node:path";
const root = "site/out"; const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json" };
const srv = createServer((req, res) => { let p = decodeURIComponent(req.url.split("?")[0]); let f = join(root, p); if (!extname(f)) f = existsSync(f + ".html") ? f + ".html" : join(f, "index.html"); try { res.setHeader("content-type", types[extname(f)] ?? "application/octet-stream"); res.end(readFileSync(f)); } catch { res.statusCode = 404; res.end(); } }).listen(4340);
const S = process.env.SCRATCH + "/b085"; mkdirSync(S, { recursive: true });
const PAGES = [["home", "/"], ["color", "/foundations/color"], ["card", "/components/card"], ["opener", "/patterns/page-opener"]];
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const b = await chromium.launch();
for (const [w, tag] of [[1280, "1280"], [390, "390"]]) {
  for (const theme of ["light", "dark"]) {
    const page = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
    for (const [name, route] of PAGES) {
      if (only && !only.includes(name)) continue;
      await page.goto(`http://localhost:4340${route}`);
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(1600);
      await page.screenshot({ path: `${S}/${name}-${tag}-${theme}.png`, fullPage: process.env.FULL === "1" });
    }
    await page.close();
  }
}
await b.close(); srv.close(); console.log("shots in", S);
