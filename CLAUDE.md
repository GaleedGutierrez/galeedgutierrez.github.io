# CLAUDE.md

Guidance for Claude Code in this repository. Code review rules live in
`AGENTS.md`; product truth in `PRODUCT.md`.

## What this is

Personal portfolio of Galeed Gutierrez at galeedgutierrez.com: a static Astro +
TypeScript site deployed to Cloudflare Workers (static assets,
`wrangler.jsonc`). A small Worker (`src/worker.ts`) serves the course and lab
demos from GitHub Pages under the site's domain. UI copy is Spanish today and
i18n-ready; everything else (code, comments, commits, branches, pull requests)
is English, with Conventional Commits.

## Commands

```sh
npm run dev         # astro dev on :4321
npm run build       # galeed-git-history && astro build (post-build optimize: purge, subset fonts, inline CSS, CSP into dist/_headers)
npm run lint:all    # eslint + stylelint + prettier + lint-md (markdownlint, textlint) + check-for-dupes (jscpd)
npm run typecheck   # astro check
npm test            # vitest run (tests/)
npm run verify      # all of the above
npm run test:e2e    # playwright + axe against `npm run preview` (build first)
```

Linting matches galeed.link on purpose: the rules live in
`@galeedgutierrez/frontend-config` and `@galeedgutierrez/eslint-config`; local
config files only add this repo's ignores.

## Architecture

- **Configs are shared, never copied**: `@galeedgutierrez/frontend-config`
  (prettier, postcss with utopia 360–1440, `optimize()`, `getLastModified()`),
  `@galeedgutierrez/tsconfig/astro.json` (aliases `@/*`),
  `@galeedgutierrez/eslint-config` (`galeed()`).
- **Content comes from `@galeedgutierrez/shared-assets`**: projects, education,
  technologies and images. `src/data/projects.ts` maps them to `ProjectEntry`
  with routes taken from each project's `blogPostUrl`
  (`/blog/<kind>-projects/<id>/<slug>/`), rendered by
  `src/pages/blog/[...path].astro`.
- **UI strings** live in `src/i18n/es.ts`; read them with
  `getDictionary(Astro.currentLocale)`. Add a locale by adding a dictionary and
  the Astro `i18n.locales` entry.
- **Layout**: `src/layouts/Layout` (SEO, JSON-LD `@graph`, theme script before
  paint), `src/components/*` and `src/sections/*`, one folder each with
  `index.astro` + `styles.module.css`.
- **CSS**: ITCSS in `src/styles` (settings tokens with `light-dark()`, tools
  mixins `display`/`statement`/`body`, generic, elements, utilities) plus CSS
  Modules. Stylelint moves `@mixin` after declarations, so overrides go in as
  mixin parameters. Class names are kebab-case BEM.
- **SEO / GEO**: identity lives in `src/data/site.ts` and must match galeed.link
  (name, description, sameAs). The home is a `ProfilePage` about the `Person`
  (`src/data/personSchema.ts`); `/llms.txt` and `/site.webmanifest` are built
  from the same data. `robots.txt` sends `Content-Signal: ai-train=no`.
  `public/og.jpg` (1200×630) and the `icon-*.png` are rendered from the site's
  tokens, fonts and portrait: regenerate them when the name, role, portrait or
  mark change.
- **Motion**: scroll-driven animations, inside
  `prefers-reduced-motion: no-preference` and
  `@supports (animation-timeline: view())`; the static state is the final
  composition. Exceptions, all off under reduced motion: the hero plays a short
  intro on load; project tiles and the contact heading play their entrance once,
  on first sight (`data-reveal`, `src/scripts/reveal.ts`; the hidden state waits
  for the script); the stack band runs on its own like a banner, with a pause
  checkbox (WCAG 2.2.2); and with a mouse a grey dot and a trailing ring replace
  the system arrow (`src/scripts/cursor.ts`, off in forced colors too).
- **Analytics** (same setup as galeed.link): GA4 `G-98YK5RC3VZ` runs in
  Partytown and must be assigned to `window.gtag` (Partytown wraps inline
  scripts in a function, so a declared `gtag` stays local). Web Vitals run on
  the main thread from `web-vitals`: in a worker, `PerformanceObserver` has no
  LCP, layout-shift or event entries. Off `galeedgutierrez.com` (localhost,
  preview deploys, CI) the script sets Google's `ga-disable-<ID>` flag, since
  Lighthouse's `blockedUrlPatterns` doesn't reach Partytown's worker.
  - Cloudflare Web Analytics injects its beacon at the edge, so its origins are
    listed by hand in `cspHeaders.sources`. `/~partytown/*` gets its own policy
    (`cspHeaders.partytown`): gtag needs eval and blob workers there only.
- **Bundle report**: `ENABLE_SOURCEMAP=true npm run build` emits source maps and
  runs Sonda. `astro.config.mjs` loads `.env` first, if there is one.

## Conventions

- Branch flow: `feature/ggc-<n>-<slug>` → PR into `main`; Cloudflare Workers
  Builds uploads a preview version for every pull request and deploys `main` to
  production.
- A pre-commit GGA review enforces `AGENTS.md` (no unused exports, no `any`,
  tokens, logical properties).
- Legacy folders `design/` and `sprites/` are untracked leftovers of the old Pug
  site; do not build on them.
