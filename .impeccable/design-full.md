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

## Overview

**Creative North Star: "The Poster Wall"** The site is set like a wall of
printed posters rather than an app. The name, the work and the services are
compressed display type at architectural scale, in ink on paper, and scroll plus
one-shot reveals perform the entrance: an ink panel with the portrait draws over
the hero like a curtain and hands its ink to the next section, headings lift off
their baseline once on first sight, the technology banner runs with a pause
control, and the service icons push one another past. Every entrance ends on the
composition a reader without motion already sees.

Density is low and the scale contrast is extreme: one-word headings reach 220px
while body copy stays at reading size inside a 62ch measure. Structure comes
from hairline rules, square image crops and whole-band inversion, never from
cards, shadows or tinted surfaces. Color belongs to the work alone: project
screenshots are the only chromatic pixels on the page.

The page grounds are inverses. Every color is a `light-dark()` application over
one ink and paper scale, so the light theme is ink on paper and the dark theme
is paper on ink, with the same contrast floors in both. The inverse surfaces are
the exception: the dark theme is for night reading, so where the light theme
inverts to ink, it lifts to a raised dark instead of flashing paper.

**Key Characteristics:**

- Committed monochrome, ink and paper; color only from project screenshots.
- Hubot Sans at width 75 and weight 900, uppercase, leading of 1, for every
  heading; weight 300 only for the contact address and the curtain's name; Mona
  Sans for statements and body.
- Hairline rules (1px) as the only dividers; square crops; no shadows.
- Inversion as the one surface change: the hero ink panel and the services band
  (a raised dark in the dark theme, never paper).
- Scroll-linked sequences, one-shot `initReveal` entrances, and a pausable
  technology banner — with the static state as the final frame (the hero curtain
  is the one exception).

## Colors

A single neutral scale from ink to paper, applied through semantic
`light-dark()` tokens so each role flips between themes without a second
palette.

### Primary

- **Press Ink** (`ink`): text, strong rules, focus outlines, selection and the
  hover fill of pill links and the theme toggle in the light theme; the page
  background in the dark theme. Applied as `--color-fg` / `--color-bg`.

### Neutral

- **Poster Paper** (`paper`): page background in light, text in dark. The
  inverse of Press Ink in every role.
- **Graphite** (`ink-600`, light) and **Ash** (`ink-400`, dark): secondary text
  through `--color-fg-muted`, at least 7:1 on the background in both themes.
  Metadata, dates and labels.
- **Ghost Grey** (`ink-530`, light) and **Smoke** (`ink-460`, dark): the
  poster-scale heading that sits behind the work wall (`--color-fg-ghost`), at
  least 4.5:1 so it still reads as large text.
- **Fog Rule** (`paper-200`, light) and **Soot Rule** (`ink-800`, dark): soft
  hairlines between list rows and above the footer (`--color-rule`).
- **Inverse set**: `--color-inverse-bg`, `--color-inverse-fg`,
  `--color-inverse-muted` and `--color-inverse-dim` for the hero curtain,
  About's start and the services band. Light theme: paper on ink, Ash muted,
  Soot rules. Dark theme: paper on Soot (`ink-800`), never on paper, with Pale
  Rule (`paper-300`) for muted text (7:1) and Graphite rules. The four are
  registered as `<color>` so a theme switched on the page reaches running scroll
  animations.

### Named Rules

**The Screenshot-Only Color Rule.** No hue enters the interface. Accents, tints
and gradients do not exist; project screenshots carry all the color. The work
wall shows them in color, and in motion they come up from grey as each tile
rises into view; the index list keeps them grayscale until hover or focus.

**The Two Floors Rule.** Secondary text clears 7:1 and ghost display type clears
4.5:1 in both themes. A new grey is a new application of the existing scale that
meets one of these floors, never a fresh value.

## Typography

**Display Font:** Hubot Sans Variable (with Arial Narrow, Roboto Condensed)
**Body Font:** Mona Sans Variable (with system-ui, Segoe UI)

**Character:** A compressed, black-weight grotesque shouts the names and
headings like poster type, and its sibling grotesque speaks the sentences in a
calm, medium voice. Both come from the same family, so the pairing reads as one
hand at two volumes.

### Hierarchy

- **Display Hero** (900, width 75, fills the content box, 0.8): the name
  "GALEED" only, sized so it spans the gutters exactly; reused at the same size
  for the 404 code.
- **Display XL** (900, width 75, 72 to 220px, 1): the ghost work heading, the
  services heading, the contact close, the projects index heading and project
  page titles.
- **Display LG** (900, width 75, 56 to 136px, 1): the about heading, case
  headings, technology names, the next-project link.
- **Display MD** (900, width 75, 36 to 72px, 1): service titles, project tile
  titles, the "all projects" link (leading 1.25, for its underline), the email
  address in the contact block (mixed case, at weight 300 that rises to 600 on
  hover and focus).
- **Display SM** (900, width 75, 28 to 44px, 1): subheads on project pages and
  rows of the projects index.
- **Statement** (500, 26 to 48px, 1.12, -0.02em): hero and about statements,
  page intros, case list items. Balanced wrap, 28 to 32ch.
- **Body LG** (400, 18 to 24px, 1.55): navigation, paragraphs, service
  descriptions, fact values. Pretty wrap, 62ch measure.
- **Body** (400, 16 to 18px, 1.55): base text, metadata, footer.

### Named Rules

**The Compressed Shout Rule.** Every heading uses the display mixin: Hubot Sans,
width 75, weight 900, uppercase, leading 1, balanced wrap; a lighter weight
(300) only for the contact address and the curtain's copy of the name. Accents
rise 0.91em and the tilde of Ñ 0.94em, so only a line that never wraps (the hero
name, 0.8) goes tighter, and an underlined display link (1.25) looser: its rule
drops 0.2em below the baseline and keeps 0.1em of air above the next line.
Overrides go in as mixin parameters (size, case, leading, wrap, weight), never
as declarations after the call. The email address is the one mixed-case display
line.

**The OS Text Size Rule.** The root font size is never set; every size is a
fluid clamp in rem between 360px and 1440px viewports, so the page follows the
reader's text-size preference.

## Layout

The page is full-bleed with one fluid gutter (16 to 32px) on both sides and a
single spacing scale (`2xs` to `2xl`) interpolated between 360px and 1440px
viewports. Vertical rhythm is generous: sections open with `2xl` (96 to 200px)
and close with `xl`.

- **Breakpoints:** `48em` (two-column work wall, footer row, full header nav)
  and `64em` (5fr / 7fr split for about and project cases, wide index rows,
  three-column service rows). Media queries use range syntax and logical
  properties throughout.
- **Splits:** text-heavy sections use a 5fr / 7fr grid with the heading in the
  narrow column, sticky on wide screens.
- **The work wall:** two independent columns from 48em (first half of the
  projects left, so source order stays chronological), the right one dropped by
  `2xl` into a staggered wall, each with its own `xl` gap, riding over a sticky
  ghost heading. One column on phones, where the heading would be covered, so
  there it does not stick.
- **Measure:** body copy stops at 62ch; statements stop at 28 to 32ch; service
  descriptions at 40ch.
- **Header:** 80px tall on the page ground, avatar left, nav and theme toggle
  right, sticky: it slides up while the page scrolls down and comes back on the
  way up, at the very top and while it holds keyboard focus (CSS scroll-state
  queries, a small script where they are missing). Sticky elements below it
  start clear of it. Below 48em only the projects link stays; the anchors move
  to the footer.
- **Hero:** the hero stage is one viewport tall and sticky inside a 260svh track
  while the panel opens; without scroll-driven animation it is a single static
  viewport with the split already open.

## Elevation & Depth

The system is flat. There are no shadows, no blurs and no gradients. Depth comes
from three devices only: inversion (an ink panel or band over paper), stacking
order (the ghost heading sits behind the tiles that scroll over it, on `z-base`
and `z-raised`), and sticky positioning (the hero stage, the about heading, the
ghost heading).

### Named Rules

**The Flat Ink Rule.** A surface is either the page or its inverse. Anything
that needs to stand forward inverts or overlaps; nothing lifts on a shadow.

## Shapes

Images and sections are square-cornered: project tiles and index thumbnails show
the screenshot at its own 16:9, anchored to the top. Curvature is reserved for
two small, deliberate forms: circles (the avatar, the theme toggle) and the pill
outline of project links. Dividers are 1px hairlines (`--rule`), soft between
list rows and full ink under actions and above fact columns. Arrows and service
icons are drawn SVG strokes (1.25 to 1.5 width) that scale with their text.

### Named Rules

**The Circle-Or-Square Rule.** A container is square; only controls and identity
marks are round, and they are fully round. No intermediate radius exists.

## Components

### Buttons and Action Links

- **Pill link** (project demo and repository): 1px full-ink outline, pill
  radius, `xs` by `m` padding, Body LG. Hover fills with ink and turns the text
  to paper over 160ms on the expo ease-out.
- **Theme toggle:** a 48px circle with a full-ink hairline and a drawn sun/moon
  icon; same ink fill on hover. Hidden until the head script has set the theme.
- **Email line** (contact): the address in Display MD at weight 300 on a
  full-width row ruled underneath in full ink, with a large drawn arrow. On
  hover and focus the address thickens to 600 over 320ms while the arrow steps
  up and right.
- **Focus:** a 2px ink outline offset 3px everywhere; tiles offset by `xs`.

### Navigation

- Header links in Body LG with an underline that is transparent at rest and
  appears on hover or on the current page. Footer repeats the anchors in a
  wrapped row above a muted credit line.

### Project Tile

- Square-cornered 16:9 screenshot, then the title in Display MD with a drawn
  diagonal arrow, then a muted metadata line. The tile is opaque (page ground),
  so the ghost heading behind the work shows only between tiles. The screenshot
  rests in color and, in motion, comes up from grey as the tile rises into view.
  Hover scales the image to 1.02 over 640ms and nudges the arrow up and right;
  both only without reduced motion.

### Project Row (index)

- Grayscale 16:9 thumbnail, Display SM title, muted metadata, tabular year and a
  drawn arrow, ruled underneath. The text starts level with the top of the
  thumbnail; side by side, the columns share the title's first baseline. The
  thumbnail regains color on hover or focus.

### Testimonial

- On a case page, after the lessons and before the offer, in the same grid as
  the case sections: Display LG heading, then the client's exact words in the
  statement face between curly quotes, and their name and role under them in
  muted body text. Only real quotes, published with permission.

### Facts and Lists

- Definition columns topped by a full-ink hairline, muted term, Body LG value.
  Education rows are ruled with the soft rule and use tabular numerals for
  dates. From 48em the title and the school share a row in fixed 3fr / 2fr
  shares, the school and years set to the row's end, so a long school name wraps
  in its own column.

### Hero Ink Panel (signature)

- A decorative, inert copy of the hero layer in the inverse colors with the
  grayscale portrait, clipped open by the scroll from the right edge. Halfway
  through it reaches the split (the right half on wide screens, the lower 42% on
  phones), where the name inverts where the panel covers it; then it keeps going
  like a curtain until it covers the whole hero, and its copy of the name thins
  from 900 to 300. About rises on the same ink, so there is no edge between
  them, and is read there, still. In motion it ends in an ink margin of half a
  screen plus `xl`, and the fade to paper runs over the half screen before its
  end reaches the bottom edge: the change of ground is the passage to the work,
  not something that happens under the text, and Proyectos comes up on paper.
  Its text and greys switch to the paper set in one step halfway, so they never
  cross the background's mid-grey. The static and reduced-motion state is the
  open split, with About on paper.

### Services Band (signature)

- A full-width inverse band. Each service is a ruled row with a drawn icon, a
  Display MD title and a Body LG description; the icon and title come up from
  inverse-muted to full ink as the row reaches mid-screen.
- Wide screens with scroll-driven motion: a 5fr / 7fr split. Each service takes
  70% of the screen on the right; on the left a column of large icons (120 to
  240px, 1 stroke) moves against the scroll at the same speed, in reverse order,
  so each icon pushes the previous one out and reaches mid-screen with its own
  service. Otherwise each row keeps its own small icon.

### Technology Band

- Technology names in Display LG separated by middle dots between two full-ink
  rules. Static and reduced motion: the names wrap with no toggle. In motion: a
  continuous one-line banner (`60s linear infinite`) with edge alpha masking and
  an accessible pause/play checkbox.

### Motion Grammar

- Scroll-linked sequences (`view()` timelines and `scroll-state` header hide)
  live inside `prefers-reduced-motion: no-preference` and `@supports` checks.
- One-shot entrances (`src/scripts/reveal.ts`, `rootMargin: 0px 0px -15% 0px`)
  lift headings, unveil screenshots, draw hairlines, and rise Read-mode case
  lists once on first sight, leaving the page whole when JavaScript is off.
- Hover, focus, and press feedback run on `cubic-bezier(0.16, 1, 0.3, 1)` at
  160ms (color/fill/press), 320ms (arrow travel, header hide), and 640ms (tile
  image scale), with hover motion gated to fine pointers.

### Named Rules

**The Final-Frame Rule.** The page without animation is the finished
composition. An entrance may only start from a muted, clipped or offset state
and resolve to the static one; any continuous loop (the technology banner) ships
with a visible pause control and rests static under reduced motion. The hero
curtain is the one scroll exception: it passes through the static split and goes
on to cover the hero, because About picks up its ink.

## Do's and Don'ts

### Do

- **Do** set every heading through the display mixin, passing size, case,
  leading or wrap as parameters.
- **Do** take every color from the semantic `light-dark()` applications, never
  from the private ink and paper primitives.
- **Do** separate content with 1px hairlines: the soft rule between rows, the
  full-ink rule under actions and above fact columns.
- **Do** invert a whole band or panel when a surface must change, using the
  inverse token set.
- **Do** wrap scroll-driven and one-shot motion in
  `prefers-reduced-motion: no-preference`, keep content visible without
  JavaScript (`:root[data-reveal-ready]`), and pair any continuous loop with an
  accessible pause control.
- **Do** draw arrows and icons as SVG strokes of 1.25 to 1.5 width.
- **Do** use logical properties, the fluid spacing scale and kebab-case BEM
  class names in CSS Modules.

### Don't

- **Don't** introduce a hue, tint or gradient into the interface; color comes
  only from project screenshots.
- **Don't** add shadows, blurs or elevated cards.
- **Don't** round a container or image; radius is either none, a full circle or
  a pill.
- **Don't** autoplay or loop motion without a visible pause control and a static
  `prefers-reduced-motion` state.
- **Don't** set the root font size or size type in fixed pixels.
- **Don't** add a grey that misses the 7:1 (secondary text) or 4.5:1 (ghost
  display) floor in either theme.
