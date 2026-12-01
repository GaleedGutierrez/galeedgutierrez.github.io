# Portfolio rebuild in Astro

Objective: rebuild galeedgutierrez.com from scratch as an Astro + TypeScript site, with an original design inspired by the Canada template.
Branch: `feature/ggc-27-portfolio-astro` (from `origin/main`). Delivery: ask-on-risk. Test runner: Vitest (unit) + `astro check` + build.

## Specs

- S1 Stack: "Sería para hacer totalemnte todo desde cero en una nueva rama con astro + ts, si se tiene que usar js se usa con ts o react." Every legacy file (Pug, Sass, webpack, `src/*.ts`) is replaced; interactive code is TypeScript or a React island.
- S2 Shared packages: "usando tanto mi https://github.com/GaleedGutierrez/frontend-config y mi https://github.com/GaleedGutierrez/shared-assets." Configs from `@galeedgutierrez/frontend-config`, `@galeedgutierrez/tsconfig`, `@galeedgutierrez/eslint-config`; content from `@galeedgutierrez/shared-assets`.
- S3 Design: "Inspirado en la web que te pasé." (https://canada-template.modulify.website/). Original design: no copied assets, copy, fonts or layout code.
- S4 Hosting: deploy target "Cloudflare Pages (Recomendado)": `public/_headers`, CSP written by the `optimize()` integration.
- S5 Projects: "Página por proyecto (Recomendado)": home with highlighted projects, `/proyectos/<slug>` per project, and a projects index.
- S6 Services: "Sitios y landing pages, Aplicaciones web, Diseño a código, Performance y accesibilidad".
- S7 Language: "Español, pero que quede listo como para agregar inglés también." Spanish only now; UI strings in a per-locale dictionary, Astro i18n with `es` unprefixed default.

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
| T1 | S1, S2, S4 | inline | done | `0bdb7f9`; build, lint, prettier pass; GGA review passed; native review unavailable (`lens_context_budget_exceeded`) |
| T2 | S3, S7 | inline | done | layout, tokens, i18n, data module; RED then GREEN (10 tests); lint, stylelint, typecheck pass |
| T3 | S3, S6 | inline | pending | |
| T4 | S5 | inline | pending | |
| T5 | S4 | inline | pending | |
| T6 | S1-S7 | inline + impeccable finish reviewer | pending | |

- T1: scaffold Astro 7 + TS, shared configs, shared-assets, remove the legacy stack, build passes.
- T2: direction contract, design tokens, base layout (header, footer, theme toggle), i18n dictionary.
- T3: home sections (hero, about, work, band, services, contact).
- T4: projects index and project detail pages.
- T5: 404, SEO meta, JSON-LD, sitemap, `_headers`, robots.
- T6: verification (lint, typecheck, tests, build), first-viewport capture, detector, finish review, DESIGN.md.

Route evidence: no Writer trigger reason (units depend on T1/T2 and run in sequence), so every task is inline.

## Log

- L1 (2026-11-30, user request, verbatim): "Con todas las skills que tengo instaladas de forma global, quiero saber si es posible que mi página web principal se vea como esta: https://canada-template.modulify.website/" / "Sería para hacer totalemnte todo desde cero en una nueva rama con astro + ts, si se tiene que usar js se usa con ts o react. usando tanto mi https://github.com/GaleedGutierrez/frontend-config y mi https://github.com/GaleedGutierrez/shared-assets." / "Inspirado en la web que te pasé."
- L2: answers: deploy "Cloudflare Pages (Recomendado)"; projects "Página por proyecto (Recomendado)"; services "Sitios y landing pages, Aplicaciones web, Diseño a código, Performance y accesibilidad"; language "Español, pero que quede listo como para agregar inglés también."
- L3: local `main` was 128 commits behind `origin/main` (webpack stack); branch created from `origin/main`. Reference project for configs: GaleedGutierrez/galeed.link (Astro 7, same packages).
- L5: project page routes follow shared-assets `blogPostUrl` (`/blog/personal-projects/<id>/<slug>/`) instead of the suggested `/proyectos/<id>`, so the single source of truth and existing links agree. Freelance projects have no URL in the data: they mirror the pattern under `/blog/freelance-projects/<id>/<slug>/`.
- L6: T1 assessed high (item 5, dependencies and deploy headers); native review START refused with `lens_context_budget_exceeded` (30k lines, mostly legacy deletions and the lockfile). Recorded as unavailable; later UI commits stay small. `gentle-ai sync` ran first to clear `managed_assets_outdated`. Leftover untracked legacy folders (`assets/`, `html/`, `prepros.config`) were not deleted: the deletion was denied; the user decides.
- L4: template analysis: monochrome, ultra-condensed display (Thunder, commercial: not used), grotesk body, scroll-driven hero reveal, scroll-lit paragraphs, staggered 2-column work grid over a ghost heading, marquee band, dark numbered services, giant contact close with a rotating circular badge.
