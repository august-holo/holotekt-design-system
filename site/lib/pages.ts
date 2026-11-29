// One model for every docs page. The HTML page and its Markdown twin are both rendered from a
// Page, so they cannot drift. Foundation pages are built from dist/tokens.json alone: adding a
// token updates the page with no page edits.
import fs from "node:fs";
import path from "node:path";
import {
  changelog,
  componentData,
  consumerRules,
  decisions,
  REPO_URL,
  ROOT,
  luminance,
  modeLabel,
  showSize,
  showValue,
  SITE_URL,
  tokenData,
  version,
  type ComponentInfo,
  type Level,
  type Token,
  type TokenData,
} from "./data";
import { PORTFOLIO_LIVE, PORTFOLIO_URL } from "./flags";

export type Part = { text: string; href?: string } | { token: string; label?: string } | { swatches: string[] };
export type Cell =
  | string
  | { text: string; swatch?: string; code?: boolean; className?: string; style?: Record<string, string>; muted?: boolean }
  | { parts: Part[] }
  | { bar: string; label?: string };

export type Block =
  | { kind: "p"; text: string; muted?: boolean }
  | { kind: "eyebrow"; text: string }
  | { kind: "h2"; text: string; id?: string }
  | { kind: "h3"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "links"; items: { text: string; href: string; note?: string }[]; big?: boolean }
  | { kind: "table"; columns: string[]; rows: Cell[][]; headless?: boolean; widths?: string[]; strongRule?: boolean; reference?: boolean }
  /** Rows of cells that wrap on narrow screens: each cell has a flex basis (a token expression) and a grow factor. */
  | { kind: "rows"; columns: string[]; cells: { basis: string; grow: number }[]; rows: Cell[][]; headless?: boolean; strongRule?: boolean }
  | { kind: "ramp"; name: string; steps: { step: string; path: string; css: string; value: string }[] }
  | { kind: "specimen"; text: string; className?: string; style?: Record<string, string>; label?: string }
  | { kind: "sample"; label?: string; style: Record<string, string>; text?: string; className?: string; inner?: { style?: Record<string, string>; text?: string; className?: string }[] }
  | { kind: "row"; items: Block[] }
  | { kind: "tiles"; items: string[] }
  | { kind: "index"; rows: { title: string; line: string; href: string }[] }
  | { kind: "details"; id: string; summary: string; blocks: Block[] }
  | { kind: "pager"; prev?: { text: string; href: string }; next?: { text: string; href: string } }
  /** A real component rendered by app/live.tsx; the code is what a consumer writes for it. */
  | { kind: "live"; example: LiveId; label: string; code: string }
  /** A pattern example on a full-width strip of the page background, centred, with wide margins. */
  | { kind: "strip"; example: LiveId; label: string; wide?: boolean }
  /** The facts band: a tinted Back panel of equal columns, a label over a line, at the top of a page that states facts. */
  | { kind: "facts"; items: Fact[] }
  /** The decision note: a note-toned Back panel, a label over the note at the reading width. Rendered only where a note exists. */
  | { kind: "note"; label: string; text: string }
  /** Equal columns on the page itself, each a heading, a line and a link. */
  | { kind: "columns"; items: { title: string; text: string; link?: { text: string; href: string } }[] }
  /** A place the system is used: a Back panel with a picture, a heading, a line and a link. */
  | { kind: "showcase"; title: string; text: string; link: { text: string; href: string } }
  /** The home page's opener: the Page opener pattern, with the links that follow its heading. */
  | { kind: "opener"; label: string; heading: string; links: { text: string; href: string }[] }
  | { kind: "md"; markdown: string };

/** One column of a facts band: a label over a line, written out or built from linked parts. */
export type Fact = { label: string; text?: string; parts?: Part[] };

export const LIVE_IDS = ["top-bar-control", "back-panel-nested", "cell-field-band", "top-bar-default", "top-bar-three-links", "top-bar-no-mark", "footer-bar-default", "footer-bar-link", "back-panel-beside-card", "back-panel-tint", "back-panel-reveal", "back-panel-figures", "back-panel-text", "back-panel-contexts", "page-opener-pattern", "page-opener-in-page", "page-opener-phone", "page-header-in-page", "content-arriving-in-page", "card-layout-in-page", "page-header-rule", "page-header-title", "cell-field-edges", "cell-field-colours", "cell-field-frame-padding", "cell-field-states", "cell-field-frame", "cell-field-sequence", "cell-field-texture", "loader", "icon-arrows", "icon-beside-label", "nav-link-states", "nav-link-arrows", "pager-both", "pager-sides", "card-layouts", "layout-container", "layout-stack", "layout-cluster", "layout-grid", "layout-section", "accent-bar", "accent-bar-heading", "button-states", "button-link", "card-offset-on", "card-offset-off", "thumbnail-list", "thumbnail-list-hover", "alignment-guide", "thumbnail-states", "thumbnail-row", "thumbnail-row-hover", "thumbnail-row-focus", "divider-hairline", "divider-strong"] as const;
export type LiveId = (typeof LIVE_IDS)[number];

export interface Page {
  route: string;
  title: string;
  description: string;
  blocks: Block[];
  /** "home": the page opener carries the title; every other page opens with the Page header pattern and its lede. */
  template?: "foundation" | "component" | "pattern" | "bare" | "plain" | "home";
  /** Where the Page header's back link goes. Default: Home. */
  back?: { text: string; href: string };
  /** For component pages: the atomic level, shown in the eyebrow and in llms.txt. */
  level?: Level;
}

// --- foundations --------------------------------------------------------------------------------

export const FOUNDATIONS = ["color", "typography", "spacing", "shape"] as const;
export type Foundation = (typeof FOUNDATIONS)[number];

const FOUNDATION_INFO: Record<Foundation, { title: string; description: string; session: string }> = {
  color: { title: "Color", description: "Colour primitives, the semantic colour roles that alias them, and the contrast pairs the system allows.", session: "color" },
  typography: { title: "Typography", description: "Five font families with one job each, a nine-step size scale, the sizes that step down on small screens, and fourteen text styles as live specimens.", session: "typography" },
  spacing: { title: "Spacing and layout", description: "An eleven-step space scale, the inset and gap roles that alias it, two content widths, two breakpoints, the values that change on phones, and the dotted grid.", session: "spacing and layout" },
  shape: { title: "Shape and elevation", description: "Four corner radii, two border widths, the five border recipes, and tonal elevation: depth is a surface colour with a border on what overlaps. No shadows.", session: "shape and elevation" },
};
export const foundationTitle = (kind: Foundation) => FOUNDATION_INFO[kind].title;

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const word = (n: number, cap = false) => {
  const w = n <= 20 ? WORDS[n] : String(n);
  return cap ? w[0].toUpperCase() + w.slice(1) : w;
};

/** The facts the Foundations index states, counted from the token data so they cannot go stale. */
export function foundationFacts(data: TokenData) {
  const t = data.tokens;
  const colours = t.filter((x) => x.type === "color");
  const ramps = new Set(colours.filter((x) => x.tier === "primitive").map((x) => x.path.split(".").slice(0, 2).join("."))).size;
  const roles = colours.filter((x) => x.tier === "semantic").length;
  const pairs = data.contrastPairs.length;
  const families = t.filter((x) => x.type === "fontFamily").length;
  const sizes = t.filter((x) => x.path.startsWith("font.size.")).length;
  const styles = t.filter((x) => x.type === "typography").length;
  const breakpoints = t.filter((x) => x.path.startsWith("layout.breakpoint.")).length;
  const widths = t.filter((x) => x.path.startsWith("layout.width.")).length;
  const radii = t.filter((x) => x.path.startsWith("radius.")).length;
  const weights = t.filter((x) => x.path.startsWith("border.width.")).length;
  return {
    color: `${word(ramps, true)} ramps and ${roles} roles, in light and dark, with ${pairs} checked contrast pairs.`,
    typography: `${word(families, true)} families with one job each, ${word(sizes)} sizes, ${word(styles)} text styles.`,
    spacing: `One scale on a base of 4, ${word(breakpoints)} breakpoints, ${word(widths)} content widths.`,
    shape: `Tonal surfaces with a border on what overlaps. ${word(radii, true)} radii, ${word(weights)} border weights.`,
  } satisfies Record<Foundation, string>;
}

// --- scenarios ------------------------------------------------------------------------------------

type ScenarioRow = { when: string; use: Part[] };
const scenarios = (): Record<Foundation, ScenarioRow[]> => JSON.parse(fs.readFileSync(path.join(ROOT, "content", "scenarios.json"), "utf8"));

const READING = "var(--ht-layout-width-reading)";
const LABEL = "calc(var(--ht-space-900) + var(--ht-space-800))"; // 160px, the mock's label column

/** The swatches for a colour scenario row: one square per role named in the row, in the order it names them. */
const rowSwatches = (use: Part[]): Part[] => {
  const roles = use.flatMap((p) => ("token" in p ? [p.token] : []));
  return roles.length ? [{ swatches: roles.map((t) => `var(--ht-color-${t.replace(/\//g, "-")})`) }] : [];
};

function scenarioTable(kind: Foundation): Block {
  return {
    kind: "rows",
    columns: ["When you are…", "Use"],
    strongRule: true,
    cells: [{ basis: `calc(${READING} * 0.4)`, grow: 28 }, { basis: READING, grow: 72 }],
    // The colour page shows each role's colour before the names; the other foundations name no colours.
    rows: scenarios()[kind].map((r) => [{ text: r.when }, { parts: kind === "color" ? [...rowSwatches(r.use), ...r.use] : r.use }]),
  };
}

// --- shared cells ---------------------------------------------------------------------------------

const code = (text: string): Cell => ({ text, code: true });
const valueCell = (t: Token): Cell => {
  const text = showValue(t.value);
  return t.type === "color" ? { text, swatch: text, code: true } : { text, code: true };
};
const px = (v: unknown) => (v && typeof v === "object" && "value" in (v as object) ? `${(v as { value: number }).value}px` : showValue(v));

// --- reference tables (unchanged content, now inside <details>) ---------------------------------

function primitiveTable(tokens: Token[]): Block {
  return { kind: "table", reference: true, columns: ["Token", "CSS variable", "Value", "Description"], rows: tokens.map((t) => [code(t.path), code(t.css), valueCell(t), t.description ?? ""]) };
}

function semanticTable(tokens: Token[], modes: string[], allModes: string[]): Block {
  const suffix = (m: string) => {
    const label = modeLabel(m, allModes);
    return label ? ` (${label})` : "";
  };
  const modeCell = (t: Token, m: string): Cell[] => {
    const v = m === "default" ? { value: t.value, alias: t.alias } : t.modes?.[m];
    if (!v) return ["", ""];
    const text = showValue(v.value);
    return [code(v.alias ?? ""), t.type === "color" ? { text, swatch: text, code: true } : code(text)];
  };
  return {
    kind: "table",
    reference: true,
    columns: ["Token", "CSS variable", ...modes.flatMap((m) => [`Aliases${suffix(m)}`, `Value${suffix(m)}`]), "When to use"],
    rows: tokens.map((t) => [code(t.path), code(t.css), ...modes.flatMap((m) => modeCell(t, m)), t.description ?? ""]),
  };
}

function rampSteps(tokens: Token[]) {
  const steps = tokens.map((t) => ({ step: t.path.split(".").pop()!, path: t.path, css: t.css, value: showValue(t.value) }));
  const numeric = steps.every((s) => /^\d+$/.test(s.step));
  return steps.sort((a, b) => (numeric ? Number(a.step) - Number(b.step) : luminance(b.value) - luminance(a.value)));
}

function colorReference(data: TokenData): Block[] {
  const tokens = data.tokens.filter((t) => t.type === "color");
  const primitives = tokens.filter((t) => t.tier === "primitive");
  const semantic = tokens.filter((t) => t.tier === "semantic");
  const blocks: Block[] = [];
  blocks.push({ kind: "h3", text: "Primitives" });
  const groups = new Map<string, Token[]>();
  for (const t of primitives) {
    const key = t.path.split(".").slice(0, 2).join(".");
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }
  for (const [name, list] of groups) {
    blocks.push({ kind: "p", text: name, muted: true });
    blocks.push(primitiveTable(rampSteps(list).map((s) => primitives.find((t) => t.path === s.path)!)));
  }
  blocks.push({ kind: "h3", text: "Semantic tokens" });
  blocks.push(semanticTable(semantic, data.colorModes, data.modes));
  const ratioCol = (m: string) => {
    const label = modeLabel(m, data.modes);
    return label ? `Ratio (${label})` : "Ratio";
  };
  blocks.push({ kind: "h3", text: "Contrast pairs" });
  blocks.push({
    kind: "table",
    reference: true,
    columns: ["Text", "Background", "Minimum", ...data.colorModes.map(ratioCol), "Result"],
    rows: data.contrastPairs.map((p) => [{ text: p.text, swatch: p.textValue, code: true }, { text: p.background, swatch: p.backgroundValue, code: true }, `${p.min}:1`, ...data.colorModes.map((m) => (p.modes[m] ? `${p.modes[m].ratio.toFixed(2)}:1` : "")), p.passes ? "Pass" : "Fail"]),
  });
  if (data.exempt?.length) {
    blocks.push({ kind: "h3", text: "Exempt from contrast pairs" });
    blocks.push({ kind: "table", reference: true, columns: ["Token", "Reason"], rows: data.exempt.map((e) => [code(e.token), e.reason]) });
  }
  if (data.uncovered.length) {
    blocks.push({ kind: "h3", text: "Not covered by a contrast pair" });
    blocks.push({ kind: "list", items: data.uncovered });
  }
  return blocks;
}

function typographyReference(data: TokenData): Block[] {
  const families = data.tokens.filter((t) => t.type === "fontFamily");
  const sizes = data.tokens.filter((t) => t.type === "dimension" && t.path.startsWith("font.size."));
  const steps = data.tokens.filter((t) => t.base === "breakpoint" && t.path.startsWith("text."));
  const styles = orderedStyles(data);
  const mediaModes = data.modes.filter((m) => data.modeCss[m]?.kind === "media");
  const sizeLabel = (m: string) => (m === "default" ? "Desktop" : m[0].toUpperCase() + m.slice(1));
  const blocks: Block[] = [];
  blocks.push({ kind: "h3", text: "Families" });
  blocks.push({ kind: "table", reference: true, columns: ["Token", "CSS variable", "Family", "Fallback stack", "Job"], rows: families.map((t) => [code(t.path), code(t.css), showValue(t.value), code((data.fonts[t.path]?.stack ?? []).slice(1).join(", ")), t.description ?? ""]) });
  blocks.push({ kind: "h3", text: "Size scale" });
  blocks.push({ kind: "table", reference: true, columns: ["Token", "CSS variable", "Size", "Description"], rows: sizes.map((t) => [code(t.path), code(t.css), showSize(t.value), t.description ?? ""]) });
  if (steps.length) {
    blocks.push({ kind: "h3", text: "Sizes that change with the viewport" });
    blocks.push({
      kind: "table",
      reference: true,
      columns: ["Token", "CSS variable", ...["default", ...mediaModes].flatMap((m) => [`Aliases (${sizeLabel(m)})`, `Size (${sizeLabel(m)})`]), "Description"],
      rows: steps.map((t) => [code(t.path), code(t.css), ...["default", ...mediaModes].flatMap((m) => { const v = m === "default" ? { value: t.value, alias: t.alias } : (t.modes?.[m] ?? { value: t.value, alias: t.alias }); return [code(v.alias ?? "") as Cell, showSize(v.value)]; }), t.description ?? ""]),
    });
  }
  blocks.push({ kind: "h3", text: "Text styles" });
  blocks.push({
    kind: "table",
    reference: true,
    columns: ["Style", "Class", "Family", "Size", "Weight", "Line height", "Letter spacing", "Case", "Use"],
    rows: styles.map((t) => {
      const raw = (t.raw ?? {}) as Record<string, unknown>;
      const sizeAlias = typeof raw.fontSize === "string" ? raw.fontSize.replace(/[{}]/g, "") : "";
      const familyAlias = typeof raw.fontFamily === "string" ? raw.fontFamily.replace(/[{}]/g, "") : "";
      const sizeOf = (m: string) => showSize(((m === "default" ? t.value : (t.modes?.[m]?.value ?? t.value)) as { fontSize?: unknown })?.fontSize);
      const sizes = t.modes ? ["default", ...mediaModes].map((m) => `${sizeLabel(m)} ${sizeOf(m)}`).join("; ") : sizeOf("default");
      return [code(t.path), code(`.${t.className}`), code(familyAlias), { text: `${sizeAlias}: ${sizes}`, code: true }, String(raw.fontWeight ?? ""), String(raw.lineHeight ?? ""), showValue(raw.letterSpacing ?? 0), String(raw.textTransform ?? "none"), t.description ?? ""];
    }),
  });
  blocks.push({ kind: "h3", text: "Loading the fonts" });
  blocks.push({ kind: "p", text: "The token package ships family names and fallback stacks, not font files. A site that uses the system loads these files itself, self-hosted as woff2 with font-display: swap. This site loads the Latin subset from the @fontsource packages." });
  blocks.push({ kind: "table", reference: true, columns: ["Family", "Files to load", "Package", "Licence", "Source"], rows: families.map((t) => { const f = data.fonts[t.path]; return [showValue(t.value), f?.files.join(", ") ?? "", code(f?.package ?? ""), f?.license ?? "", f?.source ?? ""]; }) });
  blocks.push({ kind: "links", items: families.map((t) => { const f = data.fonts[t.path]; return { text: `${showValue(t.value)} licence`, href: `/fonts/${(f?.package ?? "").split("/").pop()}/LICENSE.txt`, note: f?.license }; }) });
  return blocks;
}

function spacingReference(data: TokenData): Block[] {
  const spacing = data.tokens.filter((t) => t.base === "spacing");
  const scale = spacing.filter((t) => t.path.startsWith("space."));
  const roles = spacing.filter((t) => t.path.startsWith("inset.") || t.path.startsWith("gap.") || t.path.startsWith("layout.grid."));
  const widths = spacing.filter((t) => t.path.startsWith("layout.width."));
  const breakpoints = spacing.filter((t) => t.path.startsWith("layout.breakpoint."));
  const stepping = data.tokens.filter((t) => t.base === "breakpoint" && t.path.startsWith("layout."));
  const mediaModes = data.modes.filter((m) => data.modeCss[m]?.kind === "media");
  const sizeLabel = (m: string) => (m === "default" ? "Desktop" : m[0].toUpperCase() + m.slice(1));
  const blocks: Block[] = [];
  blocks.push({ kind: "h3", text: "The scale" });
  blocks.push({ kind: "table", reference: true, columns: ["Token", "CSS variable", "Size", "Description"], rows: scale.map((t) => [code(t.path), code(t.css), showSize(t.value), t.description ?? ""]) });
  blocks.push({ kind: "h3", text: "Inset, gap and grid" });
  blocks.push({ kind: "table", reference: true, columns: ["Token", "CSS variable", "Aliases", "Size", "When to use"], rows: roles.map((t) => [code(t.path), code(t.css), code(t.alias ?? ""), showSize(t.value), t.description ?? ""]) });
  blocks.push({ kind: "h3", text: "Widths and breakpoints" });
  blocks.push({ kind: "table", reference: true, columns: ["Token", "CSS variable", "Value", "Description"], rows: [...widths.map((t) => [code(t.path), code(t.css), showSize(t.value), t.description ?? ""] as Cell[]), ...breakpoints.map((t) => [code(t.path), code(t.css), `${showValue(t.value)}px`, t.description ?? ""] as Cell[])] });
  if (stepping.length) {
    blocks.push({ kind: "h3", text: "What changes on phones" });
    blocks.push({
      kind: "table",
      reference: true,
      columns: ["Token", "CSS variable", ...["default", ...mediaModes].flatMap((m) => [`Aliases (${sizeLabel(m)})`, `Value (${sizeLabel(m)})`]), "Description"],
      rows: stepping.map((t) => [code(t.path), code(t.css), ...["default", ...mediaModes].flatMap((m) => { const v = m === "default" ? { value: t.value, alias: t.alias } : (t.modes?.[m] ?? { value: t.value, alias: t.alias }); return [code(v.alias ?? "") as Cell, t.type === "number" ? showValue(v.value) : showSize(v.value)]; }), t.description ?? ""]),
    });
  }
  return blocks;
}

function shapeReference(data: TokenData): Block[] {
  const shape = data.tokens.filter((t) => t.base === "shape");
  const surfaces = data.tokens.filter((t) => t.path.startsWith("color.surface."));
  const blocks: Block[] = [];
  blocks.push({ kind: "h3", text: "Radius and border widths" });
  blocks.push({ kind: "table", reference: true, columns: ["Token", "CSS variable", "Value", "Use"], rows: shape.map((t) => [code(t.path), code(t.css), px(t.value), t.description ?? ""]) });
  blocks.push({ kind: "h3", text: "Surfaces" });
  blocks.push(semanticTable(surfaces, data.colorModes, data.modes));
  return blocks;
}

// --- live samples per foundation --------------------------------------------------------------

const SPECIMEN = "the quick brown fox maps a port";
const roleCard = (inner: { style?: Record<string, string>; text?: string; className?: string }[]): Block => ({
  kind: "sample",
  className: "card",
  style: { background: "var(--ht-color-surface-raised)", borderRadius: "var(--ht-radius-sm)", padding: "var(--ht-inset-lg)", display: "flex", flexDirection: "column", gap: "var(--ht-gap-sm)", alignItems: "flex-start", flex: "1 1 0" },
  inner,
});

function colorSamples(data: TokenData): Block[] {
  const primitives = data.tokens.filter((t) => t.type === "color" && t.tier === "primitive");
  const groups = new Map<string, Token[]>();
  for (const t of primitives) {
    const key = t.path.split(".").slice(0, 2).join(".");
    groups.set(key, [...(groups.get(key) ?? []), t]);
  }
  const textRoles = ["primary", "secondary", "muted", "link"];
  const statuses = ["working", "done", "caution", "failed"];
  const accents = ["default", "hover", "pressed"];
  return [
    { kind: "h2", text: "Roles in use" },
    {
      kind: "row",
      items: [
        roleCard(textRoles.map((r) => ({ text: `text/${r}`, className: "ht-ui-body", style: { color: `var(--ht-color-text-${r})` } }))),
        roleCard(statuses.map((s) => ({ text: `status/${s}`, className: "ht-ui-label chip", style: { background: `var(--ht-color-status-${s}-subtle)`, color: `var(--ht-color-status-${s}-text)` } }))),
        roleCard(accents.map((a) => ({ text: `accent/${a}`, className: "ht-ui-button button", style: { background: `var(--ht-color-accent-${a})`, color: "var(--ht-color-text-on-accent)" } }))),
      ],
    },
    { kind: "h2", text: "Raw values" },
    ...[...groups].map(([name, list]) => ({ kind: "ramp", name: name.split(".").pop()!, steps: rampSteps(list) }) as Block),
    ...pageBackgroundSection(data),
  ];
}

/** The dotted grid as the default page background (B-055), mirroring the Figma section. */
function pageBackgroundSection(data: TokenData): Block[] {
  const dot = data.tokens.find((t) => t.path === "color.surface.dot");
  const pitch = data.tokens.find((t) => t.path === "layout.grid.dot-pitch");
  const pageTok = data.tokens.find((t) => t.path === "color.surface.page");
  if (!dot || !pitch || !pageTok) return [];
  const aliasIn = (t: Token, m: string) => (m === "default" ? t.alias : (t.modes?.[m]?.alias ?? t.alias)) ?? "";
  const short = (p: string) => p.replace("color.", "").replace(".", "/");
  const modes = data.colorModes;
  const label = (m: string) => (modeLabel(m, data.modes) || "default").toLowerCase();
  const perMode = (t: Token) => modes.map((m) => `${short(aliasIn(t, m))} in ${label(m)}`).join(", ");
  return [
    { kind: "h2", text: "Default page background", id: "default-page-background" },
    { kind: "p", text: "Every page in the system sits on the dotted grid by default. It is surface/page with dots in surface/dot, spaced at layout/grid/dot-pitch. It is part of the look, not a layer of depth. The package ships it as the .ht-page-grid class." },
    { kind: "sample", label: ".ht-page-grid: surface/page with dots in surface/dot at the dot pitch, with a raised surface and text on it", className: "ht-page-grid pageGridSample", style: { padding: "var(--ht-inset-lg)", display: "flex", gap: "var(--ht-gap-lg)", alignItems: "flex-start", border: "var(--ht-border-width-thin) solid var(--ht-color-border-divider)" }, inner: [
      { className: "ht-ui-body", style: { flex: "1 1 0" }, text: "Text may sit directly on the grid; contrast is measured against surface/page." },
      { style: { flex: "1 1 0", background: "var(--ht-color-surface-raised)", borderRadius: "var(--ht-radius-sm)", padding: "var(--ht-inset-lg)" }, className: "ht-ui-body", text: "A raised surface is a plain fill and covers the dots." },
    ] },
    { kind: "rows", headless: true, columns: ["What", "Token", "Value"], cells: [{ basis: LABEL, grow: 0 }, { basis: `calc(${READING} * 0.35)`, grow: 0 }, { basis: READING, grow: 1 }], rows: [
      [{ text: "Background" }, code(pageTok.path), { text: perMode(pageTok), muted: true }],
      [{ text: "Dot colour" }, code(dot.path), { text: `${perMode(dot)}. Provisional.`, muted: true }],
      [{ text: "Dot spacing" }, code(pitch.path), { text: `${showSize(pitch.value)}, the same as the grid gutter`, muted: true }],
    ] },
    { kind: "list", items: [
      "Default: a page uses the dotted grid unless there is a reason not to.",
      "Decoration, not elevation. The dots do not mean a surface is higher or lower.",
      "Contrast is measured against surface/page. The dots are faint enough that text can sit on them directly.",
      "Surfaces (raised, sunken, overlay) are plain fills and cover the dots.",
      "To be decided: whether dot colour and density can vary, and by how much. Today each has one value.",
    ] },
  ];
}

const STYLE_ORDER = ["heading.display", "heading.1", "heading.2", "heading.3", "heading.4", "reading.lede", "reading.body", "ui.body", "ui.small", "ui.label", "ui.meta", "ui.button", "voice.machine", "voice.human"];
const styleRank = (p: string) => { const i = STYLE_ORDER.indexOf(p); return i === -1 ? STYLE_ORDER.length : i; };
/** Text styles largest first, as the session listed them; JSON would put heading.1 before heading.display. */
const orderedStyles = (data: TokenData) => data.tokens.filter((t) => t.type === "typography").sort((a, b) => styleRank(a.path) - styleRank(b.path) || a.path.localeCompare(b.path));

function typographySamples(data: TokenData): Block[] {
  const families = data.tokens.filter((t) => t.type === "fontFamily");
  const styles = orderedStyles(data);
  const familyStyle: Record<string, string> = { heading: "ht-heading-2", sans: "ht-ui-body", reading: "ht-reading-lede", machine: "ht-voice-machine", human: "ht-voice-human" };
  const styleText: Record<string, string> = {
    "heading.display": "Mapping a port", "heading.1": "What the map shows", "heading.2": "Who sets the pace", "heading.3": "Card or subsection title", "heading.4": "Small heading",
    "reading.lede": "A port looks like one organisation from the outside.", "reading.body": "Reading left to right, the map follows a container from ship to gate.",
    "ui.body": "Card content and descriptions", "ui.small": "Tables and dense interface text", "ui.label": "Eyebrow label", "ui.meta": "25 Nov 2026 · 8 min read", "ui.button": "Open the map",
    "voice.machine": "Agent: three actors changed since last run.", "voice.human": "A note from me: this part surprised me.",
  };
  return [
    { kind: "h2", text: "Families" },
    { kind: "rows", headless: true, columns: ["Family", "Specimen"], cells: [{ basis: LABEL, grow: 0 }, { basis: READING, grow: 1 }], rows: families.map((t) => { const role = t.path.split(".").pop()!; return [{ text: role, className: "ht-ui-label", muted: true }, { text: `${showValue(t.value)} — ${SPECIMEN}`, className: familyStyle[role] ?? "ht-ui-body" }]; }) },
    { kind: "h2", text: "Text styles" },
    { kind: "rows", headless: true, columns: ["Style", "Specimen"], cells: [{ basis: LABEL, grow: 0 }, { basis: READING, grow: 1 }], rows: styles.map((t) => [{ text: t.path.replace(".", "/"), className: "ht-ui-meta", muted: true }, { text: styleText[t.path] ?? (t.description ?? t.path), className: t.className }]) },
    { kind: "h2", text: "Prose" },
    { kind: "p", text: "base.css ships one class, .ht-prose. Inside it, ordinary h1 to h4, p, lists, blockquote and links take the heading and reading styles with their color roles and spacing from the scale, capped at the reading width. Outside it, headings are not touched. This is what it looks like:", muted: true },
    { kind: "md", markdown: "## A heading inside prose\n\nA paragraph set in reading/body, the long-form face. It runs to the reading width and no further, with the paragraph gap from the scale. A [link inside text](/foundations/typography) keeps the surrounding style, takes text/link and is underlined.\n\n### A smaller heading\n\n- A list item, indented by space/500\n- Another, with the small gap between items\n\n> A quotation in text/secondary behind a divider rule." },
    { kind: "h3", text: "Links" },
    { kind: "list", items: [
      "Navigation links (back, forward, header and footer links) are the Nav link component: ui/body in text/link, no underline at rest. See /components/nav-link.",
      "A link inside text keeps its surrounding style, takes text/link (text/link-hover while hovered), and is underlined.",
    ] },
  ];
}

function spacingSamples(data: TokenData): Block[] {
  const get = (p: string) => data.tokens.find((t) => t.path === p);
  const num = (p: string) => { const t = get(p); const v = t?.value as { value?: number } | number | undefined; return typeof v === "number" ? v : (v?.value ?? ""); };
  const mobile = (p: string) => { const t = get(p); const v = t?.modes?.mobile?.value as { value?: number } | number | undefined; return typeof v === "number" ? v : (v?.value ?? ""); };
  const scale = data.tokens.filter((t) => t.path.startsWith("space."));
  return [
    { kind: "h2", text: "Layout" },
    {
      kind: "rows",
      headless: true,
      columns: ["Measure", "Value", "Note"],
      cells: [{ basis: LABEL, grow: 0 }, { basis: "calc(var(--ht-space-900) + var(--ht-space-500))", grow: 0 }, { basis: READING, grow: 1 }],
      rows: [
        [{ text: "Reading width" }, { text: String(num("layout.width.reading")), muted: true }, { text: "About 66 characters a line", muted: true }],
        [{ text: "Page width" }, { text: String(num("layout.width.page")), muted: true }, { text: "Content stops growing here", muted: true }],
        [{ text: "Breakpoints" }, { text: `${num("layout.breakpoint.md")} · ${num("layout.breakpoint.lg")}`, muted: true }, { text: `At ${num("layout.breakpoint.md")} and below (the query is max-width: ${num("layout.breakpoint.md")}px), page margin, section gap and large type step down`, muted: true }],
        [{ text: "Grid" }, { text: `${num("layout.grid.columns")} · ${mobile("layout.grid.columns")}`, muted: true }, { text: `Columns on desktop and on phones, ${num("layout.grid.gutter")} gutter`, muted: true }],
        [{ text: "Dot pitch" }, { text: String(num("layout.grid.dot-pitch")), muted: true }, { text: "The dotted background, aligned to the gutter", muted: true }],
      ],
    },
    { kind: "h2", text: "Raw values" },
    { kind: "rows", headless: true, columns: ["Token", "px", "Bar"], cells: [{ basis: LABEL, grow: 0 }, { basis: "var(--ht-space-800)", grow: 0 }, { basis: "var(--ht-space-900)", grow: 1 }], rows: scale.map((t) => [{ text: t.path.replace(".", "/") }, { text: `${num(t.path)} px`, muted: true }, { bar: t.css }]) },
  ];
}

function shapeSamples(data: TokenData): Block[] {
  const ladder = [
    { p: "color.surface.sunken", use: "Wells and thumbnails" },
    { p: "color.surface.page", use: "The page" },
    { p: "color.surface.raised", use: "Cards and panels" },
    { p: "color.surface.overlay", use: "Menus and dialogs, with a border" },
  ];
  const recipes = [
    { name: "Hairline", width: "thin", color: "subtle" },
    { name: "Divider", width: "thin", color: "divider" },
    { name: "Overlay border", width: "thin", color: "strong" },
    { name: "Strong outline", width: "thick", color: "strong" },
    { name: "Focus ring", width: "thick", color: "focus" },
  ];
  const radii = data.tokens.filter((t) => t.path.startsWith("radius."));
  const box = (style: Record<string, string>) => ({ ...style, background: "var(--ht-color-surface-raised)" });
  return [
    { kind: "h2", text: "Surfaces" },
    {
      kind: "row",
      items: [
        {
          kind: "rows",
          headless: true,
          columns: ["Swatch", "Surface", "Use"],
          cells: [{ basis: "var(--ht-space-700)", grow: 0 }, { basis: LABEL, grow: 0 }, { basis: `calc(${READING} / 3)`, grow: 1 }],
          rows: ladder.map((l) => [{ text: "", swatch: `var(--ht-${l.p.replace(/\./g, "-")})`, style: { border: `var(--ht-border-width-thin) solid var(--ht-color-border-${l.p.endsWith("overlay") ? "strong" : "subtle"})` } }, { text: l.p.replace("color.", "").replace(".", "/") }, { text: l.use, muted: true }]),
        },
        {
          kind: "sample",
          className: "demo",
          style: { background: "var(--ht-color-surface-sunken)", position: "relative", minHeight: "calc(var(--ht-space-900) * 2.75)", padding: "var(--ht-inset-lg)", flex: "1 1 0" },
          inner: [
            { className: "demoCard", style: { position: "absolute", left: "var(--ht-inset-lg)", top: "var(--ht-inset-lg)", width: "45%", background: "var(--ht-color-surface-raised)", borderRadius: "var(--ht-radius-sm)", padding: "var(--ht-inset-lg)", display: "flex", flexDirection: "column", gap: "var(--ht-gap-sm)" }, text: "Raised card|Sits on the page by tone alone. No border, no shadow." },
            { className: "demoMenu", style: { position: "absolute", left: "40%", top: "45%", width: "33%", background: "var(--ht-color-surface-overlay)", border: "var(--ht-border-width-thin) solid var(--ht-color-border-strong)", borderRadius: "var(--ht-radius-sm)", paddingBlock: "var(--ht-space-200)" }, text: "Overlay menu|Hovered row|Another row" },
          ],
        },
      ],
    },
    { kind: "h2", text: "Borders" },
    { kind: "row", items: recipes.map((r) => ({ kind: "sample", label: `${r.name}|${r.width} · border/${r.color}`, style: box({ width: "var(--ht-space-900)", height: "var(--ht-space-800)", borderRadius: "var(--ht-radius-sm)", border: `var(--ht-border-width-${r.width}) solid var(--ht-color-border-${r.color})` }) }) as Block) },
    { kind: "h2", text: "Radius" },
    { kind: "row", items: radii.map((t) => ({ kind: "sample", label: `${t.path.replace(".", "/")}|${t.path.endsWith("full") ? "full" : px(t.value).replace("px", "")}${t.path.endsWith("sm") ? " · default" : ""}`, style: box({ width: "var(--ht-space-900)", height: "var(--ht-space-900)", borderRadius: `var(${t.css})`, border: "var(--ht-border-width-thin) solid var(--ht-color-border-strong)" }) }) as Block) },
  ];
}

// --- pages ----------------------------------------------------------------------------------------

export function foundationPage(kind: Foundation): Page {
  const info = FOUNDATION_INFO[kind];
  const data = tokenData();
  const published = { color: data.tokens.some((t) => t.type === "color"), typography: data.tokens.some((t) => t.type === "typography"), spacing: data.tokens.some((t) => t.base === "spacing"), shape: data.tokens.some((t) => t.base === "shape") }[kind];
  const page: Page = { route: `/foundations/${kind}`, title: info.title, description: info.description, template: "foundation", back: { text: "Foundations", href: "/foundations" }, blocks: [] };
  if (!published) {
    page.blocks.push({ kind: "p", text: `Not published yet. Tokens for ${info.title.toLowerCase()} arrive with the ${info.session} session.` });
    return page;
  }
  const samples = { color: colorSamples, typography: typographySamples, spacing: spacingSamples, shape: shapeSamples }[kind](data);
  const reference = { color: colorReference, typography: typographyReference, spacing: spacingReference, shape: shapeReference }[kind](data);
  const i = FOUNDATIONS.indexOf(kind);
  const prev = i > 0 ? FOUNDATIONS[i - 1] : undefined;
  const next = i < FOUNDATIONS.length - 1 ? FOUNDATIONS[i + 1] : undefined;
  // Only the colour page states facts worth a band; the other three open straight into their scenarios.
  if (kind === "color") page.blocks.push({ kind: "facts", items: [
    { label: "Roles", text: "Every colour is a role named for its job. Products use roles, never raw values." },
    { label: "Modes", text: "Light and dark. Every role has a value in both." },
    { label: "Contrast", text: "Every text role is checked against the surfaces it sits on. A role that cannot pass is listed with its reason." },
  ] });
  page.blocks.push({ kind: "h2", text: "Scenarios and roles" }, scenarioTable(kind), ...samples);
  page.blocks.push({ kind: "details", id: "reference", summary: "Every token, with its value", blocks: reference });
  page.blocks.push({ kind: "pager", prev: prev && { text: foundationTitle(prev), href: `/foundations/${prev}` }, next: next && { text: foundationTitle(next), href: `/foundations/${next}` } });
  return page;
}

export function foundationsIndexPage(): Page {
  const facts = foundationFacts(tokenData());
  return {
    route: "/foundations",
    title: "Foundations",
    description: "The four foundations of the system: color, typography, spacing and layout, shape and elevation.",
    template: "bare",
    back: { text: "Home", href: "/" },
    blocks: [{ kind: "index", rows: FOUNDATIONS.map((k) => ({ title: foundationTitle(k), line: facts[k], href: `/foundations/${k}` })) }],
  };
}

export function homePage(): Page {
  const v = version();
  const wild: Block[] = PORTFOLIO_LIVE
    ? [{ kind: "showcase", title: "augustinevontrapp.com", text: "The portfolio, rebuilt on the system: the Top bar, the Page opener, the Page header, and a Back panel for every case study step.", link: { text: "Visit the portfolio", href: PORTFOLIO_URL } }]
    : [{ kind: "tiles", items: ["Coming soon", "Coming soon"] }];
  return {
    route: "/",
    title: "Holotekt Design System",
    description: "A design system for systemic designers.",
    template: "home",
    blocks: [
      { kind: "opener", label: `holotekt design system · v${v}`, heading: "A design system for systemic designers.", links: [
        { text: "Foundations", href: "/foundations" },
        { text: "Components", href: "/components" },
        { text: "Getting started", href: "/getting-started" },
      ] },
      { kind: "h2", text: "What's inside" },
      { kind: "columns", items: [
        { title: "Foundations", text: "Colour, typography, spacing and layout, shape and elevation. Each opens with the scenarios it covers and the roles that answer them.", link: { text: "Open foundations", href: "/foundations" } },
        { title: "Components", text: "Atoms to organisms, each with when to use it, its rules, its props and the tokens it reads.", link: { text: "Open components", href: "/components" } },
        { title: "Patterns", text: "How components combine to do one job on a page: the page opener, the page header, content arriving.", link: { text: "Open patterns", href: "/patterns" } },
      ] },
      { kind: "h2", text: "See it in the wild" },
      ...wild,
    ],
  };
}

// --- components -----------------------------------------------------------------------------------
// Levels, parts and summaries come from src/components/levels.json through dist/components.json;
// the when-to-use rows, rules and examples mirror each component's Figma sheet.

export const COMPONENT_PAGES = ["accent-bar", "button", "card", "back-panel", "cell-field", "divider", "icon", "nav-link", "thumbnail", "loader", "pager", "top-bar", "footer-bar", "thumbnail-row", "thumbnail-list"] as const;
export type ComponentSlug = (typeof COMPONENT_PAGES)[number];

type WhenRow = { when: string; use: Part[] };
type ComponentDoc = { when: WhenRow[]; rules: string[]; examples: Extract<Block, { kind: "live" }>[]; extra?: { title: string; blocks: Block[] }[] };
const ref = (name: string): Part => ({ token: name });
const COMPONENT_DOCS: Record<ComponentSlug, ComponentDoc> = {
  "accent-bar": {
    when: [
      { when: "Opening a major section of a page", use: [ref("AccentBar"), { text: ", above the section heading" }] },
      { when: "Separating rows or regions", use: [{ text: "Divider", href: "/components/divider" }, { text: ", not this" }] },
    ],
    rules: [
      "It marks where a major section begins. It always sits above a heading, gap/md away.",
      "Decoration, not a divider: it does not separate things and never spans the width.",
      "Decoration, not elevation.",
      "Sparingly: a few per page at most. If every heading has one, none of them mean anything.",
      "One size. Left-aligned with the heading it opens.",
      "It carries no meaning for assistive technology; it is hidden from screen readers.",
    ],
    examples: [
      { kind: "live", example: "accent-bar-heading", label: "Above a section heading, gap/md away, left-aligned with it", code: `<div style={{ display: "flex", flexDirection: "column", gap: "var(--ht-gap-md)", alignItems: "flex-start" }}>\n  <AccentBar />\n  <h2 className="ht-heading-2">See my work</h2>\n</div>` },
      { kind: "live", example: "accent-bar", label: "On its own: accent/default, space/700 by space/100, square corners", code: `<AccentBar />` },
    ],
  },
  button: {
    when: [
      { when: "Offering the one most important action in a view", use: [ref("Button"), { text: ", primary" }] },
      { when: "Offering any other action", use: [ref("Button"), { text: ", secondary" }] },
      { when: "Linking to another page inside a sentence", use: [{ text: "A text link, not a button" }] },
    ],
    rules: [
      "One primary button per view. Everything else is secondary.",
      "States change tone only: hover lighter, pressed darker, following the color roles. No offset and no shadow on buttons.",
      "Primary takes dark text on the accent fill, never white.",
      "Secondary has the thick ink outline and no fill at rest.",
      "Focus shows the focus ring: an outline 2px outside the button, so the button itself does not change.",
      "Disabled buttons cannot be the only way to learn why something is unavailable. Say why nearby.",
      "The label is a verb or a short verb phrase. One size for now.",
      "A button that goes to another page is a link that looks like a button; one that does something is a button. Both look the same.",
    ],
    examples: [
      { kind: "live", example: "button-states", label: "Primary and secondary, at rest, hovered, pressed, focused and disabled", code: `<Button>Open the map</Button>\n<Button kind="secondary">Save a copy</Button>\n<Button disabled>Open the map</Button>` },
      { kind: "live", example: "button-link", label: "A link that looks like a button, with your router's link component", code: `import Link from "next/link";\n\n<Button href="/map" linkComponent={Link}>Open the map →</Button>` },
    ],
  },
  card: {
    when: [
      { when: "Setting a note, aside or summary apart from the page", use: [ref("Card"), { text: ", offset on" }] },
      { when: "Grouping content on a plain raised surface", use: [ref("Card"), { text: ", offset off" }] },
      { when: "A region of the page that should read as part of the sheet, not an object on it", use: [ref("BackPanel"), { text: ", not this" }] },
    ],
    rules: [
      "The orange offset is decoration, not elevation. It does not mean the card is on top.",
      "Depth still comes from the surface tone: a card is surface/raised.",
      "No paper texture.",
      "A card is not a link. For something clickable, use a Thumbnail row or a button.",
      "Use the offset sparingly: a few per page.",
      "The card reserves room for its own offset on the right and bottom, so its layout box and its visual box are the same. Never add the offset to a gap. With the offset off, nothing is reserved.",
      "The content lives in an inner .ht-card__surface, present with the offset on or off; className and the attributes go on the outer element.",
      "A card is a container: it may hold layout helpers (Stack, Grid, Cluster) and other components. Its content is stacked at gap/sm by default; put a helper inside for anything else.",
      "Prose inside a card should be capped at the reading width (.ht-prose does this itself), so the measure and the card agree; a full-width card of long text is mostly empty.",
    ],
    examples: [
      { kind: "live", example: "card-offset-on", label: "Offset on, the default: border/strong and the hard orange offset", code: `<Card>\n  <span className="ht-ui-label">Label</span>\n  <span className="ht-voice-human">A note in a person’s own words sits here.</span>\n</Card>` },
      { kind: "live", example: "card-offset-off", label: "Offset off: a plain raised surface, no border, depth by tone alone", code: `<Card offset={false}>…</Card>` },
      { kind: "live", example: "alignment-guide", label: "Under a heading, with a guide line on the content edge: the offset stays inside the card's box, and the list's first thumbnail lines up with the heading", code: `<h2>Selected work</h2>\n<Card>…</Card>\n<ThumbnailList>…</ThumbnailList>` },
      { kind: "live", example: "card-layouts", label: "A card holding a Grid of three Stacks: the card is a container, the helpers place what is inside. This composition is the pattern A card holding a layout, at /patterns/card-holding-a-layout", code: `<Card offset={false}>\n  <Grid>\n    {columns.map((c) => (\n      <Grid.Item key={c.title} span={4}>\n        <Stack gap="sm">\n          <span className="ht-ui-label">{c.title}</span>\n          <span className="ht-ui-body">{c.text}</span>\n        </Stack>\n      </Grid.Item>\n    ))}\n  </Grid>\n</Card>` },
    ],
  },
  icon: {
    when: [
      { when: "Showing direction on a link: forward, back", use: [ref("Icon"), { text: ", the arrow, inside a " }, { text: "Nav link", href: "/components/nav-link" }] },
      { when: "Decorating a heading or paragraph", use: [{ text: "Nothing. Icons carry meaning or are left out." }] },
    ],
    rules: [
      "Drawn on a 16 by 16 grid, with the thick border weight (2) and square ends, so icons match the system’s lines.",
      "An icon takes the color of the text beside it. It has no color of its own.",
      "An icon beside a label is decoration and hidden from screen readers (decorative). An icon on its own needs a text name (label); the type requires one or the other.",
      "One size for now: 16 (space/400).",
      "New icons are drawn to these rules. Whether to adopt a full icon set is a decision for the Icons session; do not add an icon library.",
    ],
    examples: [
      { kind: "live", example: "icon-arrows", label: "The two arrows on their own, each with its text name, in text/primary and text/secondary", code: `<Icon name="arrow-right" label="Next" />\n<Icon name="arrow-left" label="Previous" />` },
      { kind: "live", example: "icon-beside-label", label: "Beside a label: decorative, hidden from assistive technology, in the text's colour", code: `<span>Next piece <Icon name="arrow-right" decorative /></span>` },
    ],
  },
  "nav-link": {
    when: [
      { when: "Going back to a list or parent page", use: [ref("NavLink"), { text: ", arrow before" }] },
      { when: "Going on to the next thing", use: [ref("NavLink"), { text: ", arrow after" }] },
      { when: "Linking to another page from a header or footer", use: [ref("NavLink"), { text: ", no arrow" }] },
      { when: "Linking inside a sentence", use: [{ text: "An ordinary text link, underlined" }] },
      { when: "Offering the main action of a view", use: [{ text: "Button", href: "/components/button" }, { text: ", not this" }] },
    ],
    rules: [
      "The link color, with no underline at rest. Its place on the page and its arrow show that it is a link.",
      "Hover: a darker link color and an underline.",
      "Current page: underlined, and marked as current for screen readers (aria-current).",
      "Focus: the focus ring, thick, outside the link.",
      "The arrow shows direction: before the label for back, after it for forward. Never both.",
      "The label says where it goes. “All work”, not “Back”.",
      "Not a button. A button does something or is the main action; a nav link goes somewhere.",
    ],
    examples: [
      { kind: "live", example: "nav-link-states", label: "At rest, hovered, focused and current", code: `<NavLink href="/work">All work</NavLink>\n<NavLink href="/work" current>Work</NavLink>` },
      { kind: "live", example: "nav-link-arrows", label: "Arrow before for back, arrow after for forward, through your router's link", code: `import Link from "next/link";\n\n<NavLink href="/work" arrow="before" linkComponent={Link}>All work</NavLink>\n<NavLink href="/work/flows" arrow="after" linkComponent={Link}>Designing end-to-end user flows</NavLink>` },
    ],
  },
  pager: {
    when: [
      { when: "Moving between parts of a series, such as case studies", use: [ref("Pager")] },
      { when: "Sending the reader back to the list", use: [{ text: "Nav link", href: "/components/nav-link" }, { text: " with the arrow before, not this" }] },
    ],
    rules: [
      "Previous sits at the start, next at the end. On a phone they stack, next first.",
      "Each shows the title of where it goes, under a small “Previous” or “Next”.",
      "At the first or last item, the missing side is simply left out. The other stays on its own side.",
      "It is navigation, not a call to action: no card, no button, no offset.",
    ],
    examples: [
      { kind: "live", example: "pager-both", label: "Both sides", code: `<Pager\n  previous={{ href: "/work/evidence", title: "Building an evidence-based design foundation", linkComponent: Link }}\n  next={{ href: "/work/flows", title: "Designing end-to-end user flows", linkComponent: Link }}\n/>` },
      { kind: "live", example: "pager-sides", label: "At the last item (previous only) and at the first (next only): each keeps its side", code: `<Pager previous={{ href: "/work/evidence", title: "…" }} />\n<Pager next={{ href: "/work/flows", title: "…" }} />` },
    ],
  },
  "back-panel": {
    when: [
      { when: "A region of the page that should read as part of the sheet", use: [ref("BackPanel")] },
      { when: "A band that should stand apart from the white panels, such as a summary", use: [ref("BackPanel"), { text: ", tone tint" }] },
      { when: "A note in a person's own words, inside a panel or on the page", use: [ref("BackPanel"), { text: ", tone note" }] },
      { when: "An object placed on the page, or anything that overlaps", use: [ref("Card")] },
      { when: "A figure or a nested surface", use: [ref("Card"), { text: ", not this" }] },
    ],
    rules: [
      "Part of the sheet: no offset, no border, no shadow. The page's background runs over it, and it may run off the page's edge. It holds content and sizes to it, in normal flow.",
      "A Back panel sits directly on the page. Inside any ancestor that forms a stacking context its fill paints above the page's layer and the panel is plain white (or the dark panel colour); nothing misaligns. The list is under How it works.",
      "A Back panel cannot sit inside a Cell field: the field isolates its stacking context, so a panel in its content is plain.",
      "Animate what is inside a panel, never its ancestors. An ancestor's reveal (opacity or a transform) makes the panel plain while it runs, and a filled animation keeps it plain after it ends, even when the last keyframe is transform: none.",
      "A diagram with text labels gets its own solid fill, surface/panel, so the dots do not run under its labels and lines. Photographs need nothing: an opaque image covers the dots.",
      "The fill is surface/panel (default) or surface/panel-tint. surface/panel has the same value as surface/raised today, but a Back panel is set back, not raised, so it has its own role; whether a set-back surface should share the raised tone is an open question for the elevation page.",
      "It needs the page's background layer: base.css or the .ht-page-grid utility on html or a page root. Without either, a Back panel is a plain filled block and nothing breaks.",
      "Three tones, three jobs: default for the work, tint for a summary, note for a person's note. The set stops at three. The tint is deliberately close to but not the working status blue, the note paler than the caution yellow; neither means status.",
      "A Back panel may sit inside another Back panel (a note inside a step). Both fills stay below the dots: in the page's stacking context the inner fill paints after the outer, and the dots above both.",
      "In dark mode the note colour (straw/900) is close to the dark panel in lightness, 1.17:1 against it, and relies on hue to separate: it is more saturated on purpose. Link text on it is 4.62:1.",
    ],
    examples: [
      { kind: "live", example: "back-panel-beside-card", label: "A Back panel with the Card's padding beside a Card: the panel is part of the sheet, the card an object on it", code: `<BackPanel padding="card">\n  <span className="ht-ui-label">Back panel</span>\n  <span className="ht-ui-body">Part of the sheet. The dots run over it.</span>\n</BackPanel>\n<Card>…</Card>` },
      { kind: "live", example: "back-panel-nested", label: "The note tone, nested in a default panel: the step's work on the panel, the person's note on a note panel inside it, one set of dots over both", code: `<BackPanel padding="card">\n  …\n  <BackPanel tone="note" padding="card">\n    <span className="ht-voice-human">…</span>\n  </BackPanel>\n</BackPanel>` },
      { kind: "live", example: "back-panel-tint", label: "The tint tone, for a band that stands apart from the white panels, here running off the page's start edge", code: `<BackPanel tone="tint" padding="card" style={{ marginInlineStart: "calc(50% - 50vw)", paddingInlineStart: "calc(50vw - 50% + var(--ht-inset-lg))" }}>…</BackPanel>` },
    ],
    extra: [
      { title: "How it works", blocks: [
        { kind: "p", text: "The page's dots are one layer over the whole document: base.css draws them on html::before at z-index -1 (the .ht-page-grid utility does the same on the element it is given), and the page colour stays on html itself. A Back panel paints only its fill, on its own ::before at z-index -2, and leaves its content alone. In the page's stacking context that puts the fill above the page colour and below the dots, so the same dots run over it; there is one set of dots, so they cannot misalign, at any position or scroll offset. The panel's content paints above both." },
        { kind: "p", text: "The failure is quiet. Inside any ancestor that forms a stacking context, the panel's fill can only paint within that ancestor, above the page's layer, and the panel is plain. These were proven on the prototype:" },
        { kind: "list", items: [
          "a transform, including an identity one such as translateX(0)",
          "opacity below one",
          "position with a z-index",
          "will-change",
          "contain: paint",
          "a running or filled animation of opacity or transform",
          "isolation: isolate, which the Cell field sets on itself: a Back panel cannot sit inside a Cell field",
          "in the browser's own list besides: filter, backdrop-filter, mix-blend-mode, clip-path, mask, perspective, and fixed or sticky positioning",
        ] },
        { kind: "live", example: "back-panel-contexts", label: "Inside an ancestor with transform: translateX(0): plain, by design, and nothing misaligns", code: `<div style={{ transform: "translateX(0)" }}>\n  <BackPanel padding="card">…</BackPanel>\n</div>` },
      ] },
      { title: "Reveals", blocks: [
        { kind: "p", text: "Animate what is inside a panel, never its ancestors. While an ancestor animates in, the panel is plain; if the animation is kept with a fill mode it stays plain, because a filled animation of opacity or transform still forms a stacking context, even when it ended on transform: none. The content inside the panel can animate freely: the panel never moves, so the dots never leave it." },
        { kind: "live", example: "back-panel-reveal", label: "The working case: the content rises in, the panel stays put", code: `<BackPanel padding="card">\n  <div style={{ animation: "rise 1200ms ease-out both" }}>…</div>\n</BackPanel>` },
      ] },
      { title: "Figures", blocks: [
        { kind: "p", text: "A diagram with a transparent background lets the dots run through its nodes and under its labels and lines: legible, but busy. A diagram with text labels gets its own solid fill, surface/panel, inside the panel. A photograph covers the dots, as any opaque image does, and needs nothing." },
        { kind: "live", example: "back-panel-figures", label: "A diagram with its own surface/panel fill, and a photograph (a stand-in image), on a tinted panel", code: `<BackPanel tone="tint" padding="card">\n  <svg …><rect width="100%" height="100%" fill="var(--ht-color-surface-panel)" />…</svg>\n  <img src={photo} alt="…" />\n</BackPanel>` },
      ] },
      { title: "Text on a panel", blocks: [
        { kind: "p", text: "No special treatment: text sits at its natural line spacing and the dots fall where they fall. One observation, with no feature behind it: ui/body (16px at a line height of 1.5) has exactly the dots' 24px pitch, so every line meets the dots in the same place, while reading/body (18px at 1.7, a 30.6px pitch) drifts across them." },
        { kind: "live", example: "back-panel-text", label: "A paragraph of reading/body and one of ui/body on a panel", code: `<BackPanel padding="card">\n  <p className="ht-reading-body">…</p>\n</BackPanel>\n<BackPanel padding="card">\n  <p className="ht-ui-body">…</p>\n</BackPanel>` },
      ] },
    ],
  },
  "cell-field": {
    when: [
      { when: "A card, image or section is loading", use: [ref("CellField"), { text: ", active, in place of a skeleton or shimmer" }] },
      { when: "Content has arrived in that area", use: [{ text: "The same " }, ref("CellField"), { text: ", now quiet and still, as the text fades in" }] },
      { when: "A surface wants a quiet texture", use: [ref("CellField"), { text: ", quiet tone, still" }] },
      { when: "A band that must visibly span its width, such as a rule under a title", use: [ref("CellField"), { text: ", anchored" }] },
      { when: "Loading must never sit behind content, or content wants a living border", use: [ref("CellField"), { text: ", frame" }] },
      { when: "Content wants a field growing in from one side", use: [ref("CellField"), { text: ", edge" }] },
      { when: "A small wait with no area to fill", use: [{ text: "Loader", href: "/components/loader" }, { text: ", not this" }] },
      { when: "Showing how far along something is", use: [{ text: "Not this. It says something is happening, not how much." }] },
    ],
    rules: [
      "It is a real automaton (Conway’s Game of Life). The frames are computed by the rule when the system is built, and the loop plays them forward, then back, so it closes without a jump; the loop as a whole is not the rule running. Nothing is simulated in the page.",
      "Two states, moving or still, and two tones. Active moves; off, it stops on the frame it is on. The default tone is surface/cell; the quiet tone is surface/cell-quiet. Changing the tone eases the colour; the state alone does not change it.",
      "Text may sit only on a quiet field that is still. Nothing sits on a default field: use the frame, the edge or a band so content is clear of the cells. A fill field in the default tone may be given children (a site may place content on a solid surface inside it), but bare text there fails contrast.",
      "Frame is the same component with one more rule: the outer two cells follow the rule, the next three show only cells that die young (this frame minus the frame three steps earlier), and nothing lives further in, so the centre is always clear.",
      "Slow: seven steps a second. With reduced motion it never moves and shows one frame, in either state.",
      "Decoration: the field is hidden from assistive technology. A loading state also needs words (see Loader) or a status message.",
      "The colours are tints of the accent. They are not status colours and they are not elevation.",
      "A field under 8 cells tall shows a slice of the tile that reads as a band, about 17% filled, instead of the tile's top rows: the build picks the frame and rows, and the field starts its loop there. Taller fields are unchanged. This is the default, not an option.",
      "anchored pins a fixed 2 by 2 block of cells (the simplest still life in the Game of Life) to each end of a fill field, centred on its height, so the band visibly spans its full width: two fixed points with the living cells between them. The blocks never move and take the field's colour; the field is sized to whole cells so the end block lands on the grid. Frame and edge ignore it.",
      "Sparingly as texture: one or two fields in view, not every card.",
      "The frame holds its content: it pads its children by the band plus one empty cell (6 cells, space/700), so they sit inside the band without measuring. Below layout/breakpoint/md the band is 1 cell then 2 and the padding 4 cells (space/600). Fill has no padding.",
      "Edge is alive at one edge (end by default, or start, top, bottom, in logical directions): cells are full at that edge and thin out moving away from it, in three bands sharing the reach (all cells, cells at most three steps old, cells one step old), then stop. Along the inline axis the reach is a third of the box in whole cells; along the block axis it is twelve cells (space/900), since a box's height follows its content. It pads its content on the live side by the reach plus one cell. Below layout/breakpoint/md, start and end behave as top, so on a phone the field is a band above the content.",
      "In the frame and edge variants the field is a whole number of cells in each direction (centred in the frame, flush with the live edge for an edge), so every side shows whole cells whatever the box size (in browsers with CSS round(); elsewhere the field fills the box). In fill, the cells tile from the top left, so a box that is not a multiple of 8px shows partial cells at its right and bottom edges; size fill fields in multiples of space/200 where the edge shows.",
    ],
    extra: [
      {
        title: "Colours",
        blocks: [
          { kind: "p", text: "The tone picks the role: default is surface/cell, quiet is surface/cell-quiet. The public custom properties --ht-cell-field-color and --ht-cell-field-color-active override it, set in CSS or through the color and activeColor props. Each takes one colour or a list of two to four: a list is a range, spread across the field from the top left to the bottom right, and each cell takes the colour at its position. Without activeColor the moving colour is the still colour. Values should be the system's colour variables; the consumer rules still forbid raw colour values in a site." },
          { kind: "live", example: "cell-field-colours", label: "The default tone; the quiet tone, with text; one colour, status/working/subtle; and a range from status/working/subtle to status/done/subtle", code: `<CellField />\n<CellField tone="quiet">…</CellField>\n<CellField color="var(--ht-color-status-working-subtle)" />\n<CellField active color={["var(--ht-color-status-working-subtle)", "var(--ht-color-status-done-subtle)"]} />` },
          { kind: "list", items: [
            "The four contrast pairs cover the quiet tone only, still. With any other colour, text on a still field must reach 4.5:1 against the darkest colour in the range, and that is the site's job to check.",
            "The default tone is not a status colour. A site may pass a status role's subtle colour when the field belongs to something with that status.",
            "A plain colour eases when the tone or the colour changes; a range switches without easing.",
          ] },
        ],
      },
    ],
    examples: [
      { kind: "live", example: "cell-field-states", label: "Default tone, still and active; nothing sits on either", code: `<CellField />\n<CellField active />` },
      { kind: "live", example: "cell-field-band", label: "A band 4 cells tall, plain and anchored, at a width that is not a multiple of 8: the short slice reads as a band, and the anchors sit flush with each end", code: `<CellField style={{ blockSize: "calc(var(--ht-space-200) * 4)" }} />\n<CellField anchored style={{ blockSize: "calc(var(--ht-space-200) * 4)" }} />` },
      { kind: "live", example: "cell-field-frame", label: "Frame: still with text in the clear centre, and active around a loading label; the frame pads its own content", code: `<CellField variant="frame" active>\n  <span className="ht-ui-small">Loading figures</span>\n</CellField>` },
      { kind: "live", example: "cell-field-edges", label: "Edge: end (the default) and start, active; the text sits in the clear two thirds. Narrow the window and both become a band above the content", code: `<CellField variant="edge" active>…</CellField>\n<CellField variant="edge" edge="start">…</CellField>` },
      { kind: "live", example: "cell-field-frame-padding", label: "A frame box of 300 by 140, not a multiple of 8: whole cells on every side, the content inset by exactly the padding", code: `<CellField variant="frame" style={{ inlineSize: 300, blockSize: 140 }}>…</CellField>` },
      { kind: "live", example: "cell-field-sequence", label: "The sequence: the default tone moving for about a second, then quiet and still as the text fades in (reload to see it again). This composition is the pattern Content arriving, at /patterns/content-arriving", code: `const [arrived, setArrived] = useState(false);\n…\n<CellField active={!arrived}>\n  <div style={{ opacity: arrived ? 1 : 0 }}>…</div>\n</CellField>` },
      { kind: "live", example: "cell-field-texture", label: "As a quiet texture on a card: the quiet tone, still, with text on it", code: `<Card offset={false}>\n  <CellField tone="quiet" as="div">…</CellField>\n</Card>` },
    ],
  },
  loader: {
    when: [
      { when: "A small wait with no area to fill (an action, an inline fetch)", use: [ref("Loader")] },
      { when: "A card, image or section is loading", use: [{ text: "Cell field", href: "/components/cell-field" }, { text: ", active, not this" }] },
    ],
    rules: [
      "A five by five Cell field running one glider. The glider returns to its start every 20 steps, so it loops exactly.",
      "Always with words. “Loading” by default; say what is loading when you can (“Loading figures”).",
      "Announced to assistive technology as a status. The cells themselves are hidden.",
      "No box and no track: only the live cells are drawn.",
      "With reduced motion the glider is still and the words carry it.",
    ],
    examples: [{ kind: "live", example: "loader", label: "The default, one that says what is loading, and one in another colour", code: `<Loader />\n<Loader label="Loading figures" />\n<Loader color="var(--ht-color-status-working-fill)" />` }],
  },
  divider: {
    when: [
      { when: "Separating rows inside a surface or list", use: [ref("Divider"), { text: ", hairline" }] },
      { when: "Closing a header or opening a footer", use: [ref("Divider"), { text: ", strong" }] },
    ],
    rules: ["A divider separates; it does not decorate. If spacing alone does the job, use spacing.", "Hairline between rows. Strong only at the edges of a page region."],
    examples: [
      { kind: "live", example: "divider-hairline", label: "Hairline: border/divider at border/width/thin", code: `<Divider />` },
      { kind: "live", example: "divider-strong", label: "Strong: border/strong at border/width/thick", code: `<Divider weight="strong" />` },
    ],
  },
  thumbnail: {
    when: [
      { when: "Showing one image that links somewhere", use: [ref("Thumbnail"), { text: " with an href" }] },
      { when: "Listing several pieces of work", use: [{ text: "Thumbnail list", href: "/components/thumbnail-list" }, { text: ", which is built from this" }] },
    ],
    rules: [
      "The thumbnail is the image itself.",
      "At rest: no border. The image sits on surface/sunken.",
      "On hover: the ink border (border/strong, thick) and the orange offset arrive together, as a short animation of about 150ms.",
      "The offset is decoration and motion. The tones are the elevation system. Neither replaces the other.",
      "Reduced motion: the hover state appears without animating.",
    ],
    examples: [{ kind: "live", example: "thumbnail-states", label: "At rest, hovered, focused as a link, and empty before the image loads", code: `<Thumbnail src="/images/evidence.png" alt="An orange disc" href="/work/evidence" />` }],
  },
  "top-bar": {
    when: [
      { when: "Starting any page of a site", use: [ref("TopBar"), { text: ", once, above everything" }] },
      { when: "Linking to the site's few main pages", use: [{ text: "Nav links", href: "/components/nav-link" }, { text: " inside the Top bar, at the end" }] },
      { when: "Introducing the page itself", use: [{ text: "Page opener", href: "/patterns/page-opener" }, { text: " or " }, { text: "Page header", href: "/patterns/page-header" }, { text: ", below the Top bar" }] },
      { when: "A site with more than about five destinations", use: [{ text: "Not this. That needs a navigation pattern, which the system does not have yet." }] },
      { when: "One control belongs beside the links, such as a theme toggle", use: [{ text: "The end slot, after the links" }] },
    ],
    rules: [
      "Brand at the start, links at the end, between two strong dividers: one above the bar and one below, gap/md from it. The brand and the links are indented space/400 from the ends of the lines, so the lines run past them. Nothing else.",
      "The brand is the site's name in ui/label, with an optional mark before it (a slot the size of space/400; the system ships no mark). It links to the home page.",
      "Links are Nav links with no arrow, gap/lg apart. The current page is marked current.",
      "The end slot takes one control after the links, gap/lg from the last. One only, and nothing that belongs in the links: it is a control, not a destination. This site puts its theme toggle there.",
      "It spans the page container and sits on the page background. No surface, no box, no shadow, and it does not stick while scrolling. The page margin stays above the top line; the component adds no space of its own outside its lines.",
      "On phones it stays one row. If the links do not fit, there are too many: show fewer at that width, or none at all, in which case the bar is the brand and the control and no navigation landmark is rendered. This site does exactly that, because its brand and four links need twice the room a 390 screen has.",
      "It is the page's header landmark and the links are a navigation landmark with a label, so it sits directly in the page, outside main.",
    ],
    examples: [
      { kind: "live", example: "top-bar-default", label: "The default: mark, name, one link", code: `<TopBar brand="Augustine von Trapp" mark={<Mark />} links={[{ href: "/contact", label: "Contact" }]} linkComponent={Link} />` },
      { kind: "live", example: "top-bar-three-links", label: "Three links, one current. At phone width this name and three links do not fit on the row, and the last link falls off the end: that is the sign there are too many", code: `<TopBar brand="Augustine von Trapp" mark={<Mark />} links={[{ href: "/work", label: "Work", current: true }, { href: "/writing", label: "Writing" }, { href: "/contact", label: "Contact" }]} linkComponent={Link} />` },
      { kind: "live", example: "top-bar-no-mark", label: "No mark", code: `<TopBar brand="Augustine von Trapp" links={[{ href: "/contact", label: "Contact" }]} />` },
      { kind: "live", example: "top-bar-control", label: "One control in the end slot, after the links", code: `<TopBar brand="Augustine von Trapp" links={links} end={<ThemeToggle />} />` },
    ],
  },
  "footer-bar": {
    when: [
      { when: "Ending any page of a site", use: [ref("FooterBar"), { text: ", once, below everything" }] },
      { when: "Pointing to one related place (a blog, a source repository)", use: [{ text: "The line at the end of the Footer bar" }] },
      { when: "A footer with columns of links", use: [{ text: "Not this. Keep the footer to one row." }] },
    ],
    rules: [
      "A strong divider above, the site's name at the start, one line at the end, gap/md apart. Nothing else.",
      "Both texts are small (ui/meta) and text/muted. The line at the end may contain up to two links, separated by a middle dot.",
      "It spans the page container and sits on the page background.",
      "On phones the two texts stack, name first.",
      "It is the page's footer landmark, so it sits directly in the page, outside main.",
    ],
    examples: [
      { kind: "live", example: "footer-bar-default", label: "The default: name at the start, one line at the end", code: `<FooterBar name="augustinevontrapp.com">Writing at creatingwithsystems.com</FooterBar>` },
      { kind: "live", example: "footer-bar-link", label: "The line holding two links, the most it takes", code: `<FooterBar name="augustinevontrapp.com">\n  <a href="https://creatingwithsystems.com">creatingwithsystems.com</a> · <a href={REPO}>Source on GitHub</a>\n</FooterBar>` },
    ],
  },
  "thumbnail-row": {
    when: [
      { when: "Linking to one piece of work with a picture and a line of text", use: [ref("ThumbnailRow")] },
      { when: "Navigating client-side, or tracking the click", use: [ref("ThumbnailRow"), { text: " with linkComponent and onClick, as on " }, { text: "Button", href: "/components/button" }] },
      { when: "Listing several", use: [{ text: "Thumbnail list", href: "/components/thumbnail-list" }, { text: ", which is built from this" }] },
    ],
    rules: [
      "Sits directly on the page. Not a card.",
      "The whole row is the link. Hovering anywhere on it animates its thumbnail.",
      "On hover the row takes surface/hover. That tone is the elevation system; the thumbnail’s offset is decoration.",
      "Keyboard focus: a thick border/focus ring around the row. The offset is not a focus indicator.",
      "On narrow screens the text drops below the image.",
      "No tags, pills or index numbers.",
    ],
    examples: [
      { kind: "live", example: "thumbnail-row", label: "At rest, directly on the page", code: `import Link from "next/link";\n\n<ThumbnailRow href="/work/evidence" linkComponent={Link} onClick={() => track("case_study_clicked")} title="Building an evidence-based design foundation" summary="Define the personas, map the journey…" image="/images/evidence.png" />` },
      { kind: "live", example: "thumbnail-row-hover", label: "Hovered: surface/hover on the row, border and offset on its thumbnail", code: `<ThumbnailRow … state="hover" />  // docs only; the real state comes from :hover` },
      { kind: "live", example: "thumbnail-row-focus", label: "Keyboard focus: border/focus, thick, around the row", code: `<ThumbnailRow … state="focus" />  // docs only; the real state comes from :focus-visible` },
    ],
  },
  "thumbnail-list": {
    when: [{ when: "Listing a few pieces of work to open", use: [ref("ThumbnailList"), { text: " of " }, { text: "Thumbnail rows", href: "/components/thumbnail-row" }] }],
    rules: [
      "Rows separated by hairline dividers.",
      "Sits directly on the page. Not a set of cards.",
      "For a short list, not a feed.",
      "The list extends into the side margin by the rows' side padding (space/400), so row content lines up with the heading above it and the hover tone spreads outward. Give it a parent with at least that much margin on phones.",
    ],
    examples: [
      { kind: "live", example: "thumbnail-list", label: "Three rows with hairline dividers; hover a row to see it react", code: `<ThumbnailList aria-label="Selected work">\n  <ThumbnailRow href="/work/evidence" title="Building an evidence-based design foundation" summary="…" image="/images/evidence.png" />\n  <ThumbnailRow href="/work/tactical" title="Solving tactical UI/UX problems" summary="…" image="/images/tactical.png" />\n</ThumbnailList>` },
      { kind: "live", example: "thumbnail-list-hover", label: "The middle row hovered", code: `<ThumbnailRow … state="hover" />  // docs only` },
      { kind: "live", example: "alignment-guide", label: "Under a heading, with a guide line on the content edge: the first thumbnail lines up with the heading and the hover tone reaches into the margin", code: `<h2>Selected work</h2>\n<Card>…</Card>\n<ThumbnailList>…</ThumbnailList>` },
    ],
  },
};

const componentBySlug = (slug: ComponentSlug): ComponentInfo => {
  const c = componentData().components.find((x) => x.slug === slug);
  if (!c) throw new Error(`dist/components.json has no component with slug ${slug}; run npm run components:build`);
  return c;
};
const componentByName = (name: string): ComponentInfo => {
  const c = componentData().components.find((x) => x.name === name);
  if (!c) throw new Error(`dist/components.json has no component ${name}; run npm run components:build`);
  return c;
};
/** The level record of a component, or its group record for a layout helper. */
const levelOf = (c: ComponentInfo): Level => {
  const d = componentData();
  const l = c.group ? d.groups.find((x) => x.id === c.group) : d.levels.find((x) => x.id === c.level);
  if (!l) throw new Error(`levels.json has no level or group for ${c.name}`);
  return l;
};
export const componentTitle = (slug: ComponentSlug) => componentBySlug(slug).title;
const storyDocsId = (c: ComponentInfo) => `${levelOf(c).plural.toLowerCase()}-${c.title.toLowerCase().replace(/\s+/g, "-")}--docs`;
/** A link to a component's page; the layout helpers share one page, with an anchor each. */
const partLink = (c: ComponentInfo): Part => ({ text: c.title, href: c.group === "layout" ? `/components/layout#${c.slug}` : `/components/${c.slug}` });
const joinParts = (items: Part[], last = " and "): Part[] => items.flatMap((p, i) => (i === 0 ? [p] : [{ text: i === items.length - 1 ? last : ", " }, p]));

function propsTable(c: ComponentInfo): Block[] {
  const blocks: Block[] = [
    {
      kind: "rows",
      columns: ["Prop", "Type", "Default", "Description"],
      cells: [{ basis: LABEL, grow: 0 }, { basis: `calc(${READING} * 0.3)`, grow: 0 }, { basis: "var(--ht-space-800)", grow: 0 }, { basis: `calc(${READING} * 0.5)`, grow: 1 }],
      rows: c.props.map((p) => [code(p.name + (p.required ? "" : "?")), code(p.type), p.default ? code(p.default) : { text: p.required ? "required" : "", muted: true }, { text: p.description, muted: true }]),
    },
  ];
  if (c.extra.length) blocks.push({ kind: "p", text: `Also accepts ${c.extra.map((e) => e.replace(/^Omit<ComponentPropsWithoutRef<"(\w+)">.*$/, "the attributes of a $1")).join(", ")}.`, muted: true });
  return blocks;
}

/** The tokens a component's own CSS uses, each checked against the token set like the scenario tables. */
function tokensUsed(data: TokenData, c: ComponentInfo): Block[] {
  if (!c.tokens.length && c.madeOf.length) {
    return [{ kind: "p", text: `Everything comes from ${c.madeOf.map((n) => componentByName(n).title).join(" and ")}; see their pages above.` }];
  }
  const rows: Cell[][] = c.tokens.map((p) => {
    const t = data.tokens.find((x) => x.path === p);
    if (!t) throw new Error(`component token ${p} is not in dist/tokens.json`);
    return [code(t.path), { text: t.description ?? (t.type === "typography" ? "Text style" : ""), muted: true }];
  });
  const blocks: Block[] = [{ kind: "rows", headless: true, columns: ["Token", "Description"], cells: [{ basis: `calc(${READING} * 0.35)`, grow: 0 }, { basis: READING, grow: 1 }], rows }];
  if (c.madeOf.length) blocks.push({ kind: "p", text: `Plus everything ${c.madeOf.map((n) => componentByName(n).title).join(" and ")} uses.`, muted: true });
  return blocks;
}

/** The full import block for an example: the components, the CSS they need, and text-styles.css when the example uses a text-style class. */
const importBlock = (names: string[], example: string): Block[] => {
  const classesUsed = [...new Set([...example.matchAll(/className="(ht-(?:heading|reading|ui|voice)-[a-z0-9-]+)/g)].map((m) => `.${m[1]}`))];
  const lines = [`import { ${names.join(", ")} } from "holotekt-design-system/components";`, `import "holotekt-design-system/tokens.css";      // the variables`, `import "holotekt-design-system/components.css";  // the component classes`];
  if (classesUsed.length) lines.push(`import "holotekt-design-system/text-styles.css"; // ${classesUsed.join(", ")} used below`);
  return [
    { kind: "md", markdown: ["```tsx", ...lines, "", example, "```"].join("\n") },
    { kind: "links", items: [{ text: "Every entry point in one table →", href: "/getting-started#what-the-package-ships", note: "which file holds what, themes, fonts and breakpoints" }] },
  ];
};

export function componentPage(slug: ComponentSlug): Page {
  const c = componentBySlug(slug);
  const level = levelOf(c);
  const doc = COMPONENT_DOCS[slug];
  const data = tokenData();
  const page: Page = { route: `/components/${slug}`, title: c.title, description: c.summary, template: "component", back: { text: "Components", href: "/components" }, level, blocks: [] };
  const i = COMPONENT_PAGES.indexOf(slug);
  const prev = i > 0 ? COMPONENT_PAGES[i - 1] : undefined;
  const next = i < COMPONENT_PAGES.length - 1 ? COMPONENT_PAGES[i + 1] : undefined;
  const parts = c.madeOf.map((n) => componentByName(n));
  // The level sentence carries what the component is made of, so the band stays three columns.
  const levelParts: Part[] = [{ text: level.name, href: `/components#${level.plural.toLowerCase()}` }, { text: `. ${level.rule}` }];
  if (parts.length) levelParts.push({ text: " Made of " }, ...joinParts(parts.map(partLink)), { text: "." });
  page.blocks.push({ kind: "facts", items: [
    { label: "Level", parts: levelParts },
    { label: "Import", text: `${c.name} from holotekt-design-system/components, with tokens.css, components.css and text-styles.css.` },
    { label: "Storybook", text: "Stories cover every state, both themes and the accessibility checks." },
  ] });
  page.blocks.push({ kind: "h2", text: "When to use it" });
  page.blocks.push({ kind: "rows", columns: ["When you are…", "Use"], strongRule: true, cells: [{ basis: `calc(${READING} * 0.4)`, grow: 28 }, { basis: READING, grow: 72 }], rows: doc.when.map((r) => [{ text: r.when }, { parts: r.use }]) });
  page.blocks.push({ kind: "h2", text: "Live examples" }, { kind: "p", text: "The real component, on the default page background, in the site's current theme.", muted: true }, ...doc.examples);
  page.blocks.push({ kind: "h2", text: "Rules" }, { kind: "list", items: doc.rules });
  for (const section of doc.extra ?? []) page.blocks.push({ kind: "h2", text: section.title, id: section.title.toLowerCase() }, ...section.blocks);
  page.blocks.push({ kind: "h2", text: "Props" }, { kind: "p", text: c.description }, ...propsTable(c));
  page.blocks.push({ kind: "h2", text: "Tokens it uses" }, { kind: "p", text: "Only existing tokens. If a component needs a value that is not a token, the token comes first. The build fails on a variable that is not a published token.", muted: true }, ...tokensUsed(data, c));
  page.blocks.push({ kind: "h2", text: "Import" }, ...importBlock([c.name, ...c.madeOf.filter((n) => doc.examples[0].code.includes(`<${n}`))], doc.examples[0].code));
  page.blocks.push({ kind: "links", items: [{ text: `${c.title} stories in Storybook →`, href: `/storybook/?path=/docs/${storyDocsId(c)}`, note: "every state, both themes, accessibility checks" }] });
  page.blocks.push({ kind: "pager", prev: prev && { text: componentTitle(prev), href: `/components/${prev}` }, next: next && { text: componentTitle(next), href: `/components/${next}` } });
  return page;
}

export function componentsIndexPage(): Page {
  const data = componentData();
  const line = (c: ComponentInfo) => `${c.summary} ${c.madeOf.length ? `Made of ${c.madeOf.map((n) => componentByName(n).title).join(" and ")}. ` : ""}${c.props.length} props.`;
  const blocks: Block[] = [{ kind: "p", text: "Atomic design: small parts combine into larger ones, and each level only uses the levels below it. Build from below: if the part you need does not exist, add the atom first." }];
  for (const tier of [...data.levels, ...data.groups]) {
    const isGroup = data.groups.includes(tier);
    const list = data.components.filter((c) => (isGroup ? c.group === tier.id : c.level === tier.id));
    if (!list.length) continue;
    blocks.push({ kind: "h2", text: tier.plural, id: tier.plural.toLowerCase() }, { kind: "p", text: tier.rule, muted: true });
    if (tier.id === "layout") blocks.push({ kind: "p", text: "Five helpers on one page: building blocks that place things, not page layouts. A group beside the levels, not a level.", muted: true });
    blocks.push({ kind: "index", rows: list.map((c) => ({ title: c.title, line: line(c), href: isGroup ? `/components/layout#${c.slug}` : `/components/${c.slug}` })) });
  }
  blocks.push({ kind: "p", text: data.above, muted: true });
  return {
    route: "/components",
    title: "Components",
    description: "React components built on the tokens, organised by atomic level: atoms, molecules and organisms. Import them from holotekt-design-system/components.",
    template: "bare",
    back: { text: "Home", href: "/" },
    blocks,
  };
}

// --- layout helpers (one page for the group) --------------------------------------------------------

const LAYOUT_HELPERS = ["Container", "Stack", "Cluster", "Grid", "Section"] as const;
const LAYOUT_EXAMPLES: Record<(typeof LAYOUT_HELPERS)[number], Extract<Block, { kind: "live" }>> = {
  Container: { kind: "live", example: "layout-container", label: "Page width (the default) with the page margin at the sides, and a reading Container nested inside it with no margin of its own", code: `<Container>\n  …\n  <Container width="reading">…</Container>\n</Container>` },
  Stack: { kind: "live", example: "layout-stack", label: "sm, md (default), lg and section gaps", code: `<Stack gap="lg">\n  <Card>…</Card>\n  <Card>…</Card>\n</Stack>` },
  Cluster: { kind: "live", example: "layout-cluster", label: "A row of buttons from the start, and a brand with links set between", code: `<Cluster gap="lg" align="between">\n  <a href="/">holotekt</a>\n  <Cluster as="ul">…</Cluster>\n</Cluster>` },
  Grid: { kind: "live", example: "layout-grid", label: "Nine and three collapsing at md (640, the default), then three fours collapsing at lg (1024); narrow the window to see each go full width", code: `<Grid>\n  <Grid.Item span={9}>…</Grid.Item>\n  <Grid.Item span={3}>…</Grid.Item>\n</Grid>\n<Grid collapse="lg">…</Grid>` },
  Section: { kind: "live", example: "layout-section", label: "Two sections in a Stack at the section gap: the bar, the heading, then the content, and the space between them from the Stack", code: `<Stack gap="section">\n  <Section heading="See my work">…</Section>\n  <Section heading="Read the notes">…</Section>\n</Stack>` },
};

export function layoutPage(): Page {
  const data = tokenData();
  const helpers = LAYOUT_HELPERS.map((n) => componentByName(n));
  const level = levelOf(helpers[0]);
  const page: Page = {
    route: "/components/layout",
    title: "Layout helpers",
    description: "Five helpers that place things: Container, Stack, Cluster, Grid and Section. They have no look of their own. A page uses them instead of writing its own margins, so spacing stays consistent.",
    template: "component",
    back: { text: "Components", href: "/components" },
    level,
    blocks: [],
  };
  page.blocks.push({ kind: "facts", items: [
    { label: "Group", parts: [{ text: "Layout", href: "/components#layout" }, { text: `, beside the levels, not a level. ${level.rule} Only ` }, { text: "Section", href: "#section" }, { text: " is made of other components, the " }, { text: "Accent bar", href: "/components/accent-bar" }, { text: " and a " }, { text: "Stack", href: "#stack" }, { text: "." }] },
    { label: "Import", text: "Container, Stack, Cluster, Grid and Section from holotekt-design-system/components, with tokens.css and components.css." },
    { label: "Storybook", text: "Each helper has its own stories, in both themes and at phone width." },
  ] });
  page.blocks.push({ kind: "h2", text: "When to use it" });
  page.blocks.push({ kind: "rows", columns: ["When you are…", "Use"], strongRule: true, cells: [{ basis: `calc(${READING} * 0.4)`, grow: 28 }, { basis: READING, grow: 72 }], rows: [
    [{ text: "Placing a page's content at the system's width" }, { parts: [{ text: "Container", href: "#container" }] }],
    [{ text: "Stacking things in a column" }, { parts: [{ text: "Stack", href: "#stack" }] }],
    [{ text: "A row that wraps: navigation links, a row of buttons" }, { parts: [{ text: "Cluster", href: "#cluster" }] }],
    [{ text: "Placing things on the column grid" }, { parts: [{ text: "Grid", href: "#grid" }] }],
    [{ text: "Opening a major part of a page" }, { parts: [{ text: "Section", href: "#section" }] }],
  ] });
  page.blocks.push({ kind: "p", text: "These are building blocks, not page layouts. Which regions a page has, and how they reflow, is still each product's decision: if a layout needs more than these do, it is a template and belongs to the product." });
  page.blocks.push({ kind: "h2", text: "Rules" }, { kind: "list", items: [
    "No look of their own. No color, border, radius or shadow. If it needs a surface, put a Card inside.",
    "Space comes from the parent's gap, never from margins on the children.",
    "Only the named steps. There is no way to pass an arbitrary number.",
    "Few options. If a layout needs something these cannot do, it is a template, and it belongs to the product.",
    "Each takes the HTML element it should render as, so structure stays meaningful (a list, a nav, a section).",
    "Decorations that sit outside a box, like the card offset, are reserved by the component that draws them. A helper never compensates for one.",
    "They work with no base loaded, like every other component.",
  ] });
  for (const c of helpers) {
    page.blocks.push({ kind: "h2", text: c.title, id: c.slug });
    page.blocks.push({ kind: "p", text: c.description });
    page.blocks.push(LAYOUT_EXAMPLES[c.name as (typeof LAYOUT_HELPERS)[number]]);
    if (c.name === "Container") page.blocks.push({ kind: "p", text: "Only the page width carries the page margin. A reading Container is width and centring alone, so nesting one inside a page Container does not double the margin: the page Container keeps the content off the screen edge, the reading Container sets the measure.", muted: true });
    if (c.name === "Stack") page.blocks.push({ kind: "p", text: "There is no zero step, on purpose: things with no space between them do not need a Stack.", muted: true });
    if (c.name === "Grid") page.blocks.push({ kind: "list", items: [
      "collapse says where every item goes full width: at and below md (layout/breakpoint/md, 640, the default) or lg (layout/breakpoint/lg, 1024). With md, spans hold in the tablet range from 641 to 1023, where a 3 of 12 is about 150 wide; choose lg when a span would be too narrow there.",
      "Order when collapsed: there is no option. className on Grid.Item is the hook for placement; changing an item's visual order when the grid collapses (a note beside its figure on desktop, above it on a phone) is a product decision made there, in the product's own stylesheet. Visual order should not contradict reading order where it matters.",
    ] });
    if (c.name === "Section") page.blocks.push({ kind: "list", items: [
      "A Section carries no margin of its own. A page places its sections with Stack gap=\"section\"; the Section keeps only its internal spacing (bar, heading, content at gap/md).",
      "The level prop is for document structure and does not change the size: the heading is always heading/2. A smaller subsection heading is a heading inside a Stack, not a Section.",
    ] });
    page.blocks.push({ kind: "h3", text: `${c.title} props` }, ...propsTable(c));
    if (c.name === "Grid") { const item = componentData().components.find((x) => x.name === "Grid"); void item; page.blocks.push({ kind: "p", text: "Grid.Item takes span (1 to 12, default 12), as and className.", muted: true }); }
    page.blocks.push({ kind: "h3", text: "Tokens it uses" }, ...tokensUsed(data, c));
  }
  page.blocks.push({ kind: "h2", text: "Import" }, ...importBlock(["Container", "Stack", "Cluster", "Grid", "Section"], `<Container>\n  <Section heading="See my work">\n    <Grid>\n      <Grid.Item span={8}>…</Grid.Item>\n      <Grid.Item span={4}>…</Grid.Item>\n    </Grid>\n  </Section>\n</Container>`));
  page.blocks.push({ kind: "links", items: helpers.map((c) => ({ text: `${c.title} stories in Storybook →`, href: `/storybook/?path=/docs/${storyDocsId(c)}` })) });
  return page;
}

// --- patterns (guidance, not code in the package) -------------------------------------------------

export const PATTERNS = ["page-opener", "page-header", "content-arriving", "card-holding-a-layout"] as const;
export type PatternSlug = (typeof PATTERNS)[number];

type PatternLayout = { name: string; when: string; example: LiveId };
type Pattern = { title: string; role: string; when: { when: string; use: Part[] }[]; layouts: PatternLayout[]; inPage: { example: LiveId; when: string }; phone?: { example: LiveId; when: string }; behaviour: string[]; rules: string[]; parts: Part[]; usedBy: string; snippet: string; from?: { text: string; href: string } };
/** Where the pattern is in use. The portfolio is named only once it has shipped on the system. */
const usedByPortfolio = (here: string, there: string) => (PORTFOLIO_LIVE ? `${there} ${here}` : here);
const PATTERN_TITLES: Record<PatternSlug, string> = { "page-opener": "Page opener", "page-header": "Page header", "content-arriving": "Content arriving", "card-holding-a-layout": "A card holding a layout" };
const pattern = (slug: PatternSlug): Part => ({ text: PATTERN_TITLES[slug], href: `/patterns/${slug}` });

const PATTERN_INFO: Record<PatternSlug, Pattern> = {
  "page-opener": {
    title: "Page opener",
    role: "The strong introduction at the top of a landing page. Who this is and what they do, in one view.",
    when: [
      { when: "Opening a landing page: who this is and what they do", use: [{ text: "Page opener" }] },
      { when: "Opening any other page (a case study, an article)", use: [pattern("page-header"), { text: ", not this" }] },
      { when: "Introducing a section further down the page", use: [{ text: "Section", href: "/components/layout#section" }, { text: ", not this" }] },
    ],
    layouts: [
      { name: "The pattern", when: "A Back panel that runs off the start edge of the page with no margin and stops 26 cells (208px) short of the container's end; two bands of cells at the container width, 16 cells tall, one above the text and one below, so they cross the panel's end edge onto the page; between them the label, the page's h1 and the intro.", example: "page-opener-pattern" },
    ],
    inPage: { example: "page-opener-in-page", when: "On a landing page with the Top bar, the next section and the Footer bar, at normal spacing. Judge it here, not alone." },
    phone: { example: "page-opener-phone", when: "At 390 wide the shape is kept, smaller: the panel still runs off the start edge and stops 3 cells (24px) short of the container, the bands are 8 cells tall and cross its edge, text is inset space/400. Both bands stay. Shown in a 390px box with the phone values applied; a real phone gets them from the media query. A long intro makes the opener taller than a phone screen, which is the site's content to manage." },
    behaviour: [
      "Both bands are active for about one second after the page loads, then still. With reduced motion they are still from the start.",
      "The misregistration is deliberate: only the cells cross the panel's edge. The panel is a Back panel, part of the page's own plane, so the page's dots run over it; it is not a Card: no offset, no border.",
      "Text sits on the panel, never on cells, aligned space/700 inside the container so it lines up with the Top bar and the rest of the page, not with the shifted panel. The intro ends space/700 before the panel's end edge.",
      "Spacing: space/500 from the panel's edge to a band; space/700 from a band to the text; gap/lg between the label, the heading and the intro. On phones: space/400 and space/600.",
      "The one-second timing and the layout are a few lines in the product (in the snippet). Nothing is added to the package for them: the panel breaks out of the container with ordinary margins, and the bands are wider than the panel because they sit in the same grid cell as it, at the container width.",
    ],
    rules: [
      "One per page. It opens the page, below the Top bar.",
      "The heading is the page's only h1, in heading/display.",
      "Text never sits on moving cells.",
      "The panel is a Back panel: no offset, no border, and it sits directly on the page (not inside anything that forms a stacking context).",
    ],
    parts: [{ text: "Back panel", href: "/components/back-panel" }, { text: " · " }, { text: "Cell field", href: "/components/cell-field" }, { text: " (fill, default tone) × 2 · " }, { text: "Stack", href: "/components/layout#stack" }, { text: " · ui/label · heading/display · reading/body · space/500 · space/700 · gap/lg" }],
    usedBy: usedByPortfolio("This site's home page.", "augustinevontrapp.com, on its landing page, and"),
    snippet: `"use client";
import { useEffect, useState } from "react";
import { BackPanel, CellField, Stack } from "holotekt-design-system/components";
import "./page-opener.css";

export function PageOpener() {
  // Active for about a second after the page loads, then still; still from the start with reduced motion.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setSettled(true), reduced ? 0 : 1000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="page-opener">
      <BackPanel className="page-opener__panel" />
      <div className="page-opener__flow">
        <CellField className="page-opener__band" active={!settled} />
        <div className="page-opener__text">
          <Stack gap="lg">
            <span className="ht-ui-label">Product design // Systemic design</span>
            <h1 className="ht-heading-display">Products built to take hold, and keep growing.</h1>
            <p className="ht-reading-body">…</p>
          </Stack>
        </div>
        <CellField className="page-opener__band" active={!settled} />
      </div>
    </div>
  );
}

/* page-opener.css: the panel and the flow share one grid cell, so the bands are wider than the panel. */
.page-opener { display: grid; }
.page-opener > * { grid-area: 1 / 1; }
.page-opener__panel {
  margin-inline-start: calc(50% - 50vw);              /* to the page's start edge */
  margin-inline-end: calc(var(--ht-space-200) * 26);  /* 26 cells short of the container's end */
}
.page-opener__flow { display: flex; flex-direction: column; gap: var(--ht-space-700); padding-block: var(--ht-space-500); }
.page-opener__band { block-size: calc(var(--ht-space-200) * 16); }
.page-opener__text { padding-inline: var(--ht-space-700) calc(var(--ht-space-200) * 26 + var(--ht-space-700)); }
@media (max-width: 640px) { /* layout/breakpoint/md */
  .page-opener__panel { margin-inline-start: calc(-1 * var(--ht-layout-page-margin)); margin-inline-end: calc(var(--ht-space-200) * 3); }
  .page-opener__flow { gap: var(--ht-space-600); padding-block: var(--ht-space-400); }
  .page-opener__band { block-size: calc(var(--ht-space-200) * 8); }
  .page-opener__text { padding-inline: var(--ht-space-400) calc(var(--ht-space-200) * 3 + var(--ht-space-400)); }
}`,
  },
  "page-header": {
    title: "Page header",
    role: "The quieter introduction at the top of an inner page: a way back, the page's name, and a rule of cells that ends the header.",
    when: [
      { when: "Opening a case study, an article or any inner page", use: [{ text: "Page header" }] },
      { when: "The page has something to say before its content (an intro, facts, a summary)", use: [{ text: "Put it after the rule. That is the page's content, not part of this pattern." }] },
      { when: "A utility page (contact, legal)", use: [{ text: "Page header, title only: no field" }] },
      { when: "Opening the landing page", use: [pattern("page-opener"), { text: ", not this" }] },
    ],
    layouts: [
      { name: "The pattern", when: "Back link, title, and the field as a rule across the full width of the page container, with a hairline beneath. The pattern ends at the rule.", example: "page-header-rule" },
      { name: "Title only", when: "The back link and the title alone. Pick it for a utility page, where the field is left off.", example: "page-header-title" },
    ],
    inPage: { example: "page-header-in-page", when: "On an inner page with the Top bar, placeholder content after the rule, and the Footer bar, at normal spacing. Everything after the hairline belongs to the page." },
    behaviour: [
      "The rule is a Cell field (fill, still, default tone, anchored) 4 cells tall across the full width of the page container, not the reading width, with a hairline Divider beneath it. It does a divider's job: it ends the header. It never moves, and the anchored ends mean it visibly spans the width whatever the frame shows.",
      "Three equal steps of space/600 (32px): from the bottom of the title's letters to the top of the field; the field itself; from the bottom of the field to the hairline. The first is measured from the title's baseline, not its line box: in heading/1 about 0.23em of the line box sits below the baseline, so the title's margin is space/600 less that.",
      "What follows the rule belongs to the page: an intro, facts, the first section. The pattern does not prescribe it. gap/lg separates it from the hairline.",
    ],
    rules: [
      "Order: a back link (Nav link, arrow before), the title, the rule. The pattern ends at the rule. The rule is anchored: a fixed 2 by 2 block at each end.",
      "No card and no offset in the header.",
      "The title is the page's only h1, in heading/1. heading/display belongs to the Page opener.",
      "One per page, at the top. On utility pages use the title alone.",
    ],
    parts: [{ text: "Nav link", href: "/components/nav-link" }, { text: " (arrow before) · " }, { text: "Cell field", href: "/components/cell-field" }, { text: " (fill, still, default tone, anchored) · " }, { text: "Divider", href: "/components/divider" }, { text: " (hairline) · " }, { text: "Stack", href: "/components/layout#stack" }, { text: " · heading/1 · space/600 · gap/lg" }],
    usedBy: usedByPortfolio("Every inner page on this site.", "augustinevontrapp.com, on every page below the landing page, and"),
    snippet: `import { CellField, Divider, NavLink, Stack } from "holotekt-design-system/components";

// In heading/1, 0.23em of the line box sits below the baseline; the step to the field is measured from the baseline.
const titleToField = "calc(var(--ht-space-600) - 0.23em)";

export function PageHeader() {
  return (
    <div>
      <Stack gap="md">
        <div><NavLink href="/" arrow="before">Home</NavLink></div>
        <h1 className="ht-heading-1" style={{ margin: 0, marginBlockEnd: titleToField, maxInlineSize: "var(--ht-layout-width-reading)" }}>Designing end-to-end user flows</h1>
      </Stack>
      {/* the rule: leave the field and the hairline off on a utility page */}
      <CellField anchored style={{ blockSize: "calc(var(--ht-space-200) * 4)", marginBlockEnd: "var(--ht-space-600)" }} />
      <Divider />
    </div>
  );
  // whatever the page needs first (an intro, facts, a summary) follows, gap/lg below the hairline
}`,
  },
  "content-arriving": {
    title: "Content arriving",
    role: "A loading area settling as its content appears: the field runs in the default tone while the content loads, then switches to the quiet tone and stops as the text fades in.",
    when: [
      { when: "An area of the page is waiting for its content", use: [{ text: "Content arriving" }] },
      { when: "A whole view is loading and there is nothing to place yet", use: [{ text: "Loader", href: "/components/loader" }] },
    ],
    layouts: [{ name: "Fill", when: "The area the content will take: the default tone, moving, then quiet and still with the content on it. Use the frame variant when the content must never sit under cells while loading.", example: "cell-field-sequence" }],
    inPage: { example: "content-arriving-in-page", when: "On an inner page: the Top bar, a Page header, the arriving area where the page's first content goes, and the Footer bar." },
    behaviour: ["The field moves in the default tone until the content arrives, then switches to the quiet tone and stops; the content fades in over the quiet, still field. With reduced motion the field never moves."],
    rules: ["Text sits only on the quiet tone, and only once the field is still.", "A loading state also needs words or a status message; the field alone is decoration.", "Say what arrived if it matters: the content, not a spinner, is the signal."],
    parts: [{ text: "Cell field", href: "/components/cell-field" }, { text: " (fill or frame, default then quiet), the content's own components" }],
    usedBy: "Nothing in production yet. It is shown here and on the Cell field page.",
    snippet: `const [arrived, setArrived] = useState(false);
// … setArrived(true) when the content is ready
<CellField active={!arrived} tone={arrived ? "quiet" : "default"}>
  <div style={{ opacity: arrived ? 1 : 0, transition: "opacity 400ms ease-out" }} aria-hidden={!arrived}>
    {content}
  </div>
</CellField>`,
    from: { text: "Shown first on the Cell field page", href: "/components/cell-field" },
  },
  "card-holding-a-layout": {
    title: "A card holding a layout",
    role: "Grouped facts side by side on one surface: a card is a container, and the layout helpers place what is inside.",
    when: [
      { when: "A few facts belong together and read across", use: [{ text: "A card holding a layout" }] },
      { when: "The facts introduce the page", use: [{ text: "This, placed after the " }, pattern("page-header"), { text: "'s rule as the page's own content" }] },
    ],
    layouts: [{ name: "Three columns", when: "A Grid of three Stacks inside a Card, each a label over a line. Pick it for a few facts that belong together and read across.", example: "card-layouts" }],
    inPage: { example: "card-layout-in-page", when: "On an inner page: after the Page header's rule, as the page's own content, with the Top bar and the Footer bar." },
    behaviour: ["On phones the grid collapses and the columns stack, in reading order."],
    rules: ["The card has no offset unless the group is the page's one flourish.", "Prose inside a card stays at the reading width.", "Space comes from the helpers' gaps, never from margins on the children."],
    parts: [{ text: "Card", href: "/components/card" }, { text: " · " }, { text: "Grid", href: "/components/layout#grid" }, { text: " · " }, { text: "Stack", href: "/components/layout#stack" }, { text: " · ui/label · ui/body" }],
    usedBy: "Nothing in production yet. It is shown here and on the Card page.",
    snippet: `<Card offset={false}>
  <Grid>
    {facts.map((f) => (
      <Grid.Item key={f.title} span={4}>
        <Stack gap="sm">
          <span className="ht-ui-label">{f.title}</span>
          <span className="ht-ui-body">{f.text}</span>
        </Stack>
      </Grid.Item>
    ))}
  </Grid>
</Card>`,
    from: { text: "Shown first on the Card page", href: "/components/card" },
  },
};
export const patternTitle = (slug: PatternSlug) => PATTERN_INFO[slug].title;

export function patternPage(slug: PatternSlug): Page {
  const p = PATTERN_INFO[slug];
  const i = PATTERNS.indexOf(slug);
  const prev = i > 0 ? PATTERNS[i - 1] : undefined;
  const next = i < PATTERNS.length - 1 ? PATTERNS[i + 1] : undefined;
  const page: Page = { route: `/patterns/${slug}`, title: p.title, description: p.role, template: "pattern", back: { text: "Patterns", href: "/patterns" }, blocks: [] };
  page.blocks.push({ kind: "facts", items: [
    { label: "Made of", parts: p.parts },
    { label: "Used by", text: p.usedBy },
    { label: "In the package", text: "No. A pattern is guidance; each product builds it from the snippet." },
  ] });
  page.blocks.push({ kind: "h2", text: "When to use it" });
  page.blocks.push({ kind: "rows", columns: ["When you are…", "Use"], strongRule: true, cells: [{ basis: `calc(${READING} * 0.4)`, grow: 28 }, { basis: READING, grow: 72 }], rows: p.when.map((r) => [{ text: r.when }, { parts: r.use }]) });
  page.blocks.push({ kind: "h2", text: "Layouts and when to pick each" });
  for (const l of p.layouts) {
    page.blocks.push({ kind: "h3", text: l.name }, { kind: "p", text: l.when }, { kind: "strip", example: l.example, label: `${p.title}, ${l.name.toLowerCase()}: as it would sit on a real page` });
  }
  page.blocks.push({ kind: "h2", text: "In a page" }, { kind: "p", text: p.inPage.when }, { kind: "strip", example: p.inPage.example, label: `${p.title} on a whole page, at the real page container`, wide: true });
  if (p.phone) page.blocks.push({ kind: "h2", text: "On a phone" }, { kind: "p", text: p.phone.when }, { kind: "strip", example: p.phone.example, label: `${p.title} at 390 wide` });
  page.blocks.push({ kind: "h2", text: "Behaviour" }, { kind: "list", items: p.behaviour });
  page.blocks.push({ kind: "h2", text: "Rules" }, { kind: "list", items: p.rules });
  page.blocks.push({ kind: "h2", text: "Snippet" }, { kind: "p", text: "Copy this into the product; nothing is imported for the pattern itself beyond the components it names.", muted: true }, { kind: "md", markdown: ["```tsx", p.snippet, "```"].join("\n") });
  if (p.from) page.blocks.push({ kind: "links", items: [{ text: `${p.from.text} →`, href: p.from.href }] });
  page.blocks.push({ kind: "pager", prev: prev && { text: patternTitle(prev), href: `/patterns/${prev}` }, next: next && { text: patternTitle(next), href: `/patterns/${next}` } });
  return page;
}

export function patternsIndexPage(): Page {
  return {
    route: "/patterns",
    title: "Patterns",
    description: "Repeatable compositions of components that solve a page-level job. A pattern is guidance: the system describes it, each product writes the code.",
    template: "bare",
    back: { text: "Home", href: "/" },
    blocks: [
      { kind: "h2", text: "How patterns work" },
      { kind: "rows", headless: true, columns: ["Term", "Meaning"], cells: [{ basis: LABEL, grow: 0 }, { basis: READING, grow: 1 }], rows: [
        [{ text: "Pattern" }, { text: "A documented way of combining components to do one job on a page. The system owns the guidance; each product writes the code." }],
        [{ text: "Named for its role" }, { text: "As colour roles are: for the job it does (Page opener), not for how it looks." }],
        [{ text: "Not imported" }, { text: "Each pattern page has live examples built on this site from the package's own components, and a snippet to copy. Nothing is added to the package exports." }],
        [{ text: "Made of what exists" }, { text: "Only released components and tokens. If a pattern needs something new, that goes to a component first." }],
        [{ text: "Becomes a component when" }, { text: "Two products use it the same way." }],
        [{ text: "Pattern or template" }, { text: "A pattern is one part of a page, described by the system. A template is a whole page layout, owned by a product. Templates and pages still belong to products." }],
        [{ text: "Judged on the page" }, { text: "A pattern that looks right alone can sit badly on a page. Every pattern page shows it on a whole page, with the Top bar, what follows, and the Footer bar; judge it there, not alone." }],
      ] },
      { kind: "h2", text: "The patterns" },
      { kind: "p", text: "Two of them open pages: the Page opener for the landing page, the Page header for every other page." },
      { kind: "index", rows: PATTERNS.map((slug) => ({ title: PATTERN_INFO[slug].title, line: PATTERN_INFO[slug].role, href: `/patterns/${slug}` })) },
    ],
  };
}

// --- getting started ------------------------------------------------------------------------------

/** Everything a consumer needs before the first import, generated from the package and token data. */
export function gettingStartedPage(): Page {
  const data = tokenData();
  const v = version();
  const num = (p: string) => { const t = data.tokens.find((x) => x.path === p); const val = t?.value as { value?: number } | number | undefined; return typeof val === "number" ? val : (val?.value ?? ""); };
  const mobile = data.modeCss.mobile as { media?: string } | undefined;
  const fonts = data.tokens.filter((t) => t.type === "fontFamily").map((t) => ({ token: t.path, family: showValue(t.value), ...data.fonts[t.path] }));
  const fontImports = fonts.flatMap((f) => (f.files ?? []).map((spec) => { const [w, style] = spec.split(/\s+/); return `import "${f.package}/${w}${style ? `-${style}` : ""}.css"; // ${f.family} ${spec}`; }));
  const md = `
## Install

\`\`\`sh
npm i github:august-holo/holotekt-design-system#v${v}
\`\`\`

Install by **release tag** (\`#v${v}\` is the current one; the [changelog](/changelog) lists them all). The package builds itself on install, so a clean clone needs nothing else. Peer dependencies: \`react\` and \`react-dom\` 18 or 19, optional, needed only for the components. Tested with Node 24 (CI) and Node 23 (locally), Next.js 16.4 (this site and the consumer fixture) and React 19.

## What the package ships

| Entry point | What it contains | When you need it |
| --- | --- | --- |
| \`holotekt-design-system/tokens.css\` | Every token as a CSS custom property (\`--ht-…\`), light and dark, desktop and mobile. **Variables only:** it sets nothing on \`html\` or \`body\`, so set your page background, text colour and default font yourself (see 5). | Always |
| \`holotekt-design-system/text-styles.css\` | One class per text style: \`.ht-heading-1\`, \`.ht-ui-label\`, \`.ht-voice-human\` and the rest. The six variables per style are in \`tokens.css\`; only the classes live here. | When you use the classes rather than the variables |
| \`holotekt-design-system/utilities.css\` | \`.ht-page-grid\`, the dotted grid that is the default page background. | When a page sits on the grid (the default) |
| \`holotekt-design-system/components.css\` | The styles of every component (\`.ht-button\`, \`.ht-card\` …), all values tokens. | With any component |
| \`holotekt-design-system/all.css\` | The four stylesheets above in one import. A shortcut only; it does **not** include the base or the fonts. | When you want everything |
| \`holotekt-design-system/base.css\` | **Optional** page defaults, in the \`base\` layer: the grid on \`html\`, \`text/primary\` and \`ui/body\` on \`body\`, underlined links in \`text/link\`, the focus ring, selection in \`accent/subtle\`, the hairline \`hr\`, and \`.ht-prose\` for ordinary article markup. Nothing else depends on it. **It leaves out** \`box-sizing\` and every element margin outside \`.ht-prose\`: a site still brings its own reset, in its own layer (see the cascade layers below). | When you would otherwise write these yourself |
| \`holotekt-design-system/fonts.css\` | **Optional:** the five families at the weights the text styles use, with the woff2 files and licences beside it in the package. Your bundler emits the files under its own hashed paths (Next.js does); nothing is copied to \`public/\`. | When you want the fonts in one line |
| \`holotekt-design-system/components\` | The React components, typed. | With any component |
| \`holotekt-design-system\` | The tokens as a JavaScript object, typed. | Rarely: when a value is needed in code |
| \`holotekt-design-system/tokens.json\`, \`/components.json\` | The resolved token data and the component manifest, also served at [/tokens.json](/tokens.json) and [/components.json](/components.json). | For tooling and agents |

### Adopt as much as you like

| Step | Import | You get |
| --- | --- | --- |
| 1. Tokens only | \`tokens.css\` | The variables. Everything else is yours. |
| 2. Plus text styles | \`text-styles.css\` | The \`.ht-heading-1\`, \`.ht-ui-label\` classes. |
| 3. Plus components | \`components.css\` and \`holotekt-design-system/components\` | The components. (\`all.css\` is steps 1 to 3 plus \`utilities.css\`.) |
| 4. Plus the base | \`base.css\` | The page defaults, so you stop writing them. |
| 5. Plus prose and fonts | \`class="ht-prose"\` on article markup, \`fonts.css\` | Articles styled from the heading and reading scales; the five families loaded. |

A site can stop at any step. This site runs on step 5; the consumer fixture stops at 3; Storybook renders every component with step 1 and the component stylesheet only, which is the proof that nothing depends on the base.

### The cascade layers

\`components.css\`, \`text-styles.css\`, \`utilities.css\`, \`all.css\` and \`base.css\` each open with \`@layer tokens, base, components;\`, so the order holds whichever of them you import first. \`tokens.css\` (custom properties) and \`fonts.css\` (font faces) carry no layer statement and need none. A bundler may minify the statement; the order it establishes is the same.

| Layer | Holds | Beats |
| --- | --- | --- |
| (unlayered) | \`tokens.css\`: custom properties only, nothing to override. Your own CSS, when it is not in a layer. | every layer |
| \`components\` | \`components.css\`, \`text-styles.css\`, \`utilities.css\` | \`base\` and your layers declared before it |
| \`base\` | \`base.css\` | your layers declared before it |

Two patterns follow, and they go in different places:

**Your reset goes in a layer of your own, declared first.** Left unlayered, a reset such as \`* { margin: 0; padding: 0 }\` beats the base and wipes the \`.ht-prose\` spacing and the components' padding. Declare your layer ahead of the system's and put the reset there; the system's layers then win over it, as they should. The order is fixed by the first \`@layer\` statement the browser meets, so the statement has to be loaded **before any system stylesheet**. In Next.js that means import order in the root layout, one file per step:

\`\`\`tsx
// app/layout.tsx
import "./layers.css";                    // only: @layer reset, tokens, base, components;
import "holotekt-design-system/all.css";
import "holotekt-design-system/base.css";
import "./reset.css";                     // @layer reset { *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0 } }
\`\`\`

Do not rely on a single \`global.css\` that puts the statement above \`@import\` lines: the CSS specification allows that, but Next's bundler inlines the imported files ahead of the statement, the system's order is met first, and \`reset\` lands last, where it wins. The consumer fixture checks the working pattern through Next.js: the built CSS keeps \`reset\` first, and a Card, a Button and a row keep their padding with the reset present.

**Your overrides stay unlayered** (or in a layer declared after \`components\`), so they win over the base and the components without a specificity fight. You never need to write into a layer the system owns.

## Import a component

\`\`\`tsx
import { Button, Card } from "holotekt-design-system/components";
import "holotekt-design-system/tokens.css";
import "holotekt-design-system/components.css";
import "holotekt-design-system/text-styles.css"; // only if you use the text-style classes

<Card>
  <span className="ht-ui-label">Label</span>
  A note in a person’s own words.
</Card>
<Button href="/map">Open the map →</Button>
\`\`\`

In a Next.js app, import the CSS once in the root layout. No build configuration is needed; the components are plain compiled modules. Every component is listed on [Components](/components) with its props and the tokens it uses.

## Themes

Light and dark are chosen by the \`data-theme\` attribute on the root element (\`<html>\`), which takes exactly these values:

| \`data-theme\` | Result |
| --- | --- |
| absent | Follows the reader's OS setting (\`prefers-color-scheme\`). |
| \`"dark"\` | Dark values, whatever the OS says. |
| \`"light"\` | Light values, whatever the OS says. Setting it to light **overrides** a reader's dark OS setting. |

This is how the built CSS is written: the dark values apply under \`:root[data-theme="dark"]\`, and under the OS preference only for \`:root:not([data-theme])\`. Any other value behaves like \`"light"\`. This site remembers the reader's choice in \`localStorage\` and applies it in an inline script before first paint; copy that pattern to avoid a flash.

## The page background

\`base.css\` puts the grid on \`html\` and the text defaults on \`body\` for you. Without the base: \`utilities.css\` ships \`.ht-page-grid\` (\`surface/page\` with dots in \`surface/dot\` at the dot pitch); put it on \`<html>\` and set the text defaults on \`body\` yourself, because \`tokens.css\` does not:

\`\`\`css
/* html carries class="ht-page-grid" */
body {
  margin: 0;
  color: var(--ht-color-text-primary);
  font-family: var(--ht-ui-body-font-family);
}
\`\`\`

Surfaces (\`surface/raised\`, \`surface/sunken\`, \`surface/overlay\`) are plain fills and cover the dots. The grid is decoration, not elevation; the [Color page](/foundations/color#default-page-background) has the rules.

## Fonts

One line loads the five families at the weights the text styles use (woff2, Latin subset, \`font-display: swap\`); the files and their licences ship in the package beside it, and your bundler emits them:

\`\`\`tsx
import "holotekt-design-system/fonts.css";
\`\`\`

Or load them your own way. The token stacks name the families \`${fonts.map((f) => f.family).join("\`, \`")}\`; from the @fontsource packages that is:

\`\`\`tsx
${fontImports.join("\n")}
\`\`\`

The family names in those packages match the first name in each token stack, which the build checks. The files are emitted by your bundler under its own hashed paths (Next.js does this for a \`url()\` inside an imported stylesheet); nothing is copied to \`public/\`. Preloading is optional: if you do, preload only the heading and interface faces at weight 400 (${fonts.filter((f) => ["font.family.heading", "font.family.sans"].includes(f.token)).map((f) => `\`${f.package?.split("/").pop()}-latin-400-normal.woff2\``).join(" and ")}). Licences: all five are OFL-1.1; the [Typography page](/foundations/typography) links each one.

## Breakpoints in CSS

The breakpoints are tokens (\`--ht-layout-breakpoint-md\` = ${num("layout.breakpoint.md")}, \`--ht-layout-breakpoint-lg\` = ${num("layout.breakpoint.lg")}), but **custom properties do not work inside \`@media\`**. Write the literal, name the token in a comment, and use the same query the system uses so your layout and the tokens change together:

\`\`\`css
/* layout.breakpoint.md = ${num("layout.breakpoint.md")}: the mobile tokens apply at this width and below */
@media ${mobile?.media ?? `(max-width: ${num("layout.breakpoint.md")}px)`} {
  .hero { padding-inline: var(--ht-layout-page-margin); }
}
\`\`\`

The mobile values of the tokens that step down (page margin, section gap, grid columns, the large heading sizes) apply at **${num("layout.breakpoint.md")} and below**; the exact query is in [tokens.json](/tokens.json) under \`modeCss.mobile.media\`. Where a media query is not needed, prefer a flex basis from the width tokens, which is how this site wraps its tables.

## Rules for your agents

Paste the block from [Rules for consuming sites](/consumer-rules) into your \`AGENTS.md\`. Agents can read every page of this site as Markdown from [llms.txt](/llms.txt).
`;
  return {
    route: "/getting-started",
  back: { text: "Home", href: "/" },
    title: "Getting started",
    description: "Install the package, import the right stylesheets and a component, choose a theme, set the page background, load the fonts and write breakpoints. The optional base, the adoption steps and the cascade layers. Everything before the first import.",
    blocks: [{ kind: "md", markdown: md.trim() }],
  };
}

export function decisionsPage(): Page {
  const list = decisions();
  return {
    route: "/decisions",
  back: { text: "Home", href: "/" },
    title: "Decisions",
    description: "Short notes on what was chosen, what was rejected and why. Newest first.",
    blocks: list.length ? [{ kind: "links", items: list.map((d) => ({ text: `${d.id}: ${d.title}`, href: `/decisions/${d.slug}`, note: `${d.date} · ${d.area}` })) }] : [{ kind: "p", text: "No decisions recorded yet." }],
  };
}

export function decisionPage(slug: string): Page | undefined {
  const d = decisions().find((x) => x.slug === slug);
  if (!d) return undefined;
  return { route: `/decisions/${d.slug}`, title: `${d.id}: ${d.title}`, description: `Decided ${d.date}. Area: ${d.area}.`, back: { text: "Decisions", href: "/decisions" }, blocks: [{ kind: "md", markdown: d.body }] };
}

export const changelogPage = (): Page => ({
  route: "/changelog",
  back: { text: "Home", href: "/" },
  title: "Changelog",
  description: `Every released version. The current version is ${version()}.`,
  blocks: [{ kind: "md", markdown: changelog().replace(/^# .*\n/, "").trim() }],
});

export const consumerRulesPage = (): Page => ({
  route: "/consumer-rules",
  back: { text: "Home", href: "/" },
  title: "Rules for consuming sites",
  description: "The block a site that uses this system pastes into its own AGENTS.md.",
  blocks: [{ kind: "md", markdown: consumerRules().replace(/^# .*\n/, "").trim() }],
});

export const accessibilityPage = (): Page => ({
  route: "/accessibility",
  back: { text: "Home", href: "/" },
  title: "Accessibility",
  description: "Accessibility statement for the holotekt design system and this site.",
  blocks: [
    { kind: "p", text: "Draft. This statement is placeholder text until the system's accessibility commitments are written down properly." },
    { kind: "p", text: "The intent: the system meets WCAG 2.2 AA. Every allowed text-on-background pair is checked for a 4.5:1 contrast ratio at build time, and a pair below that fails the build. This site uses semantic HTML, keeps the browser's visible focus styles and has no motion." },
    { kind: "p", text: `If something here is hard to use, open an issue at ${REPO_URL}/issues.` },
  ],
});

export function allPages(): Page[] {
  return [homePage(), gettingStartedPage(), foundationsIndexPage(), ...FOUNDATIONS.map(foundationPage), componentsIndexPage(), ...COMPONENT_PAGES.map(componentPage), layoutPage(), patternsIndexPage(), ...PATTERNS.map(patternPage), decisionsPage(), ...decisions().map((d) => decisionPage(d.slug)!), changelogPage(), consumerRulesPage(), accessibilityPage()];
}

export function markdownSegments(route: string): string[] {
  if (route === "/") return ["index.md"];
  const segs = route.slice(1).split("/");
  segs[segs.length - 1] += ".md";
  return segs;
}
export const markdownPath = (route: string) => "/" + markdownSegments(route).join("/");
export function pageForMarkdownSegments(segs: string[]): Page | undefined {
  const joined = "/" + segs.join("/");
  const route = joined === "/index.md" ? "/" : joined.replace(/\.md$/, "");
  return allPages().find((p) => p.route === route);
}

// --- Markdown twin --------------------------------------------------------------------------------

const partsText = (parts: Part[]) => parts.map((p) => ("swatches" in p ? "" : "token" in p ? `\`${p.label ?? p.token}\`` : p.href ? `[${p.text}](${abs(p.href)})` : p.text)).join("");
const cellText = (c: Cell): string => {
  if (typeof c === "string") return c.replace(/\|/g, "\\|");
  if ("parts" in c) return partsText(c.parts).replace(/\|/g, "\\|");
  if ("bar" in c) return c.label ?? "";
  const t = c.code ? `\`${c.text}\`` : c.text;
  return t.replace(/\|/g, "\\|").replace(/\n/g, " ");
};
const abs = (href: string) => (href.startsWith("/") ? SITE_URL + href : href);

function blockMarkdown(b: Block, out: string[]) {
  switch (b.kind) {
    case "p":
    case "eyebrow":
      out.push(b.text, "");
      break;
    case "h2":
      out.push(`## ${b.text}`, "");
      break;
    case "h3":
      out.push(`### ${b.text}`, "");
      break;
    case "list":
      out.push(...b.items.map((i) => `- ${i}`), "");
      break;
    case "links":
      out.push(...b.items.map((l) => `- [${l.text}](${l.href.startsWith("#") ? "" : abs(l.href)}${l.href.startsWith("#") ? l.href : ""})${l.note ? `: ${l.note}` : ""}`), "");
      break;
    case "table":
    case "rows":
      out.push(`| ${b.columns.join(" | ")} |`, `| ${b.columns.map(() => "---").join(" | ")} |`);
      for (const r of b.rows) out.push(`| ${r.map(cellText).join(" | ")} |`);
      out.push("");
      break;
    case "ramp":
      out.push(`*${b.name}:* ${b.steps.map((s) => `${s.step} ${s.value}`).join(" · ")}`, "");
      break;
    case "specimen":
      if (b.label) out.push(`*Specimen (${b.label}):* ${b.text}`, "");
      break;
    case "sample":
      if (b.label || b.text) out.push(`*Sample:* ${(b.label ?? b.text ?? "").replace(/\|/g, " · ")}`, "");
      for (const i of b.inner ?? []) if (i.text) out.push(`- ${i.text.replace(/\|/g, " · ")}`);
      if (b.inner?.some((i) => i.text)) out.push("");
      break;
    case "row":
      for (const item of b.items) blockMarkdown(item, out);
      break;
    case "tiles":
      out.push(...b.items.map((i) => `- ${i}`), "");
      break;
    case "index":
      out.push(...b.rows.map((r) => `- [${r.title}](${abs(r.href)}): ${r.line}`), "");
      break;
    case "details":
      out.push(`## ${b.summary}`, "");
      for (const item of b.blocks) blockMarkdown(item, out);
      break;
    case "pager":
      out.push([b.prev && `Previous: [${b.prev.text}](${abs(b.prev.href)})`, b.next && `Next: [${b.next.text}](${abs(b.next.href)})`].filter(Boolean).join(" · "), "");
      break;
    case "live":
      out.push(`*Example: ${b.label}.*`, "", "```tsx", b.code, "```", "");
      break;
    case "strip":
      out.push(`*Live example on the site: ${b.label}.*`, "");
      break;
    case "facts":
      out.push(...b.items.map((f) => `- **${f.label}:** ${f.parts ? partsText(f.parts) : (f.text ?? "")}`), "");
      break;
    case "note":
      out.push(`> **${b.label}** ${b.text}`, "");
      break;
    case "columns":
      out.push(...b.items.map((c) => `- **${c.title}:** ${c.text}${c.link ? ` [${c.link.text}](${abs(c.link.href)})` : ""}`), "");
      break;
    case "showcase":
      out.push(`- **${b.title}:** ${b.text} [${b.link.text}](${abs(b.link.href)})`, "");
      break;
    case "opener":
      out.push(b.label, "", ...b.links.map((l) => `- [${l.text}](${abs(l.href)})`), "");
      break;
    case "md":
      // Site links in Markdown blocks become absolute, like every other link in a twin.
      out.push(b.markdown.replace(/\]\((\/[^)\s]*)\)/g, (_, href) => `](${abs(href)})`), "");
      break;
  }
}

export function toMarkdown(page: Page): string {
  const out: string[] = [`# ${page.title}`, "", page.description, ""];
  for (const b of page.blocks) blockMarkdown(b, out);
  out.push(`HTML version: ${SITE_URL}${page.route}`, "");
  return out.join("\n");
}

export function llmsTxt(): string {
  const pages = allPages();
  const v = version();
  const line = (p: Page) => `- [${p.title}](${SITE_URL}${markdownPath(p.route)}): ${p.description}`;
  return [
    "# holotekt design system",
    "",
    `> Design tokens and documentation for holotekt's sites, version ${v}. Tokens are CSS custom properties prefixed \`--ht-\`. Consuming sites use semantic tokens only, chosen by their description; never primitives, never raw values.`,
    "",
    "Every page below has a Markdown version at the linked address (the HTML page is the same address without `.md`).",
    "",
    "## Foundations",
    ...pages.filter((p) => p.route.startsWith("/foundations")).map(line),
    "",
    "## Components",
    ...pages.filter((p) => p.route.startsWith("/components")).map((p) => (p.level ? `- [${p.title}](${SITE_URL}${markdownPath(p.route)}): ${p.level.name}. ${p.description}` : line(p))),
    "",
    "## Patterns",
    "Guidance, not package code: documented ways of combining components for one job on a page, each with a snippet to copy. Check here before composing a recurring part of a page.",
    ...pages.filter((p) => p.route.startsWith("/patterns")).map(line),
    `- [Storybook](${SITE_URL}/storybook/): every component state in both themes, with accessibility checks. Its component manifest is at ${SITE_URL}/storybook/manifests/components.json.`,
    "",
    "## Docs",
    ...pages.filter((p) => !p.route.startsWith("/foundations") && !p.route.startsWith("/components") && !p.route.startsWith("/patterns") && !p.route.startsWith("/decisions/")).map(line),
    "",
    "## Decisions",
    ...pages.filter((p) => p.route.startsWith("/decisions/")).map(line),
    "",
    "## Data",
    `- [tokens.json](${SITE_URL}/tokens.json): every token resolved, with CSS variable name, alias target, description, and the contrast ratio of each allowed pair.`,
    `- [components.json](${SITE_URL}/components.json): every component with its description, props (type, default, doc comment) and the tokens its CSS uses.`,
    `- [Repository](${REPO_URL}): source, changelog and the token JSON files.`,
    "",
  ].join("\n");
}
