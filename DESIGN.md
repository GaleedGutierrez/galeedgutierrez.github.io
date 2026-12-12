---
name: Galeed Gutierrez
description:
  A frontend developer's portfolio set as a monochrome poster wall that the
  scroll reveals.
colors:
  ink: "oklch(15.5% 0.004 286)"
  ink-800: "oklch(27% 0.004 286)"
  ink-600: "oklch(43% 0.006 286)"
  ink-530: "oklch(53% 0.006 286)"
  ink-460: "oklch(60% 0.006 286)"
  ink-400: "oklch(71% 0.006 286)"
  paper: "oklch(96.6% 0.004 106)"
  paper-200: "oklch(88% 0.004 106)"
  paper-300: "oklch(81% 0.004 106)"
typography:
  display-hero:
    fontFamily:
      "Hubot Sans Variable, Arial Narrow, Roboto Condensed, sans-serif"
    fontSize: "calc(0.385 * (100vi - 2 * var(--gutter)))"
    fontWeight: 900
    lineHeight: 0.8
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 75"
  display-xl:
    fontFamily:
      "Hubot Sans Variable, Arial Narrow, Roboto Condensed, sans-serif"
    fontSize: "clamp(4.5rem, 1.4167rem + 13.7037vw, 13.75rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 75"
  display-lg:
    fontFamily:
      "Hubot Sans Variable, Arial Narrow, Roboto Condensed, sans-serif"
    fontSize: "clamp(3.5rem, 1.8333rem + 7.4074vw, 8.5rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 75"
  display-md:
    fontFamily:
      "Hubot Sans Variable, Arial Narrow, Roboto Condensed, sans-serif"
    fontSize: "clamp(2.25rem, 1.5rem + 3.3333vw, 4.5rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 75"
  display-sm:
    fontFamily:
      "Hubot Sans Variable, Arial Narrow, Roboto Condensed, sans-serif"
    fontSize: "clamp(1.75rem, 1.4167rem + 1.4815vw, 2.75rem)"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 75"
  statement:
    fontFamily:
      "Mona Sans Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1.625rem, 1.1667rem + 2.037vw, 3rem)"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  body-lg:
    fontFamily:
      "Mona Sans Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1.125rem, 1rem + 0.5556vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily:
      "Mona Sans Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "clamp(1rem, 0.9583rem + 0.1852vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  none: "0"
  pill: "999px"
  circle: "50%"
spacing:
  2xs: "0.25rem"
  xs: "0.5rem"
  s: "clamp(0.75rem, 0.6667rem + 0.3704vw, 1rem)"
  m: "clamp(1.25rem, 1rem + 1.1111vw, 2rem)"
  l: "clamp(2rem, 1.3333rem + 2.963vw, 4rem)"
  xl: "clamp(4rem, 2.6667rem + 5.9259vw, 8rem)"
  2xl: "clamp(6rem, 3.8333rem + 9.6296vw, 12.5rem)"
  gutter: "clamp(1rem, 0.6667rem + 1.4815vw, 2rem)"
components:
  pill-link:
    textColor: "{colors.ink}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.pill}"
    padding: "0.5rem clamp(1.25rem, 1rem + 1.1111vw, 2rem)"
  pill-link-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  theme-toggle:
    textColor: "{colors.ink}"
    rounded: "{rounded.circle}"
    size: "3rem"
  theme-toggle-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  nav-link:
    textColor: "{colors.ink}"
    typography: "{typography.body-lg}"
  project-tile-title:
    textColor: "{colors.ink}"
    typography: "{typography.display-md}"
  services-band:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    padding:
      "clamp(6rem, 3.8333rem + 9.6296vw, 12.5rem) clamp(1rem, 0.6667rem +
      1.4815vw, 2rem)"
---

# Design System: Galeed Gutierrez

<!-- impeccable:design-map -->

Name: Galeed Gutierrez Colors: primary: ink oklch(15.5% 0.004 286); neutral:
ink-800 oklch(27% 0.004 286); neutral: ink-600 oklch(43% 0.006 286); neutral:
ink-530 oklch(53% 0.006 286); neutral: ink-460 oklch(60% 0.006 286) (+4 more in
the sidecar) Spacing: 2xs 0.25rem, xs 0.5rem, s clamp(0.75rem, 0.6667rem +
0.3704vw, 1rem), m clamp(1.25rem, 1rem + 1.1111vw, 2rem), l clamp(2rem,
1.3333rem + 2.963vw, 4rem) (+3 more in the frontmatter) Radius: none 0, pill
999px, circle 50% North Star: "The Poster Wall"** The site is set like a wall of
Rules:

- The Screenshot-Only Color Rule. No hue enters the interface.
- The Two Floors Rule. Secondary text clears 7:1 and ghost display type clears
- The Compressed Shout Rule. Every heading uses the display mixin: Hubot Sans,
- The OS Text Size Rule. The root font size is never set; every size is a
- The Flat Ink Rule. A surface is either the page or its inverse.
- The Circle-Or-Square Rule. A container is square; only controls and identity
- The Final-Frame Rule. The page without animation is the finished Don't:
- Don't introduce a hue, tint or gradient into the interface; color comes
- Don't add shadows, blurs or elevated cards.
- Don't round a container or image; radius is either none, a full circle or
- Don't autoplay or loop motion without a visible pause control and a static
  `prefers-reduced-motion` state.
- Don't set the root font size or size type in fixed pixels.
- Don't add a grey that misses the 7:1 (secondary text) or 4.5:1 (ghost Do:
- Do set every heading through the display mixin, passing size, case,
- Do take every color from the semantic `light-dark()` applications, never
- Do separate content with 1px hairlines: the soft rule between rows, the
- Do invert a whole band or panel when a surface must change, using the
- Do wrap scroll-driven and one-shot motion in
  `prefers-reduced-motion: no-preference`, keep content visible without JS, and
  pair any loop with a pause control.
- Do draw arrows and icons as SVG strokes of 1.25 to 1.5 width.
- Do use logical properties, the fluid spacing scale and kebab-case BEM Full:
  .impeccable/design-full.md (read a section when you need its detail)
