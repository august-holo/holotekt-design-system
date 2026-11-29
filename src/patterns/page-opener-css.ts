// The Page opener's layout CSS: ordinary CSS a product copies with the snippet. The Back panel runs off the
// page's start edge and stops 26 cells short of the container's end; the two bands sit at the container
// width, so they cross the panel's end edge onto the page. Text is aligned space/700 inside the container,
// and the intro ends space/700 before the panel's edge. On phones (640 is layout/breakpoint/md) the shape is
// kept, smaller: 3 cells short, 8-cell bands, space/400 insets. The --phone modifier applies the phone values
// at any width, for the docs page's phone example; a product uses the media query alone.
const phone = `
  margin-inline-start: calc(-1 * var(--ht-layout-page-margin));
  margin-inline-end: calc(var(--ht-space-200) * 3);`;
const phoneFlow = `
  gap: var(--ht-space-600);
  padding-block: var(--ht-space-400);`;
const phoneBand = `
  block-size: calc(var(--ht-space-200) * 8);`;
const phoneText = `
  padding-inline: var(--ht-space-400) calc(var(--ht-space-200) * 3 + var(--ht-space-400));`;

export const PAGE_OPENER_CSS = `.page-opener {
  display: grid;
}
.page-opener > * {
  grid-area: 1 / 1;
}
.page-opener__panel {
  margin-inline-start: calc(50% - 50vw); /* to the page's start edge */
  margin-inline-end: calc(var(--ht-space-200) * 26); /* 26 cells short of the container's end */
}
.page-opener__flow {
  /* The panel is a positioned element in the same grid cell, so without this it would paint over the
     text and swallow clicks on the links. Positioned, no z-index: no stacking context, so a Back panel
     inside still paints beneath the page's dots. */
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--ht-space-700); /* band to text */
  padding-block: var(--ht-space-500); /* panel edge to band */
}
.page-opener__band {
  block-size: calc(var(--ht-space-200) * 16);
}
.page-opener__text {
  padding-inline: var(--ht-space-700) calc(var(--ht-space-200) * 26 + var(--ht-space-700));
}
@media (max-width: 640px) {
  .page-opener__panel {${phone}
  }
  .page-opener__flow {${phoneFlow}
  }
  .page-opener__band {${phoneBand}
  }
  .page-opener__text {${phoneText}
  }
}
.page-opener--phone .page-opener__panel {${phone}
}
.page-opener--phone .page-opener__flow {${phoneFlow}
}
.page-opener--phone .page-opener__band {${phoneBand}
}
.page-opener--phone .page-opener__text {${phoneText}
}
`;
