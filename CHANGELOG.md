# Changelog

All notable changes to the holotekt design system are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow
[Semantic Versioning](https://semver.org/). Token changes are written by `npm run tokens:diff --changelog`
and edited by hand; everything else is written by hand.

## [Unreleased]

## [0.23.0] - 2026-11-28

### Added
- Colour role `surface/cell-moss`, light `green/500` and dark `green/600`: a decorative green for cells, so
  a product whose fields should be green does not borrow `status/done/fill`. Exempt from the contrast
  pairs (decorative cells; nothing sits on them).

### Changed
- **The Page header pattern changed shape.** The order is now a back link, the cell rule, then the title,
  and the hairline is gone: the cells lead into the page instead of underlining it. The rule sits gap/md
  below the back link, the title space/600 below the rule, and the page's own content space/600 below the
  title. Titles wrap where they wrap, so the baseline step from the old order is gone with it.
- Both pattern pages say what a product may tune and what it may not, and the Patterns index says that a
  component is exact everywhere while a pattern fixes its parts and their order.
- Status roles are not for cells: the Cell field page, its colour examples and its stories use
  `surface/cell-moss` where they used to borrow a status colour.

## [0.22.0] - 2026-11-28

### Added
- `TopBar` takes `end`: one control after the links, gap/lg from the last. One only, and nothing that
  belongs in the links. With no links at all the bar is the brand and the control, and no navigation
  landmark is rendered.
- `PageOpener` (the pattern's own code, not a package export) takes `intro={null}` and children, so a
  landing page can leave the intro out and put a few links under its heading.

### Changed
- `TopBar` is back to one line, beneath: the strong divider above the bar is gone, and the one below stays
  gap/md from it with the brand and the links indented space/400 from its ends.
- An anchored Cell field keeps its box's full width, where it used to round down to whole cells and centre
  itself. A band now lines up exactly with whatever sits above it (the Top bar's lines, a hairline); the
  cells keep their grid from the start edge, and the part-cell at the end falls under the end block.
- The Page opener's bands are anchored, so they reach the container's edges and line up with the Top bar's
  line above, and its text column is positioned over the panel: the empty panel used to paint on top and
  swallow clicks on the links under it.
- The facts band is gone from the inner pages: they run header, lede, then straight into the first section.
  Pattern pages keep "Parts it uses" as a section, where the band had taken it.
- **The cell fields in both page patterns now keep running.** The Page opener's two bands no longer settle
  after a second, so the pattern needs no state, no timing and no client component: its snippet is the
  components and the CSS. The Page header's rule moves too, where it used to be still. With reduced motion
  both are still and show one frame, as before.
- `FooterBar`: the line at the end may hold up to two links, where the rule said one.
- **The design system's own site now runs on its own parts.** The local header and footer are gone: the
  Top bar carries the brand, the four section links and the theme toggle in its `end` slot, and the Footer
  bar carries the name with the version and the source link. The version chip has left the bar. The home
  page opens with the Page opener (label, heading, three links, no intro yet) and adds "What's inside";
  every other page opens with the Page header pattern and its intro sentence as a lede, then runs straight
  into its first section. A note-toned Back panel is wired in for the decision notes and renders nothing
  until there are notes to put in it. The colour page shows each role's colour before the role names and
  gains the row for setting a region into the page.
- The brand mark in the site's Top bar is the site's own 16px accent square. The system ships no mark.
- The site shows the links that fit at each width: all four above lg, the two main sections down to md,
  and none below it, where the brand and one link do not fit. The brand and all four need 711px of bar,
  which the page container gives only above about 807px wide, and a system component is never restyled
  from outside. Below lg, navigation is the home page and each page's back link.

## [0.21.1] - 2026-11-28

### Added
- `BackPanel` `tone="note"`: surface/panel-note, a soft yellow for a note in a person's own words. New role
  `surface/panel-note` (new primitives `straw/100` #FBF2C6 and `straw/900` #443800, paler than the caution
  yellow on purpose; the dark one separates from the dark panel by hue, 1.17:1 in lightness), with
  text/primary, secondary, muted and link paired on it in both themes (link text 4.62:1 in dark). Three
  tones, three jobs, and the set stops at three. A Back panel may nest inside another; the fixture proves
  the dots run over both.

## [0.21.0] - 2026-11-28

### Added
- `CellField` takes `anchored`: a fixed 2 by 2 block of cells, the simplest still life, flush with each end
  of a fill field and centred on its height, so a band visibly spans its full width. The blocks never move
  and take the field's colour; the field is sized to whole cells. Frame and edge ignore it. The Page
  header's rule uses it.

### Changed
- A Cell field under 8 cells tall now shows a slice of the tile that reads as a band, about 17% filled,
  instead of the tile's sparse top rows: the build picks the frame and rows, and the field's layer, now a
  size container, offsets the mask and parks the paused loop on that frame through a container query.
  Taller fields are unchanged. No new assets.

## [0.20.1] - 2026-11-28

### Changed
- **The Page opener pattern changed shape.** Band, frame and edge are gone. One layout: a Back panel that
  runs off the page's start edge and stops 26 cells short of the container's end, two bands of cells at the
  container width (16 cells tall, 8 on phones) crossing its end edge, and between them the label, the
  page's h1 in heading/display and the intro in reading/body, aligned space/700 inside the container. Both
  bands move for about a second, then stop. The snippet is the component plus ordinary CSS; nothing was
  added to the package.
- Patterns are shown on whole pages: every pattern page has an "In a page" example at the real page
  container with the Top bar, the pattern, what follows and the Footer bar; the Page opener also has a
  phone-width example. The Patterns index says to judge a pattern on the page, not alone. Docs only.

## [0.20.0] - 2026-11-28

### Added
- `TopBar`, a molecule made of Nav link and Divider: the bar at the top of every page. Brand (ui/label,
  optional mark slot, links home) at the start, Nav links at the end, between two strong dividers gap/md
  from the bar, indented space/400 from the ends of the lines. No surface, not sticky, one row on phones;
  the page's header landmark with a labelled navigation. `linkComponent` covers the brand and the links.
- `FooterBar`, a molecule made of Divider: a strong divider, the site's name at the start, one line at the
  end (one link allowed), ui/meta in text/muted; the texts stack on phones; the page's footer landmark.
- The design system's own site keeps its local header and footer: they carry a version chip, a theme
  toggle and three footer links, which the bars do not take.

## [0.19.0] - 2026-11-28

### Added
- `BackPanel`, an atom: a region of the page's own plane in a different colour. The page's dots run over
  it, so it reads as part of the sheet, not an object placed on it: no offset, no border, no shadow, and it
  may run off the page's edge. `tone` is `default` (surface/panel) or `tint` (surface/panel-tint);
  `padding` is `none` or `card`; `as` and the attributes pass through. It paints only its fill, one step
  below the page's background layer, so it needs base.css or `.ht-page-grid`; inside any ancestor that
  forms a stacking context it is plain, which the page lists. A Back panel cannot sit inside a Cell field.
- Colour roles `surface/panel` (neutral/0, dark neutral/875: the same value as surface/raised today, its own
  role because a Back panel is set back, not raised) and `surface/panel-tint` (new primitives `mist/100`
  #D9E8EC and `mist/900` #1C333B), with text/primary, secondary, muted and link paired on both.

### Changed
- **The base draws the dots on a layer.** `base.css` now keeps the page colour on `html` and draws the dots
  on `html::before` at z-index -1, with `position: relative` and `isolation: isolate` on `html`; the
  `.ht-page-grid` utility does the same on the element it is given (html or a page root). This is what lets
  a Back panel paint beneath the dots. A site that read or overrode the dots as html's `background-image`
  should now target `html::before`.

## [0.18.2] - 2026-11-28

### Changed
- **The Page header pattern changed shape.** It is now three things: a back link (Nav link, arrow before),
  the title in heading/1, and the rule: a still Cell field 4 cells tall across the full width of the page
  container with a hairline Divider beneath, three equal steps of space/600 apart (the first measured from
  the title's baseline). It ends at the rule. The summary card, the facts, the Cluster and the "only offset
  card" rule are gone from the page, the examples and the snippet: what follows the rule is the page's own
  content. Two live examples, the pattern and title only. Docs only; the package is unchanged.

## [0.18.1] - 2026-11-28

### Added
- The Page header pattern, at `/patterns/page-header`: the quieter introduction at the top of an inner page,
  the partner to the Page opener. The `h1` in heading/1, a still Cell field band 16 cells tall at the reading
  width, and an optional summary Card with the offset on (a label, a note in voice/human, up to four facts),
  gap/lg apart and straight on the page. Three live examples, a snippet, and "When to use it" rows on every
  pattern page; the two openings point to each other and the Patterns index says which goes where. Docs only;
  the package is unchanged.

## [0.18.0] - 2026-11-28

### Changed
- **Breaking: the cell colour roles.** `surface/cell` changes meaning and value: it is now the default cell
  colour, `orange/300` in light and `orange/700` in dark, decoration that no text sits on, and it is exempt
  from the contrast pairs (`text/muted` on it is 3.96:1 in light, `text/link` 2.99:1 in dark). The old still
  colour becomes `surface/cell-quiet` (`orange/100`, dark `orange/900`), the only cell colour text may sit on,
  and the four contrast pairs move to it. `surface/cell-active` is removed from the tokens and the CSS. The
  default cells now sit a step darker than the grid dots in light and a step lighter in dark, which closes
  the open question about the two sharing a colour.
- `CellField` takes `tone`: `default` or `quiet`, picking the role above; changing it eases the colour.
  `active` now only means moving or still; the colour no longer changes with it unless `activeColor` is set,
  and `color` overrides the tone. The rule on the page: text may sit only on a quiet field that is still;
  nothing sits on a default field, use the frame, the edge or a band. Content arriving now runs in the default
  tone while loading and switches to quiet as it stops. The Loader is unchanged.

## [0.17.0] - 2026-11-28

### Added
- A Patterns section on the site: `/patterns`, in the navigation after Components, says what a pattern is
  (a documented way of combining components for one job on a page, named for its role, not imported, made
  only of released components, a component once two products use it the same way, and one part of a page
  where a template is a whole page owned by a product). Each pattern page has the same parts: role, layouts
  and when to pick each, behaviour, rules, parts it uses, snippet, with each layout as a live example on a
  full-width strip of the page background.
- The first pattern, Page opener: a Card with the offset off holding a label, the page's `h1` in
  heading/display, an intro at the reading width and a Cell field, in three layouts (band, frame, edge),
  active for about a second after load, then still. Two compositions the site already showed move in as
  short pattern pages: Content arriving and A card holding a layout, with pointers left where they came
  from. Markdown twins and `llms.txt` entries; the consumer rules say to check Patterns before composing a
  recurring part of a page. The package exports are unchanged.

## [0.16.0] - 2026-11-28

### Added
- `CellField variant="edge"`, alive at one edge (`edge`: `end` by default, `start`, `top` or `bottom`, in
  logical directions): cells are full at that edge and thin out in three bands sharing the reach (all cells,
  cells at most three steps old, cells one step old), then stop. Along the inline axis the reach is a third of
  the box in whole cells; along the block axis twelve cells (`space/900`). It pads its content on the live
  side by the reach plus one cell. Below `layout/breakpoint/md`, start and end behave as top. Whole cells,
  flush with the live edge. No new assets: the bands come from the same strip.

### Changed
- `CellField` renders its children inside a `.ht-cell-field__content` wrapper and its layer holds an inner
  span, in every variant, so the structure never depends on an option; the frame's padding stays on the root.

## [0.15.0] - 2026-11-28

### Added
- `CellField` and `Loader` take `color` (still) and `CellField` `activeColor` (moving): one of the system's
  colour variables, or a list of two to four as a range spread from the top left to the bottom right. They set
  the public custom properties `--ht-cell-field-color` and `--ht-cell-field-color-active`, which a site may
  also set in CSS. Defaults unchanged. The four contrast pairs cover the default still colour only; the page
  says so.

### Changed
- `CellField variant="frame"` holds its content: it pads its children by the band plus one empty cell
  (`space/700`), and below `layout/breakpoint/md` the band is 1 cell then 2 with `space/600` padding. In
  the frame the field is a whole number of cells in each direction and centred, so every side shows whole
  cells whatever the box size (with CSS `round()`; elsewhere it fills the box as before). Fill is unchanged.

## [0.14.0] - 2026-11-28

### Added
- Two colour roles from Figma: `surface/cell` (`orange/100`, dark `orange/900`), cells of a still Cell
  field, with four contrast pairs (`text/primary`, `secondary`, `muted`, `link` on it; the tightest is
  `text/link` in dark at 5.98:1); and `surface/cell-active` (`orange/200`, dark `orange/800`), cells of a
  moving field, exempt from contrast pairs because no text sits on it.
- `CellField`, an atom: a surface of square cells run by Conway's Game of Life. The frames are computed by
  the rule by `scripts/build-cells.mjs` when the system is built and played forward, then back, by CSS
  (a 1-bit strip as a luminance mask over the token colour, stepped at seven steps a second); nothing is
  simulated in the page. `active` moves it in `surface/cell-active`; off, it pauses on its frame and eases
  to `surface/cell`. `variant="frame"` keeps the centre clear. Reduced motion shows one frame. It holds
  children above the field and is hidden from assistive technology. Assets: 2,639 bytes.
- `Loader`, a molecule made of Cell field: one glider on a five by five field in `accent/default`, the
  label beneath, a `role="status"`.

## [0.13.0] - 2026-11-28

### Added
- `Icon`, an atom: the system's first icons, arrow right and arrow left, inline SVG on a 16 by 16 grid at
  `border/width/thick` with square ends, in `currentColor`, one size (`space/400`). Beside a label it is
  `decorative` and hidden; on its own it needs a `label`, and the type requires one or the other. No icon
  library; that is a later design session. Icon is the one component another atom may carry, as part of
  its label.
- `NavLink`, an atom made of Icon: a link that goes somewhere, `ui/body` in `text/link` with no underline
  at rest, hover in `text/link-hover` underlined, `current` underlined with `aria-current`, the focus ring
  outside; an optional arrow before (back) or after (forward), never both; `href`, `linkComponent`,
  `onClick` and the other anchor attributes as on `Button`.
- `Pager`, a molecule made of Nav link: previous at the start and next at the end, each a `ui/label` in
  `text/muted` over a Nav link with the title of where it goes; either side may be absent; on phones they
  stack, next first. No card, no button, no offset.
- The Card page says a Card is a container that may hold the layout helpers, with a Grid of three Stacks
  inside a Card as the example, and that prose inside a card is capped at the reading width.

### Changed
- The Typography page points navigation links at Nav link. The docs site's own previous and next links are
  the Pager.

## [0.12.0] - 2026-11-28

### Changed
- **`Section` no longer carries the section gap above it.** It keeps only its internal spacing (bar,
  heading, content at `gap/md`); a page places its sections with `Stack gap="section"`, as the helpers'
  first rule says. A page that relied on the built-in gap now wraps its sections in that Stack. The docs
  site's own pages do.
- `Container width="reading"` carries no page margin: it is the measure, centred, so one nested inside a
  page Container has a single margin, from the page Container. Only the `page` width pads.
- `components.json` and `levels.json` mark the layout helpers with `group: "layout"` instead of a level,
  and list `groups` beside `levels`.

### Added
- `Grid` takes `collapse`: `md` (640, the default) or `lg` (1024), the two breakpoint tokens, saying where
  every item goes full width. The page says what the tablet range does with each, and that reordering
  items when collapsed is a product decision made through `className` on `Grid.Item`, with the caution
  about reading order.
- The layout page says a Stack has no zero step on purpose, and the nesting rule for Containers. Import
  blocks name the text-style classes an example actually uses.

## [0.11.0] - 2026-11-28

### Added
- Five layout helpers, a group called Layout beside the atomic levels: `Container` (page or reading width,
  the page margin at the sides), `Stack` (a column with one gap: sm, md, lg or section), `Cluster` (a row
  that wraps, with start, centre, end or between), `Grid` with `Grid.Item` (the system's columns, span per
  item, full width on phones) and `Section` (the accent bar, a heading always in heading/2, then content,
  with the section gap above). No look of their own, space from the parent's gap, only the named steps,
  `as` for the element, logical properties. Any level may use them; they use only atoms and other helpers,
  which the build checks, as it checks the grid's phone breakpoint against `layout.breakpoint.md`. One page
  for the group at `/components/layout`, stories under `Layout/…`, and in the consumer fixture, measured
  at phone width.

### Changed
- The docs site's shell and article template are built from the helpers; the margins it hand-wrote for
  sections, the title block, the header and the footer are gone.

## [0.10.1] - 2026-11-28

### Fixed
- `Card` reserves room for its own offset on the right and bottom, by `decoration/card-offset`, so its
  layout box and its visual box are the same: a gap under a card measures the same with the offset on
  and off, and on a phone the offset no longer pokes into the page margin. With the offset off nothing is
  reserved. **Markup change:** the content now lives in an inner `.ht-card__surface`, present with the
  offset on or off; `className`, `as` and the attributes apply to the outer `.ht-card`. A site that styled
  `.ht-card` children directly should look at `.ht-card__surface` instead.
- `ThumbnailList` extends into the side margin by the rows' side padding (`space/400`), so row content
  lines up with a heading above the list and the hover tone spreads outward.
- A story and a live example show a card and a list under a heading with a guide line; the consumer
  fixture measures both in Chromium at phone width.

## [0.10.0] - 2026-11-28

### Added
- `AccentBar`, an atom: the short orange bar that opens a major section, `accent/default`, `space/700` by
  `space/100`, square corners, hidden from assistive technology. It sits above the section heading,
  `gap/md` away, left-aligned with it. Decoration, not a divider and not elevation; a few per page at
  most. `/components/accent-bar`, stories under `Atoms/Accent bar`, and in the consumer fixture.

## [0.9.1] - 2026-11-28

### Fixed
- Getting started now says where a consumer's reset goes: in the consumer's own layer, declared ahead of
  the system's (a stylesheet holding only `@layer reset, tokens, base, components;`, imported in the root layout before
  any system stylesheet), so the system's spacing survives it. Overrides stay unlayered. The consumer
  fixture proves the pattern through Next.js: the built CSS keeps `reset` first and a Card, a Button and
  a row keep their padding. A statement above `@import` lines in a single file does not survive Next's
  bundler, which inlines the imports ahead of it; the page says so. The page no longer says
  to declare your layers after `components`.
- The entry-point table says what `base.css` leaves out (`box-sizing`, element margins outside
  `.ht-prose`), which files carry the layer statement (`tokens.css` and `fonts.css` do not and need
  not), and that a bundler emits the font files itself.
- The Button's description says `onClick`, the other handlers and the rest of a button's attributes pass
  through when `href` is set.

## [0.9.0] - 2026-11-28

### Added
- Three optional stylesheets, so a site does not rebuild the page defaults. `all.css` imports tokens, text
  styles, utilities and components in one line (a shortcut; it includes neither of the next two). `base.css`
  is the page defaults in the `base` layer, every value a token: the dotted grid on `html`; `text/primary`
  and `ui/body` on `body`; underlined links in `text/link`; the focus ring; selection in `accent/subtle`; the
  hairline `hr`; and one class, `.ht-prose`, inside which ordinary `h1` to `h4`, `p`, lists, `blockquote`
  and links take the heading and reading styles with sensible spacing, capped at the reading width.
  `fonts.css` loads the five families at the weights the text styles use, with the woff2 files and licences
  shipped beside it; the @fontsource packages are now dependencies. Nothing in the package depends on the
  base: Storybook renders every component with the tokens and the component stylesheet only, the consumer
  fixture stops at `all.css`, and the docs site runs on all three.
- Every package stylesheet opens with `@layer tokens, base, components;`, so the layer order holds
  whichever file is imported first and a consumer's own unlayered CSS always wins. Getting started documents
  the layers and the adoption steps; the Typography page shows `.ht-prose`.

### Changed
- The docs site dropped its hand-written element defaults and font faces in favour of `base.css` and
  `fonts.css`, keeping only its own heading scale and table text.

## [0.8.0] - 2026-11-27

### Added
- `ThumbnailRow` and `Thumbnail` (when it is a link) take `linkComponent` and `onClick`, with the same
  names and behaviour as on `Button`: pass your router's link for client-side navigation and a handler to
  track the click. Proved in the consumer fixture with Next's `Link`. No meta or tag slot: the system
  avoids pills on rows.

### Changed
- `Card` without the offset has no border: a plain raised surface, depth by tone alone, as the Shape
  page says. The border box is kept transparent so both variants are the same size.

## [0.7.1] - 2026-11-27

### Added
- A [Getting started](https://designsystem.holotekt.com/getting-started) page: install by tag, every entry point
  in one table (`tokens.css` is variables only; the text-style classes are in `text-styles.css`), importing a
  component, how `data-theme` on `html` chooses the theme (absent, `dark`, `light`; light overrides the OS),
  which file ships `.ht-page-grid`, the @fontsource import lines and what to preload, and how to write
  breakpoints when custom properties cannot be used in `@media`. Linked from the home page and `llms.txt`.
- On the Typography page: navigation links use `ui/small`; a link inside text keeps its style, takes
  `text/link` and is underlined.

### Fixed
- Component import blocks include `text-styles.css` when the example uses a text-style class, and link to
  the entry-point table.
- The Storybook manifest's import path is `holotekt-design-system/components`, as the docs say.
- `components.json` no longer lists `ht-thumbnail-row` under `Thumbnail`.
- The mobile mode is described as applying at 640 and below, matching its query `(max-width: 640px)`;
  `tokens.json` now also describes the values `data-theme` takes.
- Dates: the release script and `generatedAt` use the maintainer's local date and time with its UTC offset.
  The 0.5.0, 0.6.0, 0.6.1 and 0.7.0 entries were cut on 27 November local time and are dated so.

## [0.7.0] - 2026-11-27

### Added
- `Button`, an atom: primary (`accent/default` fill, `text/on-accent` label) and secondary (`border/strong`
  outline, `text/primary` label), in default, hover, pressed, focus and disabled states. States change tone
  only: no offset, no shadow. Renders a `button`, or a link that looks like a button when given `href`;
  pass your router's link as `linkComponent` for client-side navigation. A disabled link keeps its role
  but loses its href and tab stop. `/components/button`, stories under `Atoms/Button`, and the consumer
  fixture renders it as a button and as a Next.js Link. Every label-on-fill pair was already in the
  contrast list; `text/disabled` on `surface/disabled` is exempt by the role's description.

## [0.6.1] - 2026-11-27

### Changed
- Components are organised by atomic level everywhere, matching Figma: atoms (`Card`, `Divider`, `Thumbnail`),
  molecules (`ThumbnailRow`), organisms (`ThumbnailList`). The level and parts of each component live once in
  `src/components/levels.json`; `components.json` carries `level`, `madeOf` and the level definitions; the
  component build fails if a component imports a sibling at its own level or above. Story titles are
  `Atoms/Card`, `Molecules/Thumbnail row`, `Organisms/Thumbnail list`. The site's `/components` index is
  grouped by level with each level's rule, every component now has its own page (`/components/thumbnail` and
  `/components/thumbnail-row` are new; `/components/thumbnail-list` stays), each page opens with its level,
  what it is made of and what is built from it, and `llms.txt` names the level in each entry. No component
  behaviour changed; import paths are unchanged.

## [0.6.0] - 2026-11-27

### Added
- The first components, starting Phase 2: `Card` (offset on or off), `Thumbnail`, `ThumbnailRow`,
  `ThumbnailList` and `Divider` (hairline or strong), exported from `holotekt-design-system/components`
  with their styles in `holotekt-design-system/components.css`. Every value is a token; the build fails
  on a variable that is not. React is an optional peer dependency.
- The orange offset as a decoration, not elevation: on a card a flourish, on a thumbnail a hover
  animation of 150ms (none under reduced motion). A hard `box-shadow` sized by `decoration/card-offset`
  in `accent/default`, the one named exception to "no shadows". Depth is still shown by surface tone.
- `components.json` (also at `/components.json`): each component's description, props from the types
  and doc comments, and the tokens its CSS uses.
- Storybook under `/storybook/`: stories for every state, both themes from the toolbar, accessibility
  checks on every story, the components manifest at `/storybook/manifests/components.json`, and
  `npm run storybook:test`, which runs every story as a browser test in both themes at desktop and phone
  width. `@storybook/addon-mcp` serves an MCP endpoint from the dev server.
- A Components section on the site: `/components` and a page per component with when to use it, live
  examples on the dotted grid, props, the tokens it uses and a link to its stories; Markdown twins and
  `llms.txt` entries included.
- `docs/consumer-rules.md`: check `/components` before writing a new component.
- `fixtures/consumer` and `scripts/check-consumer.sh`: a Next.js 16 app that installs the package by git
  ref and builds with the components, with no consumer build configuration.

## [0.5.0] - 2026-11-27

### Added
- `color/surface/dot`, the dots of the dotted grid (`orange/200` in light, `orange/800` in dark, provisional),
  exempt from contrast pairs because it is never behind text on its own; and `decoration/card-offset` (6px),
  the size of the hard orange offset on cards, which is decoration, not elevation.
- `utilities.css` in the package with `.ht-page-grid`: `surface/page` with dots in `surface/dot` at
  `layout/grid/dot-pitch`, the default page background. No options for dot colour or density.

### Changed
- The docs site sits on the dotted grid in both themes. The Color page has a "Default page background"
  section with a live sample, the three tokens and the rules, and a scenario row for it.

## [0.4.1] - 2026-11-27

### Changed
- The docs site is set entirely in its own tokens and restructured to three page types: a short
  home, a Foundations index with facts counted from the token data, and a foundation page template
  with a "Scenarios and roles" table, the live samples, and the full reference inside a closed
  details section. Both themes, phone width, no shadows. Other pages keep their addresses, Markdown
  twins and `llms.txt` entries.
- The header is Foundations · Changelog · GitHub · Theme. The site version shows as major.minor.

## [0.4.0] - 2026-11-27

### Added
- Shape from the shape and elevation session: four corner radii (`radius/none|sm|md|full`) and two
  border widths (`border/width/thin|thick`), in px. There are no shadow tokens: elevation is tonal,
  with a border on what overlaps.
- Four neutral primitives for the dark surfaces (`neutral/825`, `875`, `925`, `1000`, provisional) and
  two surface roles: `surface/overlay` for menus, popovers and dialogs, and `surface/scrim`, a
  translucent backdrop and the one semantic token that holds a raw value.
- 11 contrast pairs on `surface/overlay`, 54 in all; `tokens/contrast-exempt.json` for colours that are
  never behind or in text, starting with the scrim.
- The shape and elevation page: radii, border widths and the five border recipes on samples, the
  surface ladder in both themes, a menu over a card, a dialog on the scrim, and the elevation rules.

### Changed
- Dark-mode surfaces, so the ladder runs darkest to lightest by depth: `surface/sunken` now aliases
  `neutral/1000` (was `neutral/800`), `surface/page` aliases `neutral/925` (was `neutral/950`), and
  `surface/raised` aliases `neutral/875` (was `neutral/900`). Light mode is unchanged.

## [0.3.0] - 2026-11-27

### Added
- Spacing and layout from the spacing session: an eleven-step space scale on a 4px base
  (`space/0` … `space/900`), the `inset` and `gap` roles that alias it, two content widths, two
  breakpoints, the grid gutter and dot pitch, and three values that change on phones
  (`layout/section/gap`, `layout/page/margin`, `layout/grid/columns`). Spacing and widths are in rem;
  breakpoints and grid columns are unitless.
- The spacing and layout page: the scale as bars, the roles, widths, breakpoints, what changes on
  phones, and the dotted grid at the published pitch.

### Changed
- The mobile media query takes its width from `layout/breakpoint/md` at build time. The value is
  still 640px; it is no longer provisional.

## [0.2.0] - 2026-11-26

### Added
- Typography from the typography session: five font families with one job each, a nine-step size
  scale, four sizes that step down on small screens (a `mobile` mode, provisionally below 640px), and
  fourteen text styles as composite tokens. Each style is six CSS variables (`--ht-heading-1-font-size`
  …) and one class (`.ht-heading-1`) in `text-styles.css`.
- `publish-tokens` reads the `Typography` and `Breakpoint` collections and the Figma text styles.
- `tokens/font-stacks.json`: the fallback stack, package, files and licence for each family. The
  package ships names and stacks; sites load the fonts themselves.
- The docs site set in its own type, with self-hosted fonts and a typography page of live specimens.

### Changed
- Dimensions in px are emitted in rem (px ÷ 16) in the CSS and JS.

## [0.1.0] - 2026-11-25

### Added
- The colour foundations from the color session: six primitive ramps (orange, blue, yellow, green,
  red, neutral) at steps 50–950 plus neutral 0, and 36 semantic roles for text, surfaces, borders,
  accent and the four statuses, each with a description.
- Dark mode. Every semantic role has a light and a dark alias; the CSS applies dark under
  `prefers-color-scheme: dark` and under `data-theme="dark"`.
- 43 contrast pairs, checked in both modes on every build.
- On the docs site: ramps shown as strips, light and dark values side by side, a theme toggle,
  and a link check in the build.

### Changed
- The five seed tokens are replaced: `text/primary` now aliases neutral 950, `accent/default`
  aliases orange 400 and `accent/hover` orange 300; `orange/500`, `orange/600`, `neutral/100`
  and `neutral/900` have new values.

## [0.0.1] - 2026-11-23
### Added
- The release loop: DTCG tokens in `tokens/`, Style Dictionary build to `dist/`, checks for aliases,
  descriptions and contrast, `tokens:diff`, and `release`.
- Placeholder seed tokens: five colour primitives and five semantic roles, to be replaced after the
  color session.
- The docs site at designsystem.holotekt.com, unstyled, generated from the token data, with a Markdown
  twin of every page, `llms.txt` and `tokens.json`.

