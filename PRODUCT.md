# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro + TypeScript, static output, deployed to Cloudflare Workers (static
assets) on `galeedgutierrez.com`. Interactive code is TypeScript (Astro
`<script>`) or a React island when a component needs state; no plain JavaScript
files. Configs come from `@galeedgutierrez/frontend-config`,
`@galeedgutierrez/tsconfig` and `@galeedgutierrez/eslint-config`, the same
packages the sibling project galeed.link uses.

## Users

Recruiters and hiring companies evaluating Galeed as a frontend developer, and
prospective freelance clients looking for someone to build their site or
product. Many arrive from galeed.link (the link hub), LinkedIn, GitHub or a CV,
already knowing who he is and wanting the detail.

## Product Purpose

galeedgutierrez.com is Galeed Gutierrez's portfolio: the detailed version of
what galeed.link compresses. It shows who he is, the work he has done with a
page per project, and the freelance services he offers. Success is a visitor
who:

- contacts him (email) about a job or a freelance project;
- reads a project in detail and opens its demo or repository;
- understands what he can build for them as a freelancer.

## Positioning

The site itself is the proof. A portfolio template lists projects; this one is
built from scratch by the developer it presents, with its own design system,
accessibility and performance treated as product requirements, and each project
told as a case (problem, solution, results, lessons) instead of a thumbnail.

## Operating Context

- Home: hero, about, highlighted work, services, contact.
- A page per project (`/proyectos/<slug>`) and a projects index with all of
  them.
- Freelance services offered, in this order: sites and landing pages; web
  applications (React + TypeScript, full-stack with Node/Express); design to
  code (Figma to responsive, maintainable UI); performance and accessibility
  audits and fixes (Core Web Vitals, WCAG, technical SEO).
- A 404 page.

## Capabilities and Constraints

- UI copy is Spanish (`lang="es"`). The site must be ready to add English later:
  UI strings live in a per-locale dictionary and routing uses Astro's i18n with
  Spanish as the unprefixed default. English is not built yet.
- Project, education and certificate content comes from
  `@galeedgutierrez/shared-assets`; content changes belong there, not here.
  Project data includes challenges, solutions, results and lessons for freelance
  work, which the project pages use.
- A light and a dark theme that follow the OS, with a manual toggle.
- Hosting is Cloudflare Workers static assets: `public/_headers` carries the
  security and cache headers and the build writes the Content-Security-Policy.
- Assumption, to confirm: the same Lighthouse budgets as galeed.link
  (performance 0.9, other categories 1, LCP 2.5 s, CLS 0.1, TBT 200 ms).

## Brand Commitments

- Name spelled "Galeed Gutierrez" (alternates: Galeed, Galeed Gutiérrez).
- Role: frontend developer, based in Jujuy, Argentina.
- Public contact email: `galeedgutierrez@hotmail.com`.
- Visual reference chosen by the owner: the Canada portfolio template
  (canada-template.modulify.website), as inspiration only. The site is an
  original design and must not copy its layout, assets, copy or animations.

## Evidence on Hand

- `@galeedgutierrez/shared-assets`: personal, freelance and open-source projects
  with screenshots; education; certificates with diplomas; the technology
  catalog with icons; photos in `assets/images/me`; favicons.
- One client testimonial: Enrique (DJ, Enrique Producciones) on the YouTube
  Downloader case and under the services on the home, quoted word for word with
  his permission. No other testimonials, client quotes, metrics or press exist.
  Do not invent them.

## Product Principles

1. The build is the portfolio's first project: craft, accessibility and
   performance are visible, not claimed.
2. Detail over volume: a project earns a page by telling what was solved.
3. One source of truth: content comes from shared-assets, so both sites agree.
4. Every page leads to a next step: contact, a project, or the code.

## Accessibility & Inclusion

WCAG 2.2 AA at minimum, AAA contrast where the design allows, in both themes,
with full keyboard support and reduced-motion alternatives for every animation.
