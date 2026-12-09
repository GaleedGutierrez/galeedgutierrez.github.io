// Entrances wait for motion to be welcome; otherwise everything rests in its
// final place.
const QUERY = '(prefers-reduced-motion: no-preference)';
// An entrance starts once its element is this far above the viewport's
// bottom edge, so it plays where the eye already is.
const ROOT_MARGIN = '0px 0px -15% 0px';

/**
 * Plays each `[data-reveal]` entrance once: the first time the element comes
 * into view it gets `data-revealed`, and its CSS animation runs. Scrolling
 * back never replays it. Elements that come into view together get
 * `--order`, their place in that group, and the children of a
 * `[data-stagger]` get `--i`, their place in line, for a cascade.
 *
 * The hidden state hangs on `data-reveal-ready` on the root, set here: if
 * this script never runs, nothing is hidden.
 */
export function initReveal(): void {
	if (!matchMedia(QUERY).matches) {
		return;
	}

	for (const group of document.querySelectorAll('[data-stagger]')) {
		for (const [index, child] of [...group.children].entries()) {
			if (child instanceof HTMLElement) {
				child.style.setProperty('--i', String(index));
			}
		}
	}

	const observer = new IntersectionObserver(
		(entries) => {
			let order = 0;

			for (const { isIntersecting, target } of entries) {
				if (!isIntersecting || !(target instanceof HTMLElement)) {
					continue;
				}

				target.style.setProperty('--order', String(order));
				order += 1;
				target.toggleAttribute('data-revealed', true);
				observer.unobserve(target);
			}
		},
		{ rootMargin: ROOT_MARGIN },
	);

	for (const target of document.querySelectorAll('[data-reveal]')) {
		observer.observe(target);
	}

	document.documentElement.toggleAttribute('data-reveal-ready', true);
}
