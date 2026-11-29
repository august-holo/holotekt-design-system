#!/bin/bash
# Proves the package works for a consumer: a plain Next.js 16 app (fixtures/consumer) installs this
# repo from git by ref, which runs `prepare` (tokens and components build), imports the components
# and their CSS, and builds a static export. No consumer build configuration is involved.
# Usage: scripts/check-consumer.sh [ref]   (default: HEAD of this clone; a tag such as v0.6.0 after a release)
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
REF=${1:-$(git -C "$ROOT" rev-parse HEAD)}
FIX="$ROOT/fixtures/consumer"
cd "$FIX"
rm -rf node_modules .next out package-lock.json
npm install --no-audit --no-fund --loglevel=error
npm install --no-audit --no-fund --loglevel=error --no-save "git+file://$ROOT#$REF"
test -f node_modules/holotekt-design-system/dist/components/index.js
test -f node_modules/holotekt-design-system/dist/components.css
test -f node_modules/holotekt-design-system/dist/all.css
test -f node_modules/holotekt-design-system/dist/base.css
test -f node_modules/holotekt-design-system/dist/fonts.css
test -f node_modules/holotekt-design-system/dist/fonts/arvo/arvo-latin-400-normal.woff2
npm run -s build
grep -q "ht-card ht-card--offset" out/index.html
grep -q '<span class="ht-accent-bar" aria-hidden="true">' out/index.html
grep -Eq '<main class="ht-container fixture-main" data-width="page">' out/index.html
grep -Eq 'class="ht-grid__item" data-span="8"' out/index.html
grep -Eq '<h3 class="ht-section__heading">A section</h3>' out/index.html
grep -Eq '<a class="ht-nav-link" href="/work"' out/index.html
grep -Eq 'aria-current="page"' out/index.html
grep -Eq '<nav class="ht-pager fixture-pager" aria-label="Previous and next">' out/index.html
grep -Eq '<svg class="ht-icon" viewBox="0 0 16 16" aria-hidden="true"' out/index.html
grep -Eq '<span class="ht-cell-field__layer" data-pattern="field" aria-hidden="true">' out/index.html
grep -Eq '<div class="ht-loader fixture-loader" role="status">' out/index.html
test -n "$(find out/_next/static -name '*.png' | head -1)"
grep -q "ht-thumbnail-row__title" out/index.html
grep -Eq '<a[^>]*class="ht-thumbnail-row"[^>]*href="/one"' out/index.html
grep -Eq '<header class="ht-top-bar fixture-top-bar">' out/index.html
grep -Eq '<nav aria-label="Site">' out/index.html
grep -Eq '<footer class="ht-footer-bar fixture-footer-bar">' out/index.html
grep -Eq '<a[^>]*href="/writing"' out/index.html
grep -Eq '<a[^>]*class="ht-thumbnail"[^>]*href="/three"' out/index.html
grep -q '<button class="ht-button ht-button--primary" type="button"' out/index.html
grep -Eq '<a[^>]*class="ht-button ht-button--secondary"[^>]*href="/two"' out/index.html
grep -rq --include="*.css" -- "--ht-decoration-card-offset" out/_next
grep -rq --include="*.css" -- "ht-page-grid" out/_next
! grep -rq --include="*.css" -- "ht-prose" out/_next
node "$ROOT/scripts/check-consumer-browser.mjs"
echo "✓ consumer fixture: installed holotekt-design-system@$REF by git, built a Next.js 16 static export with Button (as a button and as a Next Link), Card, Divider, ThumbnailList and ThumbnailRow and Thumbnail through Next Link with onClick, the layout helpers, NavLink and Pager through Next Link, CellField, Loader and BackPanel rendered, TopBar (header and navigation landmarks, brand and links through Next Link) and FooterBar (footer landmark, its link through Next Link) rendered, all.css bundled and base.css absent"
