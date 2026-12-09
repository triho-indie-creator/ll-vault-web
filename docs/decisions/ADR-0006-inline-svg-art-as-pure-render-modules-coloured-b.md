# ADR-0006: Inline SVG art as pure render modules coloured by CSS classes

**Status:** Accepted (2026-12-08, approved with the plan of workflow wf_01m9b21xha1mx4ghb8t0eytqec)
**Date:** 2026-12-08
**Deciders:** planner (LL Studio workflow wf_01m9b21xha1mx4ghb8t0eytqec), Product Owner via plan approval

## Context
R3 requires original illustration with no image or font files, colours only in src/render/styles.mjs, and the CSP img-src 'self' data: unchanged. SVG presentation attributes cannot hold colour literals without breaking the colour-tokens rule.

## Options considered
- SVG files in site/ copied to dist/ and loaded with <img> (banned by AC10, extra requests)
- CSS-only drawings with divs and pseudo-elements (hard to read, poor scaling for scenes)
- fill attributes with hex colours inside the art modules (breaks rule colour-tokens)

## Decision
Add src/render/art/mascot.mjs (export mascot({ size, decorative })) and src/render/art/scenes.mjs (export SCENES: [{ id, heading, line, svg() }], 3–5 industrial-park scenes). They emit <svg viewBox> with shapes carrying class names (e.g. .ink, .acc-1, .belt, .crane-arm, .drone); styles.mjs maps classes to token colours and keyframes. Meaningful SVGs get role="img" + <title>; decorative ones aria-hidden="true". The header brand mark becomes a small decorative mascot head.

## Consequences
No assets to ship or cache; the art is testable as strings; scenes inflate index.html, capped at 120 KB by AC12. Changing the palette changes the art automatically.

<!-- LL Studio ADR draft art_01m9cb7rm39we8r5kersr94xy0 -->
