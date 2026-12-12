# Home motion from the reference template

Objective: bring five motion and layout details from the reference template to
the home. Branch `feat/home-motion`, one PR. Runner: vitest + playwright.

## Specs

- S1 Projects: "en la sección "my work" las imagenes se deslizan de arriba hacia
  abajo cuando se llega a esa zona". L3: "en la web de referncia tiene cierta
  curva de tranformación que hace que la "bajada" sea más suave, aparte bajan
  todos al mismo tiempo cuando se llega a la sección o por los menos los
  elemenos visibles y mantienen su posición una vez terminada la sección, si se
  vuelve no vuelven a subir y bajar." Decision: a one-shot, time-based curtain
  with a soft in-out curve, played when each tile enters the viewport; tiles
  entering together play together; it never replays.
- S2 Stack: "las tecnologías que se mueven de forma horizontal con el scroll,
  funciona más como un banner". Decision: "Banner + botón pausa": an endless
  banner with a pause/play button (WCAG 2.2.2); static for reduced motion.
- S3 Services: "números que están junto con el titulo". Decision: "01, 02, 03,
  04", muted, left of each title.
- S4 Cursor: "el cursor es un punto gris con un borde grande gris más claro,
  podemos copiar y mejorar eso". L3: "el cursor entero me gustaría que sea un
  punto gris como en la web de referencia." Decision: a grey dot replaces the
  system arrow, a large lighter ring trails it and grows over links; mouse
  only, never on touch, with reduced motion or in forced colors.
- S5 Contact: "en "Hablemos" … las letras salen de abajo hacia arriba como si la
  estuviesen levantando". L3: "en la sección de "Hablemos" no veo la
  animación." Decision: letter by letter, once, when the section enters view.
- S6 Hero: "el hero en la web de refencia se ve como todo sale de frente y luego
  se acomoda hacia atras más que nada el texto grande principal luego los
  subtitulos Hacen como un efecto castacada muy lindo siempre cuidando la curva
  de animación/transición." Load intro (L5): name, statement and address each
  stand up off their baseline in 3D (rotateX -90deg, 60% low, fading in),
  800ms, at 0 / 300 / 450ms.
- S7 Project titles (L5): the same 3D lift on each tile's title once its
  screenshot uncovers, 300ms in, plus 50ms per tile seen in the same glance.
- S8 Review fixes (L5): frame-rate independent ring lerp; cursor fade at
  160ms; scale transition on the ring only; contact lift from -90deg.

## Tasks

- T1 S1 inline: one-shot curtain reveal on ProjectTile. Done (L4).
- T2 S3 inline: service numbers. Done.
- T3 S2 inline: banner + pause button. Done.
- T4 S4 inline: grey dot + trailing ring cursor. Done (L4).
- T5 S5 inline: letter-by-letter contact lift. Done (L4).
- T6 S6 inline: hero load intro. Reopened L5; done (L5).
- T7 S7 inline: project title lift. Done (L5).
- T8 S8 inline: review fixes. Done (L5).

## Log

- L1 2026-12-08: the five requests above, each quoted in its spec.
- L2 2026-12-08: all five built, uncommitted. verify (132 unit), build and
  e2e (168, incl. tests/e2e/templateMotion.spec.ts) pass. Next: commit + PR,
  on the user's word.
- L3 2026-12-08: user feedback, quoted in S1, S4, S5 and S6. Cause for S5:
  the scroll-linked lift finishes before the eye gets there, and a jump to
  #contacto skips it. One-shot entrances (IntersectionObserver) replace the
  scroll-linked ones for S1 and S5.
- L4 2026-12-08: user: "acordate que tenes skills para las animaciones como
  improve-animations", then "review-animations find-animation-opportunities
  animation-performance". Applied their rules: strong in-out curve
  cubic-bezier(0.77, 0, 0.175, 1); 160ms plain ease for the ring's hover
  growth; hero copy at 400ms/480ms after the name; press feedback on the pause
  button; tile hover zoom only on real hover; the ring snaps onto the dot when
  it settles. Build minifier folded calc(var(--i, 0) * 70ms) to calc(0s), so
  the stagger uses var(--i) with no fallback. verify (134 unit), build and e2e
  (172) pass. review-animations is user-invoked only. Next: commit + PR, on the
  user's word.
- L5 2026-12-08: user shared an inventory of the reference's motion (GSAP +
  ScrollTrigger): the hero, project titles and footer use a 3D perspective
  reveal, not a zoom. Asked "¿Cambio la entrada del hero por ese giro 3D en
  cascada y lo sumo a los títulos de proyectos, junto con los cuatro
  ajustes…?"; user: "Si a todo." Shared tokens --duration-lift and
  --lift-from; reveal.ts sets --order per batch. Two e2e checks (target size,
  line spacing) now measure after entrances finish. verify (134 unit), build
  and e2e (174) pass. Next: commit + PR, on the user's word.
