#!/usr/bin/env node
// Opens the consumer fixture's static export in Chromium and checks what only a browser can: that the
// fixture's reset (in its own layer, declared first) loses to the system's layers, so a Card and a
// Button keep their padding. Run by scripts/check-consumer.sh after the fixture builds.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import { ROOT } from "./lib/tokens.mjs";

const out = path.join(ROOT, "fixtures", "consumer", "out");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  else if (!path.basename(p).includes(".")) p += ".html";
  const file = path.join(out, p);
  if (!file.startsWith(out) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" });
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;

// The built CSS must establish the consumer's layer first.
const css = fs.readdirSync(path.join(out, "_next", "static"), { recursive: true }).filter((f) => String(f).endsWith(".css")).map((f) => fs.readFileSync(path.join(out, "_next", "static", String(f)), "utf8")).join("\n");
const firstLayer = css.match(/@layer\s+([a-z, ]+);/);
const problems = [];
if (!firstLayer || !firstLayer[1].trim().startsWith("reset")) problems.push(`the first layer statement in the built CSS is ${firstLayer ? `"@layer ${firstLayer[1]};"` : "missing"}; expected it to begin with reset`);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(`${base}/`, { waitUntil: "load" });
const m = await page.evaluate(() => {
  const cs = (el) => getComputedStyle(el);
  const card = document.querySelector(".ht-card");
  const button = document.querySelector("button.ht-button");
  const row = document.querySelector(".ht-thumbnail-row");
  return {
    cardPadding: card && cs(card.querySelector(".ht-card__surface") ?? card).paddingLeft,
    buttonPadding: button && cs(button).paddingLeft + " " + cs(button).paddingTop,
    rowPadding: row && cs(row).paddingLeft,
    // The reset itself applies: an h2 has no user-agent margin left (the base is not loaded here).
    resetApplied: cs(document.body).margin === "0px" && cs(document.querySelector("main h2")).margin === "0px",
  };
});
// Layout: at phone width the card's visible box (surface plus offset) stays inside its layout box with equal
// space on both sides; the gap under a card is the same with the offset on and off; the first thumbnail
// lines up with the heading above the list; nothing scrolls sideways.
const layout = await page.evaluate(() => {
  const r = (el) => el.getBoundingClientRect();
  const main = r(document.querySelector("main"));
  const on = document.querySelector("#card-on"), off = document.querySelector("#card-off");
  const onSurface = on.querySelector(".ht-card__surface");
  const offsetPx = parseFloat(getComputedStyle(onSurface).boxShadow.match(/(\d+(?:\.\d+)?)px/)?.[1] ?? "0");
  const gapUnder = (card) => r(card.nextElementSibling).top - r(card).bottom;
  const heading = document.querySelector("main h2");
  const thumb = document.querySelector(".ht-thumbnail-row .ht-thumbnail");
  return {
    leftSpace: r(on).left - main.left,
    rightSpace: main.right - (r(onSurface).right + offsetPx),
    visualInsideBox: r(onSurface).right + offsetPx <= r(on).right + 0.5 && r(onSurface).bottom + offsetPx <= r(on).bottom + 0.5,
    gapOn: gapUnder(on),
    gapOff: gapUnder(off),
    thumbLeft: r(thumb).left,
    headingLeft: r(heading).left,
    scrollWidth: document.scrollingElement.scrollWidth,
    innerWidth,
  };
});
// Layout helpers at phone width: the container's side padding is the page margin (16), the stack's gap is
// the named step, every grid item takes the full width, and the section heading is heading/2 whatever its level.
const helpers = await page.evaluate(() => {
  const cs = (el) => getComputedStyle(el);
  const r = (el) => el.getBoundingClientRect();
  const main = document.querySelector("main.ht-container");
  const stack = document.querySelector(".fixture-stack");
  const kids = [...stack.children];
  const grid = document.querySelector(".fixture-grid");
  const items = [...grid.children];
  const heading = document.querySelector("#fixture-section .ht-section__heading");
  // heading/2 steps down on phones, so compare with the token rather than a fixed px.
  const probe = document.createElement("span");
  probe.style.fontSize = "var(--ht-heading-2-font-size)";
  document.body.append(probe);
  const heading2Size = cs(probe).fontSize;
  probe.remove();
  return {
    heading2Size,
    containerPadding: cs(main).paddingLeft,
    stackGap: r(kids[1]).top - r(kids[0]).bottom,
    gridItemsFullWidth: items.every((i) => Math.abs(r(i).width - r(grid).width) < 0.5),
    sectionMargin: cs(document.querySelector("#fixture-section")).marginTop + " " + cs(document.querySelector("#fixture-section")).paddingTop,
    sectionsGap: (() => { const [a, b] = document.querySelector(".fixture-sections").children; return r(b).top - r(a).bottom; })(),
    readingPadding: cs(document.querySelector(".fixture-reading")).paddingLeft,
    readingEdge: r(document.querySelector(".fixture-reading")).left - r(main).left,
    gridLgFullWidth: [...document.querySelector(".fixture-grid-lg").children].every((i) => Math.abs(r(i).width - r(document.querySelector(".fixture-grid-lg")).width) < 0.5),
    headingTag: heading.tagName,
    headingSize: cs(heading).fontSize,
  };
});
if (helpers.containerPadding !== "16px") problems.push(`Container side padding is ${helpers.containerPadding} at phone width, expected 16px (layout/page/margin on phones)`);
if (Math.abs(helpers.stackGap - 24) > 0.5) problems.push(`Stack gap="lg" measures ${helpers.stackGap}px, expected 24px`);
if (!helpers.gridItemsFullWidth) problems.push("Grid items do not take the full width at phone width");
if (helpers.sectionMargin !== "0px 0px") problems.push(`Section carries its own space (margin-top padding-top: ${helpers.sectionMargin}); expected none`);
if (Math.abs(helpers.sectionsGap - 48) > 0.5) problems.push(`two Sections in a section-gap Stack are ${helpers.sectionsGap}px apart at phone width; expected 48px, a single section gap`);
if (helpers.readingPadding !== "0px" || Math.abs(helpers.readingEdge - 16) > 0.5) problems.push(`a reading Container nested in the page Container has padding ${helpers.readingPadding} and sits ${helpers.readingEdge}px from the page edge; expected 0px and 16px (one margin)`);
if (!helpers.gridLgFullWidth) problems.push("Grid collapse=\"lg\" items do not take the full width at phone width");
if (helpers.headingTag !== "H3" || helpers.headingSize !== helpers.heading2Size) problems.push(`Section heading is ${helpers.headingTag} at ${helpers.headingSize}; expected H3 at ${helpers.heading2Size} (heading/2 at this width)`);
// Navigation at phone width: the arrow is hidden from assistive technology, the current link is marked,
// and the pager stacks with next first.
const navigation = await page.evaluate(() => {
  const r = (el) => el.getBoundingClientRect();
  const back = document.querySelector('.fixture-nav a[href="/work"]');
  const icon = back.querySelector("svg");
  const current = document.querySelector('.fixture-nav a[href="/"]');
  const pager = document.querySelector(".fixture-pager");
  const prev = pager.querySelector(".ht-pager__side--previous"), next = pager.querySelector(".ht-pager__side--next");
  return {
    iconHidden: icon?.getAttribute("aria-hidden") === "true",
    iconStroke: icon && getComputedStyle(icon).stroke === getComputedStyle(back).color,
    currentMarked: current.getAttribute("aria-current") === "page" && getComputedStyle(current).textDecorationLine.includes("underline"),
    nextFirstOnPhone: r(next).top < r(prev).top,
    pagerLinks: pager.querySelectorAll("a[href]").length,
  };
});
if (!navigation.iconHidden) problems.push("the NavLink arrow is not hidden from assistive technology");
if (!navigation.iconStroke) problems.push("the NavLink arrow does not take the link's colour");
if (!navigation.currentMarked) problems.push("the current NavLink is not marked aria-current and underlined");
// The bars: landmarks, the current page, one row at phone width for the Top bar, stacked texts for the Footer bar.
const bars = await page.evaluate(() => {
  const top = document.querySelector(".fixture-top-bar"), foot = document.querySelector(".fixture-footer-bar");
  const brand = top.querySelector(".ht-top-bar__brand"), links = [...top.querySelectorAll(".ht-top-bar__links a")];
  const r = (e) => e.getBoundingClientRect();
  const name = foot.querySelector(".ht-footer-bar__name"), line = foot.querySelector(".ht-footer-bar__line");
  return {
    header: top.tagName === "HEADER" && top.parentElement.closest("main, article, section, aside") === null,
    nav: top.querySelector("nav")?.getAttribute("aria-label") === "Site",
    current: links.filter((a) => a.getAttribute("aria-current") === "page").map((a) => a.getAttribute("href")),
    oneRow: links.every((a) => Math.abs(r(a).top + r(a).height / 2 - (r(brand).top + r(brand).height / 2)) < 4),
    dividers: top.querySelectorAll(".ht-divider--strong[aria-hidden='true']").length,
    footer: foot.tagName === "FOOTER" && foot.parentElement.closest("main, article, section, aside") === null,
    stacked: r(line).top >= r(name).bottom - 1,
    footLink: foot.querySelector(".ht-footer-bar__line a")?.getAttribute("href"),
  };
});
if (!bars.header || !bars.nav) problems.push(`the Top bar is not a header landmark with a labelled navigation (${JSON.stringify(bars)})`);
if (bars.current.join() !== "/") problems.push(`the Top bar's current link should be "/" only, got ${bars.current.join(",")}`);
if (!bars.oneRow) problems.push("the Top bar's links do not sit on one row with the brand at phone width");
if (bars.dividers !== 1) problems.push(`the Top bar has ${bars.dividers} decorative strong dividers, expected 1 beneath the bar`);
if (!bars.footer || bars.footLink !== "/writing") problems.push(`the Footer bar is not a footer landmark with its link through Next Link (${JSON.stringify(bars)})`);
if (!bars.stacked) problems.push("the Footer bar's texts do not stack at phone width");
if (!navigation.nextFirstOnPhone) problems.push("the Pager does not stack next-first at phone width");
if (navigation.pagerLinks !== 2) problems.push(`the Pager rendered ${navigation.pagerLinks} links through Next Link; expected 2`);
// Cell field: the mask works (live cells in the token colour, gaps transparent), the active field runs,
// the still one is paused, the frame's centre is clear, the Loader paints the accent, and reduced motion
// stops everything. Pixels come from screenshots decoded with pngjs.
const pixelsOf = async (selector) => {
  const el = await page.$(selector);
  const buf = await el.screenshot({ type: "png" });
  const img = PNG.sync.read(buf);
  const colours = new Map();
  for (let i = 0; i < img.data.length; i += 4) { const k = `${img.data[i]},${img.data[i + 1]},${img.data[i + 2]}`; colours.set(k, (colours.get(k) ?? 0) + 1); }
  return { img, colours: [...colours.entries()].sort((a, b) => b[1] - a[1]) };
};
const rgb = (css) => { const m = css.match(/\d+/g); return m ? m.slice(0, 3).join(",") : css; };
const fieldInfo = await page.evaluate(() => {
  const cs = (el, pseudo) => getComputedStyle(el, pseudo);
  const probe = (v) => { const p = document.createElement("span"); p.style.color = v; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; };
  const layer = (sel) => document.querySelector(sel + " .ht-cell-field__layer");
  const anims = (el) => el.getAnimations({ subtree: true }).map((a) => ({ name: a.animationName, state: a.playState }));
  const still = document.querySelector(".fixture-field-still"), loader = document.querySelector(".fixture-loader");
  const text = still.querySelector(".fixture-field-text");
  still.scrollIntoView({ block: "center" }); // elementFromPoint needs the field in the viewport
  return {
    pageBg: cs(document.documentElement).backgroundColor,
    cell: probe("var(--ht-color-surface-cell)"), cellQuiet: probe("var(--ht-color-surface-cell-quiet)"), accent: probe("var(--ht-color-accent-default)"),
    stillFill: cs(layer(".fixture-field-still"), "::before").backgroundColor, activeFill: cs(layer(".fixture-field-active"), "::before").backgroundColor,
    stillAnims: anims(still),
    layerVisibility: cs(layer(".fixture-field-still")).contentVisibility,
    textAbove: (() => { const r = text.getBoundingClientRect(); const top = document.elementFromPoint(r.left + 2, r.top + 2); return top === text || text.contains(top); })(),
    loaderRole: loader.getAttribute("role"), layerHidden: layer(".fixture-field-active").getAttribute("aria-hidden"),
    // content-visibility on the layer must change nothing about the children's layout
    layoutSame: (() => { const r = (el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].join(","); }; const before = r(text) + "|" + r(still); layer(".fixture-field-still").style.contentVisibility = "visible"; const after = r(text) + "|" + r(still); layer(".fixture-field-still").style.contentVisibility = ""; return before === after; })(),
  };
});
if (!fieldInfo.layoutSame) problems.push("content-visibility on the field layer changes the children's layout");
// Back panels: the page's dots (the .ht-page-grid layer on html::before) run over a panel's fill, one set of dots at
// one lattice, whatever the panel's position or the scroll offset; inside a transformed ancestor the panel is plain.
const dotCentres = (img, rect, dot) => {
  const L = Math.max(0, rect.left | 0), T = Math.max(0, rect.top | 0), R = Math.min(img.width, rect.right | 0), B = Math.min(img.height, rect.bottom | 0);
  const W = R - L, H = B - T; if (W <= 0 || H <= 0) return [];
  const m = new Uint8Array(W * H);
  for (let y = T; y < B; y++) for (let x = L; x < R; x++) { const i = (y * img.width + x) * 4; if (Math.abs(img.data[i] - dot[0]) + Math.abs(img.data[i + 1] - dot[1]) + Math.abs(img.data[i + 2] - dot[2]) <= 28) m[(y - T) * W + (x - L)] = 1; }
  const pts = [], seen = new Uint8Array(W * H);
  for (let s = 0; s < W * H; s++) { if (!m[s] || seen[s]) continue; const q = [s]; seen[s] = 1; let sx = 0, sy = 0, n = 0; while (q.length) { const k = q.pop(); const x = k % W, y = (k / W) | 0; sx += x; sy += y; n++; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const nk = ny * W + nx; if (m[nk] && !seen[nk]) { seen[nk] = 1; q.push(nk); } } } if (n >= 3) pts.push([L + sx / n, T + sy / n]); }
  return pts;
};
const lattice = (v, pitch) => { const d = ((v % pitch) + pitch) % pitch; return Math.min(d, pitch - d); };
const count = (img, rect, col, tol) => { let n = 0; for (let y = Math.max(0, rect.top | 0); y < Math.min(img.height, rect.bottom | 0); y++) for (let x = Math.max(0, rect.left | 0); x < Math.min(img.width, rect.right | 0); x++) { const i = (y * img.width + x) * 4; if (Math.abs(img.data[i] - col[0]) + Math.abs(img.data[i + 1] - col[1]) + Math.abs(img.data[i + 2] - col[2]) <= tol) n++; } return n; };
{
  const pitch = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ht-layout-grid-dot-pitch")) * 16);
  const dotRgb = (await page.evaluate(() => { const p = document.createElement("span"); p.style.color = "var(--ht-color-surface-dot)"; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; })).match(/\d+/g).map(Number);
  const panelRgb = (await page.evaluate(() => { const p = document.createElement("span"); p.style.color = "var(--ht-color-surface-panel)"; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; })).match(/\d+/g).map(Number);
  const tintRgb = (await page.evaluate(() => { const p = document.createElement("span"); p.style.color = "var(--ht-color-surface-panel-tint)"; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; })).match(/\d+/g).map(Number);
  const noteRgb = (await page.evaluate(() => { const p = document.createElement("span"); p.style.color = "var(--ht-color-surface-panel-note)"; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; })).match(/\d+/g).map(Number);
  const rectOf = (sel) => page.$eval(sel, (el) => { const r = el.getBoundingClientRect(); return { left: r.left + 2, top: r.top + 2, right: r.right - 2, bottom: r.bottom - 2 }; });
  const pageLayer = await page.evaluate(() => { const cs = getComputedStyle(document.documentElement, "::before"); return { z: cs.zIndex, h: parseFloat(cs.height), doc: document.documentElement.scrollHeight, onHtml: getComputedStyle(document.documentElement).backgroundImage }; });
  if (pageLayer.z !== "-1" || Math.abs(pageLayer.h - pageLayer.doc) > 1) problems.push(`the .ht-page-grid layer is not html::before at z-index -1 over the whole document (z ${pageLayer.z}, ${pageLayer.h}px of ${pageLayer.doc}px)`);
  if (pageLayer.onHtml !== "none") problems.push("html still carries the dots as its own background");
  for (const [sel, fill, label] of [[".fixture-panel", panelRgb, "the back panel"], [".fixture-panel-tint", tintRgb, "the tinted back panel (13px off the grid)"], [".fixture-panel-note", noteRgb, "the note panel nested in another panel"], [".fixture-panel-outer", panelRgb, "the outer panel around the note"]]) {
    await page.$eval(sel, (el) => el.scrollIntoView({ block: "center" })); await page.waitForTimeout(100);
    const base = await page.evaluate(() => scrollY);
    for (const extra of [0, 7]) {
      await page.evaluate((y) => scrollTo(0, y), base + extra); await page.waitForTimeout(100);
      const sy = await page.evaluate(() => scrollY); const img = PNG.sync.read(await page.screenshot({ type: "png" })); const r = await rectOf(sel);
      const pts = dotCentres(img, r, dotRgb); const on = pts.filter(([x, y]) => lattice(x, pitch) <= 1 && lattice(y + sy, pitch) <= 1).length;
      const fillPx = count(img, r, fill, 6);
      if (pts.length < 8 || on !== pts.length) problems.push(`${label} at scroll ${sy}: ${pts.length} dots over it, ${on} on the page's ${pitch}px lattice`);
      if (fillPx < 1000) problems.push(`${label} paints no ${fill.join(",")} fill`);
    }
  }
  await page.$eval(".fixture-panel-transformed", (el) => el.scrollIntoView({ block: "center" })); await page.waitForTimeout(100);
  const img = PNG.sync.read(await page.screenshot({ type: "png" })); const r = await rectOf(".fixture-panel-transformed");
  const pts = dotCentres(img, r, dotRgb), fillPx = count(img, r, panelRgb, 6);
  if (pts.length !== 0 || fillPx < 1000) problems.push(`a back panel inside a transformed ancestor should be plain: ${pts.length} dots over it, ${fillPx} fill pixels`);
}
// The page's dotted grid sits behind the fields, so it is turned off for the pixel reads: only the field and the
// plain page colour remain. The dots are the .ht-page-grid layer on html::before.
await page.evaluate(() => { const st = document.createElement("style"); st.id = "fixture-no-dots"; st.textContent = "html.ht-page-grid::before { display: none !important }"; document.head.append(st); });
// content-visibility: auto skips off-screen layers (their animations do not run), so each field is scrolled into
// view and given two frames before its animations are read.
const animsOf = async (sel) => { await page.$eval(sel, (el) => el.scrollIntoView({ block: "center" })); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); return page.$eval(sel, (el) => el.getAnimations({ subtree: true }).map((a) => a.playState)); };
fieldInfo.activeAnims = (await animsOf(".fixture-field-active")).map((state) => ({ state }));
fieldInfo.frameAnims = (await animsOf(".fixture-field-frame")).map((state) => ({ state }));
fieldInfo.loaderAnims = (await animsOf(".fixture-loader")).map((state) => ({ state }));
const stillPx = await pixelsOf(".fixture-field-active");
const framePx = await pixelsOf(".fixture-field-frame");
const loaderPx = await pixelsOf(".fixture-loader .ht-cell-field");
const has = (px, colour) => px.colours.some(([k]) => k === rgb(colour));
if (!has(stillPx, fieldInfo.cell)) problems.push(`the active field paints no pixel in surface/cell (${fieldInfo.cell}); top colours ${stillPx.colours.slice(0, 3).map(([k, n]) => `${k}×${n}`).join(" ")}`);
if (!has(stillPx, fieldInfo.pageBg)) problems.push("the active field's gaps are not transparent (no page-colour pixels)");
if (stillPx.colours.length > 3) problems.push(`the active field has ${stillPx.colours.length} colours; expected the cell colour and the page behind it (crisp cells, no blending)`);
if (!has(framePx, fieldInfo.cell)) problems.push("the frame variant paints no pixel in surface/cell");
// the frame's centre: a 256x128 box has 40px bands, so the centre strip (y 40..88, x 40..216) must be page colour
// only; two pixels in from the band edge, because the clip edge is anti-aliased when the box sits at a fractional offset
{ const { img } = framePx; let wrong = 0; for (let y = 43; y < 85; y++) for (let x = 43; x < 213; x++) { const i = (y * img.width + x) * 4; if (`${img.data[i]},${img.data[i + 1]},${img.data[i + 2]}` !== rgb(fieldInfo.pageBg)) wrong++; } if (wrong) problems.push(`the frame's centre has ${wrong} painted pixels; expected none`); }
if (!has(loaderPx, fieldInfo.accent)) problems.push(`the Loader paints no pixel in accent/default (${fieldInfo.accent}); top colours ${loaderPx.colours.slice(0, 3).map(([k, n]) => `${k}×${n}`).join(" ")}`);
if (rgb(fieldInfo.stillFill) !== rgb(fieldInfo.cellQuiet)) problems.push(`the quiet field's fill is ${fieldInfo.stillFill}, expected surface/cell-quiet ${fieldInfo.cellQuiet}`);
// Short fields: a 4-cell still band two tiles wide shows the dense slice (15 to 20 percent of its layer in the cell
// colour; a width that cuts a tile varies with what the partial tile shows), and an anchored band paints a whole 2 by 2
// block flush with each end of its whole-cell layer at a width that is not a multiple of 8, centred on its height.
{
  const cellPx = 8;
  for (const [sel, anchored] of [[".fixture-field-short", false], [".fixture-field-rule", true]]) {
    await page.$eval(sel, (el) => el.scrollIntoView({ block: "center" })); await page.waitForTimeout(150);
    // the layer's rect, rounded to whole pixels: the anchored layer is centred by auto margins, so its edges can sit on a half pixel
    const r = await page.$eval(`${sel} .ht-cell-field__layer`, (el) => { const b = el.getBoundingClientRect(); return { left: Math.round(b.left), top: Math.round(b.top), right: Math.round(b.right), bottom: Math.round(b.bottom), width: Math.round(b.width), height: Math.round(b.height) }; });
    const img = PNG.sync.read(await page.screenshot({ type: "png" }));
    const cell = fieldInfo.cell.match(/\d+/g).map(Number);
    // density over the first whole tile (256px): the slice itself, whatever the band's width
    const tile = { left: r.left, top: r.top, right: r.left + 256, bottom: r.bottom };
    const filled = count(img, tile, cell, 12) / (256 * r.height);
    if (anchored) {
      if (Math.round(r.width) !== 301 || Math.round(r.height) !== 32) problems.push(`the anchored band's layer is ${r.width}x${r.height}, expected the box's own 301x32 so the band lines up with what sits above it`);
      const y0 = r.top + (r.height - 2 * cellPx) / 2;
      const block = (x0) => count(img, { left: x0, top: y0, right: x0 + 2 * cellPx, bottom: y0 + 2 * cellPx }, cell, 12);
      const start = block(r.left), end = block(r.right - 2 * cellPx);
      if (start < 250 || end < 250) problems.push(`the anchored band's end blocks are not whole 2 by 2 blocks flush with its ends (${start} and ${end} of 256 pixels)`);
      const beyond = count(img, { left: r.right + 1, top: r.top, right: r.right + 5, bottom: r.bottom }, cell, 12);
      if (beyond > 0) problems.push("cells paint beyond the anchored band's whole-cell layer");
    } else if (filled < 0.15 || filled > 0.2) problems.push(`a 4-cell still band is ${(filled * 100).toFixed(1)}% filled over a tile; expected 15 to 20 percent`);
  }
}
// the two tones paint their roles, in both themes
// Switching the theme eases the fill over the field's settle duration (400ms), so each read waits for it.
const settle = () => page.waitForTimeout(600);
const tones = async (theme) => {
  await page.evaluate((t) => { if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme"); }, theme);
  await settle();
  const roles = await page.evaluate(() => { const probe = (v) => { const p = document.createElement("span"); p.style.color = v; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; }; return { cell: probe("var(--ht-color-surface-cell)"), quiet: probe("var(--ht-color-surface-cell-quiet)") }; });
  const d = await pixelsOf(".fixture-field-active"), q = await pixelsOf(".fixture-field-quiet-active");
  return { roles, defaultOk: has(d, roles.cell), quietOk: has(q, roles.quiet), distinct: rgb(roles.cell) !== rgb(roles.quiet) };
};
for (const theme of ["light", "dark"]) { const t = await tones(theme); if (!t.defaultOk || !t.quietOk || !t.distinct) problems.push(`${theme}: default tone paints surface/cell ${t.defaultOk}, quiet tone paints surface/cell-quiet ${t.quietOk}, roles distinct ${t.distinct}`); }
await page.evaluate(() => document.documentElement.removeAttribute("data-theme"));
await settle();
if (!fieldInfo.activeAnims.some((a) => a.state === "running")) problems.push("the active field has no running animation");
if (fieldInfo.stillAnims.some((a) => a.state === "running")) problems.push("the still field has a running animation; expected paused");
if (!fieldInfo.frameAnims.some((a) => a.state === "running") || !fieldInfo.loaderAnims.some((a) => a.state === "running")) problems.push("the frame field or the Loader has no running animation");
if (fieldInfo.layerVisibility !== "auto") problems.push(`the field layer's content-visibility is ${fieldInfo.layerVisibility}, expected auto`);
if (!fieldInfo.textAbove) problems.push("the text on a still field is not above the field");
if (fieldInfo.loaderRole !== "status" || fieldInfo.layerHidden !== "true") problems.push("the Loader is not a status or the field layer is not aria-hidden");
// The frame holds its content and shows whole cells: at phone width the padding is space/600 (32px) and the
// band 1 then 2 cells; the layer is a whole number of cells and centred; the children's box is inset by the
// padding exactly. Colours: a custom colour paints its cells; a range paints several colours.
const frameMeasure = async () => page.evaluate(() => {
  const cs = getComputedStyle; const r = (el) => el.getBoundingClientRect();
  const f = document.querySelector(".fixture-field-odd-frame"), layer = f.querySelector(".ht-cell-field__layer"), text = f.querySelector(".fixture-frame-text");
  f.scrollIntoView({ block: "center" });
  const fr = r(f), lr = r(layer), tr = r(text);
  const px = (v) => { const p = document.createElement("div"); p.style.width = v; document.body.append(p); const w = getComputedStyle(p).width; p.remove(); return w; };
  return { padding: cs(f).paddingLeft, textInset: [tr.left - fr.left, tr.top - fr.top], layerSize: [lr.width, lr.height], layerOffset: [lr.left - fr.left, lr.top - fr.top], boxSize: [fr.width, fr.height], bandOuter: px(cs(layer).getPropertyValue("--_ht-band-outer").trim()), bandInner: px(cs(layer).getPropertyValue("--_ht-band-inner").trim()), rounds: CSS.supports("inline-size: round(down, 100%, 8px)") };
});
const fm = await frameMeasure();
if (fm.padding !== "32px" || fm.textInset[0] !== 32 || fm.textInset[1] !== 32) problems.push(`frame at phone width: padding ${fm.padding}, text inset ${fm.textInset.join("x")}; expected 32px on both`);
if (fm.bandOuter !== "8px" || fm.bandInner !== "24px") problems.push(`frame bands at phone width are ${fm.bandOuter}/${fm.bandInner}; expected 8px/24px (1 cell, then 2)`);
if (fm.rounds) {
  if (fm.layerSize[0] % 8 || fm.layerSize[1] % 8) problems.push(`frame layer is ${fm.layerSize.join("x")}; expected whole cells of 8px`);
  if (Math.abs(fm.layerOffset[0] - (fm.boxSize[0] - fm.layerSize[0]) / 2) > 0.5 || Math.abs(fm.layerOffset[1] - (fm.boxSize[1] - fm.layerSize[1]) / 2) > 0.5) problems.push("frame layer is not centred in its box");
  // by pixels: the outermost painted column and row of the frame fall on whole cells (a full 8px run at the layer's edge)
  const fpx = await pixelsOf(".fixture-field-odd-frame");
  const img = fpx.img, bg = rgb(fieldInfo.pageBg), px = (x, y) => { const i = (y * img.width + x) * 4; return `${img.data[i]},${img.data[i + 1]},${img.data[i + 2]}`; };
  let outside = 0; for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) { if (px(x, y) === bg) continue; const inLayer = x >= Math.floor(fm.layerOffset[0]) - 1 && x < Math.ceil(fm.layerOffset[0] + fm.layerSize[0]) + 1 && y >= Math.floor(fm.layerOffset[1]) - 1 && y < Math.ceil(fm.layerOffset[1] + fm.layerSize[1]) + 1; if (!inLayer) outside++; }
  if (outside) problems.push(`frame: ${outside} painted pixels outside the whole-cell layer`);
} else problems.push("this Chromium does not support CSS round(); the whole-cell check could not run");
const colourPx = await pixelsOf(".fixture-field-colour");
const rangePx = await pixelsOf(".fixture-field-range");
const loaderColourPx = await pixelsOf(".fixture-loader-colour .ht-cell-field");
const working = await page.evaluate(() => { const p = document.createElement("span"); p.style.color = "var(--ht-color-status-working-subtle)"; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; });
const workingFill = await page.evaluate(() => { const p = document.createElement("span"); p.style.color = "var(--ht-color-status-working-fill)"; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; });
if (!has(colourPx, working)) problems.push(`a field with color=status/working/subtle paints no pixel in it (${working}); top colours ${colourPx.colours.slice(0, 3).map(([k, n]) => `${k}×${n}`).join(" ")}`);
const rangeColours = rangePx.colours.filter(([k]) => k !== rgb(fieldInfo.pageBg));
if (rangeColours.length < 6) problems.push(`a field with a range paints ${rangeColours.length} cell colours; expected a gradient (6 or more)`);
if (!has(loaderColourPx, workingFill)) problems.push(`a Loader with color=status/working/fill paints no pixel in it (${workingFill})`);
// Edge: density falls away from the live edge in three bands, the area beyond the reach is clear, and the
// content is inset by the reach plus one cell. Measured at both widths: at phone width start/end become top
// with a reach of twelve cells; at 800px the end edge has a reach of a third of the box.
const edgeMeasure = async () => page.evaluate(() => {
  const f = document.querySelector(".fixture-field-edge"); f.scrollIntoView({ block: "center" });
  const r = (el) => el.getBoundingClientRect(); const fr = r(f), lr = r(f.querySelector(".ht-cell-field__layer"));
  const cs = getComputedStyle(f.querySelector(".ht-cell-field__content"));
  return { box: [fr.width, fr.height], padding: { top: cs.paddingTop, right: cs.paddingRight, left: cs.paddingLeft, bottom: cs.paddingBottom }, layer: [lr.left - fr.left, lr.top - fr.top, lr.width, lr.height] };
});
// Thinning is checked over the whole layer with the clips removed and the surfaces shown one at a time (a
// single band of a single frame is too few cells to compare); placement is checked with the clips on: each
// band region holds cells, and nothing lives beyond the reach.
const edgeThinning = async () => {
  const cellColour = rgb(fieldInfo.cell);
  const density = async () => { const { img } = await pixelsOf(".fixture-field-edge"); let n = 0, t = 0; for (let i = 0; i < img.data.length; i += 4) { t++; if (`${img.data[i]},${img.data[i + 1]},${img.data[i + 2]}` === cellColour) n++; } return n / t; };
  const show = async (which) => page.addStyleTag({ content: `.fixture-field-edge .ht-cell-field__layer::before, .fixture-field-edge .ht-cell-field__layer::after, .fixture-field-edge .ht-cell-field__young::before { clip-path: none !important; display: none !important; } .fixture-field-edge ${which} { display: block !important; } .fixture-field-edge .fixture-edge-text { visibility: hidden; }` });
  const a = await show(".ht-cell-field__layer::before"); const all = await density(); await a.evaluate((e) => e.remove());
  const b = await show(".ht-cell-field__layer::after"); const three = await density(); await b.evaluate((e) => e.remove());
  const c = await show(".ht-cell-field__young::before"); const one = await density(); await c.evaluate((e) => e.remove());
  return { all, three, one };
};
const edgePlacement = async (axis, fromEnd, reach, band) => {
  const { img } = await pixelsOf(".fixture-field-edge"); const cellColour = rgb(fieldInfo.cell);
  const painted = (x0, x1, y0, y1) => { let n = 0, t = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * img.width + x) * 4; t++; if (`${img.data[i]},${img.data[i + 1]},${img.data[i + 2]}` === cellColour) n++; } return n / t; };
  const span = axis === "x" ? img.width : img.height;
  const seg = (a, b) => (axis === "x" ? (fromEnd ? painted(span - b, span - a, 8, img.height - 8) : painted(a, b, 8, img.height - 8)) : fromEnd ? painted(8, img.width - 8, span - b, span - a) : painted(8, img.width - 8, a, b));
  return { band1: seg(0, band), band2: seg(band, 2 * band), band3: seg(2 * band, reach), beyond: seg(reach + 8, reach + 40) };
};
const thinning = await edgeThinning();
if (!(thinning.all > thinning.three && thinning.three > thinning.one && thinning.one > 0)) problems.push(`edge: the three surfaces do not thin (all ${(thinning.all * 100).toFixed(1)}%, three steps ${(thinning.three * 100).toFixed(1)}%, one step ${(thinning.one * 100).toFixed(1)}%)`);
// phone width (390): end behaves as top, reach 96px, bands of 32px; content padded 104px on top
const ePhone = await edgeMeasure();
if (ePhone.padding.top !== "104px" || ePhone.padding.right !== "0px") problems.push(`edge at phone width: content padding top ${ePhone.padding.top}, right ${ePhone.padding.right}; expected 104px (twelve cells plus one) and 0px`);
const dPhone = await edgePlacement("y", false, 96, 32);
if (!(dPhone.band1 > 0 && dPhone.band2 > 0 && dPhone.band3 > 0)) problems.push(`edge at phone width: a band from the top is empty (${JSON.stringify(dPhone)})`);
if (dPhone.beyond > 0) problems.push(`edge at phone width: ${(dPhone.beyond * 100).toFixed(1)}% of the area beyond the reach is painted; expected clear`);
// reduced motion: nothing runs
await page.emulateMedia({ reducedMotion: "reduce" });
const reduced = await page.evaluate(() => document.getAnimations({ subtree: true }).filter((a) => a.animationName?.startsWith("ht-cell")).length);
if (reduced !== 0) problems.push(`${reduced} cell animations run under prefers-reduced-motion: reduce; expected none`);
await page.emulateMedia({ reducedMotion: "no-preference" });
await page.evaluate(() => { document.getElementById("fixture-no-dots")?.remove(); });
await page.setViewportSize({ width: 800, height: 900 });
const tablet = await page.evaluate(() => {
  const r = (el) => el.getBoundingClientRect();
  const full = (sel) => [...document.querySelector(sel).children].every((i) => Math.abs(r(i).width - r(document.querySelector(sel)).width) < 0.5);
  const md = document.querySelector(".fixture-grid");
  const [eight] = md.children;
  return { mdHolds: !full(".fixture-grid") && r(eight).width < r(md).width, lgCollapsed: full(".fixture-grid-lg") };
});
// 800px: the end edge, reach a third of 300 in whole cells = 96px, bands of 32px; content padded 104px at the end
const eWide = await edgeMeasure();
if (eWide.padding.right !== "104px" || eWide.padding.top !== "0px") problems.push(`edge at 800px: content padding right ${eWide.padding.right}, top ${eWide.padding.top}; expected 104px (reach plus one cell) and 0px`);
if (eWide.layer[2] % 8 || eWide.layer[3] % 8 || Math.abs(eWide.layer[0] + eWide.layer[2] - eWide.box[0]) > 0.5) problems.push(`edge at 800px: layer ${eWide.layer.join(",")} in a ${eWide.box.join("x")} box; expected whole cells flush with the end edge`);
const dWide = await edgePlacement("x", true, 96, 32);
if (!(dWide.band1 > 0 && dWide.band2 > 0 && dWide.band3 > 0)) problems.push(`edge at 800px: a band from the end is empty (${JSON.stringify(dWide)})`);
if (dWide.beyond > 0) problems.push(`edge at 800px: ${(dWide.beyond * 100).toFixed(1)}% of the area beyond the reach is painted; expected clear`);
const frameWide = await frameMeasure();
if (frameWide.padding !== "48px" || frameWide.textInset[0] !== 48 || frameWide.textInset[1] !== 48) problems.push(`frame at 800px: padding ${frameWide.padding}, text inset ${frameWide.textInset.join("x")}; expected 48px on both`);
if (frameWide.bandOuter !== "16px" || frameWide.bandInner !== "40px") problems.push(`frame bands at 800px are ${frameWide.bandOuter}/${frameWide.bandInner}; expected 16px/40px (2 cells, then 3)`);
if (!tablet.mdHolds) problems.push("at 800px the default grid should keep its spans (collapse md), but its items are full width");
if (!tablet.lgCollapsed) problems.push("at 800px a Grid with collapse=\"lg\" should be full width, but its items keep their spans");
await page.setViewportSize({ width: 390, height: 844 });
if (Math.abs(layout.leftSpace - layout.rightSpace) > 0.5) problems.push(`card: space on the left is ${layout.leftSpace}px and on the right ${layout.rightSpace}px at phone width; expected equal`);
if (!layout.visualInsideBox) problems.push("card: the offset is drawn outside the card's layout box");
if (Math.abs(layout.gapOn - layout.gapOff) > 0.5) problems.push(`card: the gap under a card is ${layout.gapOn}px with the offset on and ${layout.gapOff}px with it off; expected equal`);
if (Math.abs(layout.thumbLeft - layout.headingLeft) > 0.5) problems.push(`list: the first thumbnail starts at ${layout.thumbLeft}px but the heading at ${layout.headingLeft}px`);
if (layout.scrollWidth > layout.innerWidth) problems.push(`the page scrolls sideways at phone width (${layout.scrollWidth} > ${layout.innerWidth})`);
if (m.cardPadding !== "24px") problems.push(`Card padding is ${m.cardPadding}, expected 24px (inset/lg) with the reset present`);
if (m.buttonPadding !== "24px 12px") problems.push(`Button padding is ${m.buttonPadding}, expected 24px 12px with the reset present`);
if (m.rowPadding !== "16px") problems.push(`ThumbnailRow padding is ${m.rowPadding}, expected 16px with the reset present`);
if (!m.resetApplied) problems.push("the reset itself did not apply (body margin or h2 margin is not 0)");
await browser.close();
server.close();
if (problems.length) {
  console.error(`✗ consumer fixture in the browser:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`✓ consumer fixture in the browser: the reset layer comes first ("@layer ${firstLayer[1]};"), the system's padding survives it, the card reserves its offset (gap ${layout.gapOn}px on and off), the first thumbnail lines up with the heading, no sideways scroll at phone width; Container, Stack, Grid and Section measure as their tokens say; two Sections in a section-gap Stack are one gap apart; a nested reading Container adds no margin; the grid collapses at md by default and at lg on request; the NavLink arrow is decorative and takes the link colour, the current link is marked, the Pager stacks next-first on phones; the Top bar is a header landmark with a labelled navigation, one decorative strong divider beneath, one current link and one row on phones, the Footer bar a footer landmark whose texts stack on phones; the dots are one layer on html::before and run over Back panels on and off the grid and over a note panel nested in another at two scroll offsets while a panel in a transformed ancestor is plain; the Cell field paints live cells in the token colour over a transparent gap in both tones and both themes, a 4-cell band is 15 to 20 percent filled and an anchored band spans its box with whole 2 by 2 blocks flush with both ends, the frame's centre is clear, the Loader paints the accent, still is paused and reduced motion runs nothing; the frame pads its content (32px on phones, 48px wider) and shows whole cells on every side; a colour and a range paint as set; the edge variant thins out over its reach (all ${(thinning.all * 100).toFixed(1)}%, three steps ${(thinning.three * 100).toFixed(1)}%, one step ${(thinning.one * 100).toFixed(1)}% of the layer), is clear beyond it and pads its content, as top on phones and from the end wider`);
