// Only a precise pointer that hovers gets the dot, and only when motion is
// welcome and colors are the site's own: on touch it would sit where the last
// tap was, and forced colors could paint it out.
const QUERY =
	'(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)';
// Share of the remaining distance the ring covers in a 60Hz frame: it trails
// the dot without feeling stuck to it.
const EASE = 0.15;
// A 60Hz frame in milliseconds. Each frame's share is scaled to the time that
// really passed, so the ring trails the same on a 120Hz screen.
const FRAME = 1000 / 60;
// Below this distance in pixels the ring snaps onto the dot, and the loop
// stops until the mouse moves again.
const REST = 0.1;
// What the ring grows over: things that act when clicked.
const INTERACTIVE = 'a, button, label, summary, input, select, textarea';
// What it grows further over, showing an arrow: links into a project.
const ARROW = '[data-cursor-arrow]';

/**
 * Turns the mouse pointer into a grey dot with a trailing ring that grows over
 * links and controls, and over `[data-cursor-arrow]` links into a disc with
 * an arrow (src/components/Cursor). The system arrow hides only
 * once the dot is on screen: `data-cursor-on` on the root.
 * @param cursor - The decorative cursor, holding the dot and the ring.
 */
export function initCursor(cursor: HTMLElement): void {
	const dot = cursor.querySelector<HTMLElement>('[data-cursor-dot]');
	const ring = cursor.querySelector<HTMLElement>('[data-cursor-ring]');

	if (!dot || !ring || !matchMedia(QUERY).matches) {
		return;
	}

	let targetX = 0;
	let targetY = 0;
	let x = 0;
	let y = 0;
	let frame = 0;
	let last = 0;

	const step = (time: number): void => {
		const elapsed = last === 0 ? FRAME : time - last;
		const share = 1 - (1 - EASE) ** (elapsed / FRAME);

		x += (targetX - x) * share;
		y += (targetY - y) * share;

		const isSettled = Math.abs(targetX - x) + Math.abs(targetY - y) <= REST;

		// Settled, the ring lands exactly on the dot instead of a hair off.
		if (isSettled) {
			x = targetX;
			y = targetY;
		}

		ring.style.translate = `${x}px ${y}px`;
		frame = isSettled ? 0 : requestAnimationFrame(step);
		last = isSettled ? 0 : time;
	};

	addEventListener(
		'pointermove',
		(event) => {
			if (event.pointerType !== 'mouse') {
				return;
			}

			targetX = event.clientX;
			targetY = event.clientY;
			dot.style.translate = `${targetX}px ${targetY}px`;

			if (cursor.dataset.visible === undefined) {
				// The first move places the ring on the dot instead of
				// sliding it in from the corner.
				x = targetX;
				y = targetY;
				ring.style.translate = `${x}px ${y}px`;
				cursor.toggleAttribute('data-visible', true);
				document.documentElement.toggleAttribute(
					'data-cursor-on',
					true,
				);
			}

			const target =
				event.target instanceof Element ? event.target : undefined;

			cursor.toggleAttribute(
				'data-active',
				target?.closest(INTERACTIVE) !== null,
			);
			cursor.toggleAttribute(
				'data-arrow',
				target?.closest(ARROW) !== null,
			);
			frame ||= requestAnimationFrame(step);
		},
		{ passive: true },
	);

	document.documentElement.addEventListener('pointerleave', () => {
		cursor.toggleAttribute('data-visible', false);
	});
}
