---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: ["src/layouts"]
---

# Home: galeedgutierrez.com

Scope: the home page (`/`), and the shared shell every route inherits.
Mode: Experience (a portfolio: the work and the person lead, the interface recedes).
Audience: recruiters and freelance clients arriving from galeed.link, LinkedIn or a CV. Action: email Galeed, or open a project page.
Proof: shared-assets projects with screenshots, freelance case data, the site's own build quality. No testimonials or metrics exist.
Memorable moment: the name set at poster scale that gives way, on scroll, to the portrait.

## Direction contract

THESIS: A developer's portfolio as a poster wall, not a dashboard: the name, the work and the services are set in compressed display type at architectural scale, and the scroll performs the reveal. It refuses the category default of a centered hero card, skill-badge grid and same-size project cards.

OWN-WORLD: Committed monochrome: ink #0b0b0c on paper #f4f4f1 in light, the inverse in dark; color enters only through project screenshots. Display voice is Hubot Sans at width 75 and weight 900, uppercase, tight leading; text voice is Mona Sans. Hairline rules, square image crops, arrow glyphs drawn as SVG. No rounded cards, no shadows, no gradients.

STORY: The visitor learns who Galeed is (frontend developer, Jujuy, Argentina) in one viewport, believes the craft because the page itself performs it and each project reads as a case, and acts: writes an email or opens a project.

FIRST VIEWPORT: Top bar with the round portrait at the left and the nav plus theme toggle at the right. "GALEED" spans the full width at roughly 26vw. Below it, left: a two-line statement in Mona Sans at about 2.5rem and the email link (primary action).

FORM: pinned whole by the user; seed: none (pinned): "quiero saber si es posible que mi página web principal se vea como esta: https://canada-template.modulify.website/" and "Inspirado en la web que te pasé." Signature interaction: the scroll-scrubbed hero, where an ink panel with the black-and-white portrait slides in, the name inverts over it, then the panel covers the whole hero like a curtain, its name thins out and About picks up the ink and fades to paper (CSS scroll-driven animations, static fallback: the open split). Motion grammar: scroll-linked only; paragraphs light up from muted to full ink as they cross the viewport; the real technology catalog slides as one line while its band crosses the viewport (`view()`); on wide screens the services' icon column moves against the scroll so each icon pushes the previous one out (`view()`); nothing autoplays. Reduced motion shows every end state.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- English copy (S7): structure ready, content not written.
