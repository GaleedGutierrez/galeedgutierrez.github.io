# Home: full curtain, services push, light email

Objective: bring four motion and type ideas from the reference template (https://canada-template.modulify.website/) into the home, in the site's own form.
Branch: `feature/home-curtain-services` (from `origin/main`, own worktree). Delivery: ask-on-risk. Test runner: Playwright e2e on the build + Vitest + `astro check`.

## Specs

- S1 Curtain: "En la web de referencia tenemos como pasa todo de un blanco a negro tipo cortina". The ink panel keeps opening past the split until it covers the whole hero; the name in the panel thins out once it is covered. Hand-off chosen by the user: "Fundido a papel (Recommended)": About starts on ink and fades to paper on scroll. Static and reduced-motion state stays the open split.
- S2 Badge: "el ciruclo que gira no me interesa (me parece que mete ruido)". Remove the rotating badge and its component, strings and docs.
- S3 Services: "La sección de "servicos" veo que cada icono empuja al siguiente y eso esta bueno." Wide screens with scroll-driven motion: an icon column that moves against the scroll, each icon pushing the next, with each icon level with its service. Otherwise the icon stays in its row.
- S5 Audit follow-through: "continua con todo y si tenes algo para que yo apruebe, evelualo con uno de los jueses o algun agente". The remaining critique items: work wall in color (grey only as a scroll entrance), a sticky header that hides on scroll down and returns on scroll up, the education row break, the mobile ghost heading sliver. Decisions for approval go through a judge agent.
- S6 Section breathing room: "Me parece que hace falta más espacios para que se puedan apreciar bien las tranciciones entre secciones y nos se pierdan. Por ejemplo en la sección about me, se pierde muy rapido al hacer scroll y no da la oprtunidad de leer."
- S7 Dark mode: "Bien, ahora veo que en modo oscuro no se cambia de color en ninguna parte"
- S8 Night dark mode: "Tene en cuenta que modo oscuro, más allá de ser colores invertidos, es para que sea calido a la vista durante la noche. veo que tenemos mucho blanco y contradice un poco el modo oscuro." Chosen option: "Sin blanco (Recommended)": in dark mode the curtain, About's start and the services band use a raised dark grey instead of paper.
- S4 Email: "tambien el correo tiene un font-weight fino y cuando se hace hover se ensancha." The contact address rests at a light weight and grows heavier on hover and focus.

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
| T6 | S7-S8 | inline | done | CI on PR #132: Lighthouse color-contrast 0 on `/`, axe job 1 failure (header test). RED: About scroll-lit start 2.40:1 (light), 5.87:1 (dark); GREEN: 24 passed; header test 10/10 with `--repeat-each=5` |
| T5 | S8 | inline | done | RED: dark theme surfaces painted up to 244 (paper), expected < 64; GREEN: homeMotion 20 passed; heroPortrait needed the night photo darkened (1.10:1 → 5.05:1) |
| T4 | S7 | inline | done | RED: after the toggle, About at the hero end painted 12,12,14 (light-theme ink), expected the dark inverse 244,244,241; GREEN: homeMotion 18 passed; verify exit 0; full e2e 140 passed |
| T3 | S6 | inline | done | RED: last education row on screen painted 120,120,120 (mid-fade), expected ink 12,12,14; GREEN: homeMotion 16 passed |
| T2 | S5 | inline + jd-judge-a (decisions) | done | RED: 5 of `homePolish.spec.ts` failing on T1; GREEN: 22 passed (desktop + mobile); `npm run verify` exit 0 (119 unit); full e2e 136 passed |
| T1 | S1-S4 | inline | done | RED: 5 new e2e failing on main; GREEN: `homeMotion.spec.ts` 16 passed (desktop + mobile); `npm run verify` exit 0 (119 unit, typecheck 0 errors); full e2e 124 passed |

## Log

- L1 (2026-12-07): "Mira https://canada-template.modulify.website/ hay muchas cosas que no coinciden con mi galeedgutierrez.com y que quedan lindas. hace una auditoria y usa todas las skills."
- L2 (2026-12-07): after the critique (22/32): "Si quiero aplicar las mejoras, pero primero quiero que veamos esto. En la web de referencia tenemos como pasa todo de un blanco a negro tipo cortina, el ciruclo que gira no me interesa (me parece que mete ruido). La sección de "servicos" veo que cada icono empuja al siguiente y eso esta bueno."
- L3 (2026-12-07): curtain hand-off answer: "Fundido a papel (Recommended)".
- L4 (2026-12-07): "tambien el correo tiene un font-weight fino y cuando se hace hover se ensancha."
- L5: measured on the template: panel width 0 → 50% → 100% with the hero pinned, then the dark section fades black → white; services icon column translates -1266px → +1266px against the scroll; email `wght` 400 → 550 over about 500ms, arrow opacity 0.2 → 1.
- L6: the build subsets Hubot Sans to `wght` 600-900 (`astro.config.mjs`), so a light weight needs the pinned range widened.
- L7: the main checkout has uncommitted copy work on `fix/site-copy-voseo` (voseo, badge text); this feature runs in its own worktree so it does not touch it. The remaining audit items (work wall color, sticky header, layout defects) are not in this feature yet.
- L8: visual check at 1440 (light, dark) and 390: the first About fade (entry range) left an ink-to-grey edge under the hero; moved to `contain 0%` to `contain 50svh` so About fades only after the hero has left. Hubot subset grows from 22 KB to 33 KB with the 300-900 weight range.
- L9 (2026-12-08): "continua con todo y si tenes algo para que yo apruebe, evelualo con uno de los jueses o algun agente"
- L10: judge verdict on T1: approve the 300-900 font range (+11 KB), the Final-Frame exception, the services push math and the email weight; change the About fade (text crossed the background's mid-grey at about 1:1, and `contain 0%` depended on About's height). Fixed: background over `cover 100svh` to `cover 150svh`, text and greys in `steps(1)` halfway. Minor note kept open: `70svh`, `260svh` and `50svh` are literals, not tokens.
- L11: the sticky header covered the sticky About heading's accent on the way up; the heading now sticks at header height plus `s`. The sticky-heading test was written after the fix, so it has no observed RED.
- L12: not in this branch: the voseo and badge copy live on `fix/site-copy-voseo` (uncommitted in the main checkout); the paler ghost heading, light display tier and services ordinals from the critique were not requested.
- L13: judge B verdict on 5f3d660: approve tiles in color, the stepped About fade and the layout fixes; change the header: (1) `:focus-within` pinned it after a mouse click, now `:has(:focus-visible)`; (2) focused controls could land under the returning header (WCAG 2.4.11), now `[id], :focus` get `scroll-margin-block-start` (root `scroll-padding` was tried and reverted: it shrinks every `view()` range and broke the services alignment by 36-126px); (3) the fallback now clamps the scroll offset at the bottom too. Evidence: `npm run verify` exit 0, full e2e 138 passed. The clicked-link test was written after the fix, so it has no observed RED.
- L14 (2026-12-08): "Me parece que hace falta más espacios para que se puedan apreciar bien las tranciciones entre secciones y nos se pierdan. Por ejemplo en la sección about me, se pierde muy rapido al hacer scroll y no da la oprtunidad de leer."
- L15: cause: the About fade started as About's top reached the screen's top, so the ground changed under the statement while it was read. Fix: About is read on ink; in motion it gets an ink margin of `50svh + xl` and fades over `exit -50svh` to `exit 0%`, before Proyectos shows. A 75svh margin was tried and left almost a screen of empty paper after the fade.
- L16 (2026-12-08): "Bien, ahora veo que en modo oscuro no se cambia de color en ninguna parte"
- L17: cause: with the theme switched on the page, Chromium kept the light-dark() values resolved when About's keyframes started, so in dark mode About stayed ink on an ink page and the fade went ink to ink. A reload fixed it, and the static inverse panels (hero, services) were not affected. Fix: register the four `--color-inverse-*` tokens with `@property` as `<color>`, so they compute to resolved colors and the running animation follows the theme. With the OS theme (no toggle), dark mode already mirrored the light one: paper curtain, About fades from paper to ink.
- L18 (2026-12-08): "Tene en cuenta que modo oscuro, más allá de ser colores invertidos, es para que sea calido a la vista durante la noche. veo que tenemos mucho blanco y contradice un poco el modo oscuro. creo que deberíamos girar a que todo empice y sea oscuro y luego con el escroll que se vuelva blanco (ya que se supone que ya no se va a ver)."
- L19: asked one question (sin blanco / blanco solo al salir / espejo); answer: "Sin blanco (Recommended)". Dark inverse tokens: bg `ink-800`, fg `paper`, muted `paper-300` (about 8.7:1 on ink-800), dim `ink-600`. The curtain portrait had a light filter for ink text on paper; at night it is now `grayscale(1) brightness(0.42) contrast(1.15)`, so paper text clears 4.5:1 over its lightest pixel.
- L20 (2026-12-08): "hay conflictos, los resuelvamos". `main` gained PR #131 (voseo); the only conflict was the badge keys in `src/i18n/es.ts`, dropped with the badge (merge `af14159`). The owner chose to leave the availability line off the site: "lo demajos fuera". PR title renamed to a Conventional Commit for commitlint, with the owner's "si".
- L21: CI found two more. (1) Lighthouse color-contrast on `/`: `.scroll-lit` read `var(--color-fg-muted)` inside its keyframes, and Chromium resolved it once to the page's muted grey, missing About's animated ink (registering the property did not help). `.scroll-lit` now dims with `opacity: 0.72`, 7:1 or more over every ground. (2) The header test asserted only that scrollY passed its start, which held even when the up wheel never scrolled; it now settles the anchor jump and requires the up scroll to happen.
