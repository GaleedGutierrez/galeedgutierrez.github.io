# Code Review Rules

Galeed Gutierrez's portfolio (galeedgutierrez.com): a static Astro 7 site in
TypeScript, deployed to Cloudflare Workers as static assets, plus a Worker that
proxies the GitHub Pages demos (`src/worker.ts`). Product truth lives in
`PRODUCT.md`.

## Stack and sources of truth

- Project, education and certificate content comes from
  `@galeedgutierrez/shared-assets`. Never hardcode a project, screenshot or
  technology that exists there; content changes belong in that package.
- Configs come from `@galeedgutierrez/frontend-config`,
  `@galeedgutierrez/tsconfig` and `@galeedgutierrez/eslint-config`. Extend them;
  do not copy their rules into this repo.
- UI copy is Spanish. Every UI string lives in the locale dictionary under
  `src/i18n/`, never inline in a component, so English can be added later.

## TypeScript

- No plain JavaScript files in `src/`: client code is TypeScript in an Astro
  `<script>` or a React island when a component needs state.
- No `any`, no non-null assertions to silence the checker, no unused exports.
- Prefer `interface` for object shapes and `const` everywhere; no `var`.
- Imports use the tsconfig aliases (`@/…`, `@components/…`, `@styles/…`).
- Every disable comment carries a `-- reason`.

## Astro components

- One folder per component: `ComponentName/index.astro` plus
  `styles.module.css`. Props are typed with an `interface Props`.
- Semantic HTML first: landmarks, one `h1` per page, headings in order, real
  `<button>` and `<a>` elements.
- Images go through `astro:assets` (`<Image>` or `<Picture>`) with explicit
  `alt` text in Spanish; decorative images use `alt=""`.

## CSS

- ITCSS layers in `src/styles/` (settings, tools, generic, elements, atoms,
  utilities); component styles in CSS Modules.
- Colors, sizes and motion come from custom properties in `settings/`; no raw
  hex values or magic numbers in components.
- Logical properties (`inline-size`, `margin-block`), no `!important`.
- Breakpoints: only `40em`, `48em`, `64em`, `90em`.
- Every animation has a `prefers-reduced-motion` alternative next to it, and
  content stays visible when scripts or animations do not run.

## Accessibility and performance

- WCAG 2.2 AA minimum in both themes, visible focus, full keyboard support.
- No layout shift from fonts or images (explicit dimensions, preloaded fonts).
- No third-party scripts without updating the CSP sources in `astro.config.mjs`.
