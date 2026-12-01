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
- S8 Tests: "quiero que tambien respetes los test e2e y unitarios que tengo en galeed.link pero aquí en galeedgutierrez.com". Port galeed.link's unit tests (Vitest: schema builders, color tokens, link safety, UnoCSS output vs stylelint) and e2e tests (Playwright + axe, every page type, light and dark, desktop and mobile), adapted to this site's code; same configs (`vitest.config.ts`, `playwright.config.ts` on the `npm run preview` build).
- S9 GitHub: "también quiero que copies y adpates todo lo de mi .github de galeed.link a aquí." Every file under galeed.link `.github/` (workflows, issue/PR templates, labels, labeler, dependabot, CODEOWNERS, linters, agents, skills, hooks) copied, with repo names, branches (`main` and `preview`), paths and labels adapted; plus the tooling those workflows run (lint-md, check-for-dupes, test:e2e, lhci) and the `issueForms` test.
- S10 Linting: "Tambien que respetes todo lo relacionada linting que tengo en mi galeed.link, en esa parte si me gustaría que sean igual por eso mismo cree un repositorio explusivo para esa conf https://github.com/GaleedGutierrez/frontend-config". Same lint scripts, tools, versions and config files as galeed.link; local configs differ only by this repo's ignores.

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
| T1 | S1, S2, S4 | inline | done | `0bdb7f9`; build, lint, prettier pass; GGA review passed; native review unavailable (`lens_context_budget_exceeded`) |
| T2 | S3, S7 | inline | done | layout, tokens, i18n, data module; RED then GREEN (10 tests); lint, stylelint, typecheck pass |
| T3 | S3, S6 | inline | done | `287f15c`; GGA passed; assessed medium, not due (under_budget) |
| T4 | S5 | inline | done | `4f9200f`; 33 pages build; 11 tests; GGA passed; medium, not due |
| T5 | S4 | inline | done | T5 commit (404 page, CLAUDE.md rewrite, .prettierignore) |
| T6 | S1-S7 | inline + impeccable finish reviewer + documenter | done | `43a7edd`, `876835d`, `f1fdaf2` (DESIGN.md), `3250131` (drift cleanup); verify exit 0 (93 tests, typecheck 0), build 34 pages, e2e 20 passed |
| T7 | S8, S9, S10 | inline | done | `f957ef6`; lint:all exit 0 (eslint, stylelint **/*.css, prettier, markdownlint, textlint, jscpd 2.84% < 5%); 11 tests pass |
| T8 | S9 | delegated writer | done | `9617882`; 92 files; issueForms 15 tests pass; prettier, eslint, lint-md, jscpd pass; no galeed.link refs left |
| T9 | S8 | delegated writer (context backstop; T8 already done, so no parallelism) | done | `d4455e3`; 92 unit tests, 20 e2e (5 pages x 2 themes x 2 devices), typecheck 0, lint:all 0, build 34 pages; GGA flagged one unused export, fixed |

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
- L7 (2026-11-30): T2 `967fe45`, T3 `287f15c`, T4 `4f9200f` done; lint, stylelint, typecheck, 11 tests and build pass. User paused the work ("Hace un stop momentaneo, te digo cuando continuar"). Next: T5 (404, `.prettierignore` cleanup, CLAUDE.md rewrite for the new stack), then T6 (first-viewport capture, detector, finish review, DESIGN.md). Dev server may still be running on :4321.
- L8 (2026-12-01): User resumed with the 5h quota at 94% ("podes continuar, pero tené en cuenta que nuestra quota ya se está por terminar") and then asked: "Escribí todo lo necesario para poder continuar más tarde, hasta que se reinicie nuestra quota." T5 done: `src/pages/404.astro` + `404.module.css` (noindex, `t.notFound`), CLAUDE.md rewritten for the Astro stack and tracked, `CLAUDE.md` removed from `.prettierignore`. lint:all, typecheck (0 errors) and build (`dist/404.html`) pass. RDD assess for the T5 commit: pending.
  **Resume here (T6), in order:**
  1. `npm run dev` (or reuse :4321) and run `impeccable first-viewport` capture for `/` at desktop and mobile into `.impeccable/review/`; run `impeccable detect --json` on `src/`.
  2. Update the motion line in `.impeccable/surfaces/src-pages-index-astro.md`: the badge turns with scroll (`animation-timeline: scroll(root)`), nothing autoplays.
  3. Spawn `impeccable-finish-reviewer` with the direction contract, the screenshots and `reference/craft-floor.md`; say the build is code-led, no image generation. Apply its material fixes, one commit.
  4. Spawn `impeccable-documenter` to write `DESIGN.md` and `.impeccable/design.json`; commit.
  5. Final `npm run verify` + build; mark T6 done; RDD assess each commit (`--base-ref HEAD~1 --committed-only`).
  6. Report open items: legacy untracked folders (`assets/`, `html/`, `prepros.config`, user decides), duplicate project-level modern-web-guidance copy in `.agents/`/`.claude/`, dev-only npm audit (minimatch in eslint plugins). Push/PR only if the user asks.
- **L9 (2026-12-01)** User: "continue". Then, verbatim: "borra las carpetas viejas, si hay una copia de modern-web-guidance local y ya existe la global borra la local."
  - Deleted untracked `assets/`, `html/`, `prepros.config` (the three listed to the user; `design/` and `sprites/` were not in that list, kept). Local `modern-web-guidance` in `.agents/skills/` was identical to the global copy (`diff -rq` empty); deleted it, the `.claude/skills/` symlink to it, and its `skills-lock.json` entry.
  - T6 step 1: first-viewport 1440x900 and 390x844 into `.impeccable/review/` (git-ignored). Thesis h1 100% / 97%. Mailto "not wholly inside" is a false positive (hero link at 799–836 of 900; second match is the contact section). "Empty stretch" is the 260svh sticky hero runway. `impeccable detect --json src`: 0 findings.
  - T6 step 2: surface brief motion line corrected (marquee on `view()`, badge on `scroll(root)`, nothing autoplays); CLAUDE.md legacy note updated. Commit `43a7edd`.
  - RDD assess (untracked excluded, they are not in the commits): `21215b4` medium, under_budget; `43a7edd` medium, under_budget. Not auto-reviewed.
  - Step 3 in progress: impeccable-finish-reviewer launched.
- **L10 (2026-12-01)** User, verbatim: "quiero que tambien respetes los test e2e y unitarios que tengo en galeed.link pero aquí en galeedgutierrez.com y también quiero que copies y adpates todo lo de mi .github de galeed.link a aquí."
  - Source: local `../galeed.link` at `c352d73`. Tests: `tests/{educationSchema,worksSchema,tokens,linkSafety,unocss,issueForms}.test.ts`, `tests/e2e/a11y.spec.ts`, `playwright.config.ts`. `.github/`: 11 workflows, issue forms, PR template, labels/labeler/issue-label, dependabot, CODEOWNERS, linters (codespell, trivy), Copilot impeccable agents/skills/hooks.
  - Route: T7 (shared tooling in `package.json`/lockfile) inline by the parent first; then T8 (`.github/`) and T9 (tests) as two parallel writers. Writer trigger (a): two independent units with disjoint edit surfaces, each several files and 100+ lines. The parent owns git and `package.json`.
- **L11 (2026-12-01)** User, verbatim: "Tambien que respetes todo lo relacionada linting que tengo en mi galeed.link, en esa parte si me gustaría que sean igual por eso mismo cree un repositorio explusivo para esa conf https://github.com/GaleedGutierrez/frontend-config"
  - Diffed every lint file. Already identical: .stylelintrc.json, .stylelintignore, commitlint.config.ts, .husky/*, .textlintrc.cjs, .gga, tsconfig.json, .nvmrc, .gitattributes. Aligned: eslint.config.js, .editorconfig, .prettierignore, .markdownlint-cli2.mjs, .textlintignore, scripts (stylelint glob, lint-md, check-for-dupes, commit, test:e2e, test:performance), jscpd, browserslist, engines, devDeps. Remaining differences are this repo's ignores only (.codegraph, design, sprites, odd, .impeccable).
  - Finish reviewer returned 8 material fixes (contrast of scroll-lit start states, ghost PROYECTOS heading, hero name overflow, focus under ink panel, services overflow on phones, eyebrow labels, contact email break). Applying inline after T7.
- **L12 (2026-12-01)** Finish-review fixes applied in `876835d`: scroll-lit and service-lit start from muted tokens; new `--color-fg-ghost` (ink-500, ≥ 3:1 both themes) for the PROYECTOS heading, no negative margin under 48em; hero name sized `calc((100vi - 2 * var(--gutter)) * 0.385)` (GALEED = 2.568em; `cqi` is outside the shared stylelint unit list, so not used) with `minmax(0, 1fr)` column and a new `$wrap` parameter on the display mixin (text-wrap: balance was overriding nowrap); overlay hides while a real hero link has focus; services stack icon over title under 48em; eyebrows moved after titles; contact email breaks only after @ (<wbr>). Checked at 390 and 1440: name 353/357 and 1360/1361 px.
  - RDD: slice `43a7edd..9617882` assesses high (dependencies, CI workflows, shell scripts: item 5). Review preflight blocked while the T9 writer changes the untracked inventory; run it once T9 is committed.
- **L13 (2026-12-01)** User: "Hacelo". T9 `d4455e3`: builders `src/data/educationSchema.ts`, `src/data/projectSchema.ts`, `src/utils/safeUrl.ts`; Person JSON-LD now carries education (affiliation/alumniOf/hasCredential), project CreativeWork an absolute image. Axe (wcag2aaa tags, as galeed.link) found real contrast issues: `--ink-600` 46% -> 43% (7.2:1), `--color-fg-ghost` now `light-dark(var(--ink-530), var(--ink-460))` with a 4.5:1 floor, 404 code uses the ghost token. Dropped galeed.link rules without a counterpart here: courses, private client URL, works page order, markdownLink, THEME_COLORS. E2E project paths are hardcoded from dist.
  - RDD: `d4455e3` medium, under_budget. Slice `43a7edd..d4455e3` (high, item 5): START refused `lens_context_budget_exceeded` (lockfile + verbatim Copilot skills); T7 and T8 cannot fit alone either. Native review unavailable for them; one independent verifier runs at the feature end instead (verification trigger, item 5). impeccable-documenter launched for DESIGN.md.
- **L14 (2026-12-01)** Close. DESIGN.md + `.impeccable/design.json` (`f1fdaf2`). Independent verifier: S8 pass (minor gap: @id assertion), S9 pass, S10 pass, S1-S7 no regressions; no blockers. Its two probes added as regression tests (`@id` fragment and creator; leading-space and tab javascript: URLs) in `3250131`, with documenter drift cleanup (unused motion/size tokens, `--color-fg-dim`, stale comments, 404 rem-scaled 640). Final: `npm run verify` exit 0 (93 tests), build 34 pages, `test:e2e` 20 passed. RDD: `3250131` medium, under_budget; `d4455e3` medium; high slice unavailable (`lens_context_budget_exceeded`), covered by the independent verifier. Scratch removed. Open for the user: push/PR; `preview` branch must exist for dependabot; SECURITY.md absent (PR template mentions it); e2e project paths hardcoded; dev-only npm audit findings; `design/` and `sprites/` untracked.
