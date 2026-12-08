/**
 * Hides the header while the page scrolls down and brings it back on the way
 * up, where CSS scroll-state queries can't (src/components/Header). Negative
 * overscroll at the top counts as the top.
 * @param header - The site header.
 */
export function initHeaderHide(header: HTMLElement): void {
	if (CSS.supports('container-type', 'scroll-state')) {
		return;
	}

	// Read once: hiding starts only past the header's own height, so it
	// doesn't flicker at the top.
	const threshold = header.offsetHeight;
	let lastY = Math.max(0, scrollY);

	addEventListener(
		'scroll',
		() => {
			const y = Math.max(0, scrollY);

			if (y === lastY) {
				return;
			}

			header.toggleAttribute('data-hidden', y > lastY && y > threshold);
			lastY = y;
		},
		{ passive: true },
	);
}
