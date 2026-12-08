# Home: full curtain, services push, light email

Objective: bring four motion and type ideas from the reference template (https://canada-template.modulify.website/) into the home, in the site's own form.
Branch: `feature/home-curtain-services` (from `origin/main`, own worktree). Delivery: ask-on-risk. Test runner: Playwright e2e on the build + Vitest + `astro check`.

## Specs

- S1 Curtain: "En la web de referencia tenemos como pasa todo de un blanco a negro tipo cortina". The ink panel keeps opening past the split until it covers the whole hero; the name in the panel thins out once it is covered. Hand-off chosen by the user: "Fundido a papel (Recommended)": About starts on ink and fades to paper on scroll. Static and reduced-motion state stays the open split.
- S2 Badge: "el ciruclo que gira no me interesa (me parece que mete ruido)". Remove the rotating badge and its component, strings and docs.
- S3 Services: "La sección de "servicos" veo que cada icono empuja al siguiente y eso esta bueno." Wide screens with scroll-driven motion: an icon column that moves against the scroll, each icon pushing the next, with each icon level with its service. Otherwise the icon stays in its row.
- S4 Email: "tambien el correo tiene un font-weight fino y cuando se hace hover se ensancha." The contact address rests at a light weight and grows heavier on hover and focus.

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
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
