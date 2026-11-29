#!/usr/bin/env node
// Builds the Cell field's frames: Conway's Game of Life on small wrapping tiles, computed here and
// played back by CSS. Writes dist/cells/{field,frame,glider}.png (1-bit strips, one frame per tile
// width) and dist/cells.css (the keyframes that step the mask through the strip forward, then back,
// so the loop closes). Nothing is simulated in the page.
//
// The loop: a soup on a wrapping tile never settles into a long lively cycle, so the script searches
// seeds and start generations for the 32-step window whose live-cell count stays flattest while still
// changing, stores those 33 frames, and the CSS plays 0..32 then 31..1 (64 steps).
//
// The strip is tiled across the box, so if consecutive frames sat side by side a step would read as the
// whole field sliding one tile over. The frames therefore sit in an interleaved order (frame f in slot
// 10f mod 33): one generation is a ten-slot shift, neighbouring tiles are ten generations apart, and a
// second row holds the same frames sixteen generations further on so vertical neighbours differ too.
// The frame variant's inner band is "the cells that died young": frame k minus frame k-3, composited
// from the same strip with two mask layers, so no second strip is needed.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { ROOT } from "./lib/tokens.mjs";

const dist = path.join(ROOT, "dist");
const out = path.join(dist, "cells");
fs.rmSync(out, { recursive: true, force: true }); // no stale strips from earlier runs
fs.mkdirSync(out, { recursive: true });
const tokens = JSON.parse(fs.readFileSync(path.join(dist, "tokens.json"), "utf8")).tokens;
const px = (p) => { const t = tokens.find((x) => x.path === p); if (!t) throw new Error(`token ${p} missing`); return Number(t.value.value ?? t.value); };

const STEPS_PER_SECOND = 7; // the design's 6 to 8
const FIELD = { tile: 32, cell: px("space.200"), frames: 33 }; // 32 cells of 8px = 256px tile; three cells to one dot pitch
const GLIDER = { tile: 5, cell: px("space.100"), frames: 20 }; // the glider returns to its start every 20 steps
const BAND = { outer: 2, inner: 3 }; // frame variant: cells from the edge following the normal rule, then the die-young band
const DIE_YOUNG_AGE = 3;

const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
/** One generation of Life on a torus; ages are kept so a maximum age can be applied. */
function step(g, W, H, maxAge = 0) {
  const n = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; if (g[((y + dy + H) % H) * W + ((x + dx + W) % W)]) c++; }
    const a = g[y * W + x];
    let alive = a ? c === 2 || c === 3 : c === 3;
    if (alive && maxAge && a >= maxAge) alive = false;
    n[y * W + x] = alive ? Math.min(a + 1, 250) : 0;
  }
  return n;
}
const count = (g) => g.reduce((n, v) => n + (v ? 1 : 0), 0);
const soup = (W, H, seed, density) => { const r = rng(seed); return new Uint8Array(W * H).map(() => (r() < density ? 1 : 0)); };

const changed = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (!!a[i] !== !!b[i]) n++; return n; };
/**
 * The flattest lively window of `frames` consecutive generations: among windows whose live count stays
 * above `minMean` and whose frames keep changing (at least `minChange` cells a step on average, so no
 * settled still lifes), the smallest (max - min) / mean of the live count, across seeds and start
 * generations. Returns the frames, the counts and where they came from.
 */
function flattestWindow({ W, H, frames, maxAge = 0, density = 0.35, seeds = 60, warmup = 30, span = 220, floor = 0, minMean = W * H * 0.1, minChange = W * H * 0.05 }) {
  let best = null;
  for (let seed = 1; seed <= seeds; seed++) {
    let g = soup(W, H, seed, density);
    const r = rng(seed * 7919);
    let reseeded = 0;
    const history = [];
    for (let gen = 0; gen < warmup + span; gen++) {
      if (floor && count(g) < floor) { // the fallback: add a few new cells, then continue
        for (let k = 0; k < 6; k++) g[Math.floor(r() * W * H)] = 1;
        reseeded++;
      }
      if (gen >= warmup) history.push(g);
      g = step(g, W, H, maxAge);
    }
    for (let s = 0; s + frames <= history.length; s++) {
      const win = history.slice(s, s + frames);
      const counts = win.map(count);
      const min = Math.min(...counts), max = Math.max(...counts), mean = counts.reduce((a, b) => a + b) / counts.length;
      if (min === 0 || mean < minMean) continue;
      let change = 0; for (let i = 1; i < win.length; i++) change += changed(win[i - 1], win[i]); change /= win.length - 1;
      if (change < minChange) continue;
      const flat = (max - min) / mean;
      if (!best || flat < best.flat) best = { frames: win, counts, min, max, mean: Math.round(mean), flat, change: Math.round(change), seed, start: warmup + s, reseeded };
    }
  }
  return best;
}

// --- PNG strip (1-bit, frames side by side) ---
const crcTable = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (buf) => { let c = -1; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
/** A 1-bit PNG of `rows` rows of tiles; rows[r][slot] is the frame drawn at that slot (null for empty). */
function strip(rows, W, H) {
  const F = rows[0].length, SW = W * F, SH = H * rows.length, rowBytes = Math.ceil(SW / 8);
  const raw = Buffer.alloc((rowBytes + 1) * SH);
  for (let r = 0; r < rows.length; r++) for (let y = 0; y < H; y++) for (let f = 0; f < F; f++) { const frame = rows[r][f]; if (!frame) continue; for (let x = 0; x < W; x++) if (frame[y * W + x]) { const X = f * W + x, Y = r * H + y; raw[Y * (rowBytes + 1) + 1 + (X >> 3)] |= 128 >> (X & 7); } }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(SW, 0); ihdr.writeUInt32BE(SH, 4); ihdr[8] = 1; // 1-bit greyscale: 1 = white = kept by a luminance mask
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// --- the three strips ---
const field = flattestWindow({ W: FIELD.tile, H: FIELD.tile, frames: FIELD.frames });
if (!field) throw new Error("no lively window found for the field");
const FLOOR = 0; // no reseeding was needed: the inner band is derived from the field (see the sheet below)
// The glider: its 20-step orbit on the 5 by 5 torus is exact, so the frames are the orbit itself.
let g = new Uint8Array(GLIDER.tile ** 2);
for (const [x, y] of [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]]) g[y * GLIDER.tile + x] = 1;
const glider = [];
for (let i = 0; i < GLIDER.frames; i++) { glider.push(g); g = step(g, GLIDER.tile, GLIDER.tile); }
if (Buffer.compare(Buffer.from(g.map((v) => (v ? 1 : 0))), Buffer.from(glider[0].map((v) => (v ? 1 : 0)))) !== 0) throw new Error("the glider did not return to its start after 20 steps");

// The sheet: slot(f) = SHIFT*f mod F puts consecutive frames SHIFT slots apart; row 1 holds frame f+ROW_OFFSET
// in the same slot. SHIFT must be coprime with F so every slot is used once.
const F = FIELD.frames, SHIFT = 10, ROW_OFFSET = 16;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
if (gcd(SHIFT, F) !== 1) throw new Error(`SHIFT ${SHIFT} must be coprime with ${F} frames`);
const slot = (f) => (SHIFT * f) % F;
const row0 = Array(F).fill(null), row1 = Array(F).fill(null);
for (let f = 0; f < F; f++) { row0[slot(f)] = field.frames[f]; row1[slot(f)] = field.frames[(f + ROW_OFFSET) % F]; }
// Short fields (under 8 cells tall) show a slice of the tile that reads as a band: the 8-row window, in one
// frame, whose density and whose top four rows' density are both closest to 17.5% (the sketch's 15 to 20
// percent). The CSS offsets the mask to that row and starts the paused loop on that frame (B-083).
// A band's width rarely holds whole tiles, so the slice must also be even across its columns: every prefix of
// 8 to 32 columns (what a narrower band or a partial tile shows) should stay near the target too. The score
// keeps the eight-row and four-row densities inside the 15 to 20 percent band first, then every four-row
// prefix within a wider 13 to 22 percent, then closeness to the target.
const SHORT = { rows: 8, target: 0.175, low: 0.15, high: 0.2, prefixLow: 0.13, prefixHigh: 0.22 };
const rowDensity = (fr, r, h, cols = FIELD.tile) => { let n = 0; for (let y = r; y < r + h; y++) for (let x = 0; x < cols; x++) if (fr[y * FIELD.tile + x]) n++; return n / (h * cols); };
const prefixRange = (fr, r, h) => { let lo = 1, hi = 0; for (let L = 8; L <= FIELD.tile; L++) { const d = rowDensity(fr, r, h, L); lo = Math.min(lo, d); hi = Math.max(hi, d); } return [lo, hi]; };
let shortBest = null;
for (let f = 0; f < F; f++) for (let r = 0; r + SHORT.rows <= FIELD.tile; r++) {
  const fr = field.frames[f];
  const d8 = rowDensity(fr, r, SHORT.rows), d4 = rowDensity(fr, r, 4), p4 = prefixRange(fr, r, 4), p8 = prefixRange(fr, r, SHORT.rows);
  const outside = (v) => Math.max(0, SHORT.low - v, v - SHORT.high);
  const prefixOutside = ([lo, hi]) => Math.max(0, SHORT.prefixLow - lo, hi - SHORT.prefixHigh);
  const score = 5 * (outside(d8) + outside(d4)) + 3 * prefixOutside(p4) + Math.abs(d8 - SHORT.target) + Math.abs(d4 - SHORT.target);
  if (!shortBest || score < shortBest.score) shortBest = { frame: f, row: r, d8, d4, p4, p8, score };
}
// While a short field runs, the same rows pass through every frame: the range they cover.
const shortRange = { d4: [Infinity, 0], d8: [Infinity, 0] };
for (let f = 0; f < F; f++) { const a = rowDensity(field.frames[f], shortBest.row, 4), b = rowDensity(field.frames[f], shortBest.row, SHORT.rows); shortRange.d4 = [Math.min(shortRange.d4[0], a), Math.max(shortRange.d4[1], a)]; shortRange.d8 = [Math.min(shortRange.d8[0], b), Math.max(shortRange.d8[1], b)]; }
const files = {
  field: strip([row0, row1], FIELD.tile, FIELD.tile),
  glider: strip([glider], GLIDER.tile, GLIDER.tile),
};
// What the inner band will show, for the report: frame k minus frame k-3 (cells at most three steps old).
const youngCounts = field.frames.map((fr, k) => { const back = field.frames[(k - 3 + F) % F]; let n = 0; for (let i = 0; i < fr.length; i++) if (fr[i] && !back[i]) n++; return n; });
const oneStepCounts = field.frames.map((fr, k) => { const back = field.frames[(k - 1 + F) % F]; let n = 0; for (let i = 0; i < fr.length; i++) if (fr[i] && !back[i]) n++; return n; });
for (const [name, buf] of Object.entries(files)) fs.writeFileSync(path.join(out, `${name}.png`), buf);
const total = Object.values(files).reduce((n, b) => n + b.length, 0);

// --- the stylesheet: keyframes stepping the mask forward then back; the glider loops on its own ---
// Each step sets two mask positions: the frame itself, and the frame three steps earlier in the loop
// (the second layer the inner band subtracts). Steps are discrete (step-end), so nothing interpolates.
const tilePx = FIELD.tile * FIELD.cell;
const order = [...Array(F).keys(), ...[...Array(F - 2).keys()].map((i) => F - 2 - i)]; // 0..F-1, F-2..1
const n = order.length;
// The y position is a variable: 0 for a normal field, the short slice's row for a field under 8 cells tall.
const pos = (f) => `${-slot(f) * tilePx}px var(--_ht-row)`;
const fieldLoop = { n, css: order.map((f, i) => `  ${((i / n) * 100).toFixed(4)}% { mask-position: ${pos(f)}, ${pos(order[(i - 3 + n) % n])}; }`).join("\n") };
// The edge variant's innermost band: this frame minus the frame one step earlier (cells one step old).
const youngLoop = { css: order.map((f, i) => `  ${((i / n) * 100).toFixed(4)}% { mask-position: ${pos(f)}, ${pos(order[(i - 1 + n) % n])}; }`).join("\n") };
const gliderLoop = { n: GLIDER.frames, css: [...Array(GLIDER.frames).keys()].map((f) => `  ${((f / GLIDER.frames) * 100).toFixed(4)}% { mask-position: ${-f * GLIDER.tile * GLIDER.cell}px 0; }`).join("\n") };
const css = `/**
 * Do not edit directly, this file was auto-generated by scripts/build-cells.mjs and appended to components.css.
 * The Cell field's frames: Life on a ${FIELD.tile} by ${FIELD.tile} wrapping tile, ${F} frames computed by the rule and played
 * forward then back (${n} steps), and a glider on a ${GLIDER.tile} by ${GLIDER.tile} tile (${GLIDER.frames} frames, an exact orbit).
 * The strips are 1-bit PNGs used as luminance masks over the token colour.
 */
@layer components {
  .ht-cell-field__layer {
    --_ht-row: 0px;
    --_ht-cell: ${FIELD.cell}px; /* space/200 */
    --_ht-tile: ${tilePx}px; /* ${FIELD.tile} cells */
    --_ht-band-outer: ${BAND.outer * FIELD.cell}px;
    --_ht-band-inner: ${(BAND.outer + BAND.inner) * FIELD.cell}px;
    --_ht-strip: url("./cells/field.png");
    --_ht-sheet: ${F * tilePx}px ${2 * tilePx}px;
    --_ht-start: ${pos(order[0])}, ${pos(order[n - 3])};
    --_ht-start-young: ${pos(order[0])}, ${pos(order[n - 1])};
    --_ht-animation: ht-cell-field ${(n / STEPS_PER_SECOND).toFixed(3)}s step-end infinite;
    --_ht-animation-young: ht-cell-field-young ${(n / STEPS_PER_SECOND).toFixed(3)}s step-end infinite;
  }
  /* Short fields: the layer is a size container, and under 8 cells tall its pseudo-elements take the slice
     (frame ${shortBest.frame}, rows ${shortBest.row} to ${shortBest.row + SHORT.rows - 1}: ${(shortBest.d8 * 100).toFixed(1)}% filled, the top four rows ${(shortBest.d4 * 100).toFixed(1)}%)
     through a row offset and a negative delay that parks the paused loop on that frame. Over the loop these
     rows run ${(shortRange.d8[0] * 100).toFixed(0)} to ${(shortRange.d8[1] * 100).toFixed(0)}% (eight rows) and ${(shortRange.d4[0] * 100).toFixed(0)} to ${(shortRange.d4[1] * 100).toFixed(0)}% (four). The glider keeps its own strip. */
  .ht-cell-field__layer:not([data-pattern="glider"]) {
    container-type: size;
  }
  @container (max-block-size: ${SHORT.rows * FIELD.cell - 1}px) {
    .ht-cell-field__layer:not([data-pattern="glider"])::before,
    .ht-cell-field__layer:not([data-pattern="glider"])::after,
    .ht-cell-field__young::before {
      --_ht-row: ${-shortBest.row * FIELD.cell}px;
      --_ht-start: ${pos(shortBest.frame)}, ${pos(order[(shortBest.frame - 3 + n) % n])};
      --_ht-start-young: ${pos(shortBest.frame)}, ${pos(order[(shortBest.frame - 1 + n) % n])};
      animation-delay: ${(-((shortBest.frame + 0.5) / n) * (n / STEPS_PER_SECOND)).toFixed(3)}s;
    }
  }
  .ht-cell-field__layer[data-pattern="glider"] {
    --_ht-cell: ${GLIDER.cell}px; /* space/100 */
    --_ht-tile: ${GLIDER.tile * GLIDER.cell}px; /* ${GLIDER.tile} cells */
    --_ht-strip: url("./cells/glider.png");
    --_ht-sheet: ${GLIDER.frames * GLIDER.tile * GLIDER.cell}px ${GLIDER.tile * GLIDER.cell}px;
    --_ht-start: 0 0;
    --_ht-animation: ht-cell-glider ${(GLIDER.frames / STEPS_PER_SECOND).toFixed(3)}s step-end infinite;
  }
  @keyframes ht-cell-field {
${fieldLoop.css}
  }
  @keyframes ht-cell-field-young {
${youngLoop.css}
  }
  @keyframes ht-cell-glider {
${gliderLoop.css}
  }
}
`;
fs.writeFileSync(path.join(dist, "cells.css"), css);

const counts = (w) => `${w.min}..${w.max} live cells (mean ${w.mean}, spread ${(w.flat * 100).toFixed(0)}% of mean${w.change ? `, ${w.change} cells change a step` : ""}), seed ${w.seed}, from generation ${w.start}`;
const pct = (v) => `${(v * 100).toFixed(1)}%`;
console.log(`✓ short fields: frame ${shortBest.frame}, rows ${shortBest.row}..${shortBest.row + SHORT.rows - 1} (${pct(shortBest.d8)} over eight rows, ${pct(shortBest.d4)} over the top four; any prefix of 8 to 32 columns ${pct(shortBest.p4[0])}..${pct(shortBest.p4[1])} over four rows, ${pct(shortBest.p8[0])}..${pct(shortBest.p8[1])} over eight; running, ${pct(shortRange.d8[0])}..${pct(shortRange.d8[1])} and ${pct(shortRange.d4[0])}..${pct(shortRange.d4[1])})`);
console.log(`✓ built dist/cells/: field.png ${files.field.length} B (${FIELD.tile}x${FIELD.tile} cells, ${F} frames in two interleaved rows, ${counts(field)}; cells at most three steps old ${Math.min(...youngCounts)}..${Math.max(...youngCounts)}, one step old ${Math.min(...oneStepCounts)}..${Math.max(...oneStepCounts)}, no reseeding needed), glider.png ${files.glider.length} B; ${total} B in all; loop ${n} steps at ${STEPS_PER_SECOND}/s; dist/cells.css`);
fs.writeFileSync(path.join(out, "report.json"), JSON.stringify({ short: { frame: shortBest.frame, row: shortBest.row, rows: SHORT.rows, density8: shortBest.d8, density4: shortBest.d4, prefix4: shortBest.p4, prefix8: shortBest.p8, running8: shortRange.d8, running4: shortRange.d4 }, steps_per_second: STEPS_PER_SECOND, loop_steps: n, shift: SHIFT, row_offset: ROW_OFFSET, field: { tile: FIELD.tile, cell: FIELD.cell, frames: F, bytes: files.field.length, counts: field.counts, change_per_step: field.change, seed: field.seed, start: field.start }, young: { counts: youngCounts, max_age: DIE_YOUNG_AGE, reseeded: false, floor: FLOOR }, one_step: { counts: oneStepCounts }, glider: { bytes: files.glider.length }, total }, null, 2));
