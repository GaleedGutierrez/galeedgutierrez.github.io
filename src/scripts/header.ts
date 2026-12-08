/**
 * Hides the header while the page scrolls down and brings it back on the way
 * up, where CSS scroll-state queries can't (src/components/Header). The
 * offset is clamped to the scroll range, so rubber-band overscroll at the top
 * or the bottom never reads as a change of direction.
 * @param header - The site header.
 */
export function initHeaderHide(header: HTMLElement): void {
	if (CSS.supports('container-type', 'scroll-state')) {
		return;
	}

	const root = document.documentElement;
	// Read once: hiding starts only past the header's own height, so it
	// doesn't flicker at the top.
	const threshold = header.offsetHeight;
	let maxY = 0;
	let lastY = Math.max(0, scrollY);

	// shortcut: the range is re-read when the page resizes, not when only the
	// window height changes; add a resize listener if that ever matters.
	new ResizeObserver(() => {
		maxY = root.scrollHeight - root.clientHeight;
	}).observe(root);

	addEventListener(
		'scroll',
		() => {
			const y = Math.min(Math.max(0, scrollY), maxY);

			if (y === lastY) {
				return;
			}

			header.toggleAttribute('data-hidden', y > lastY && y > threshold);
			lastY = y;
		},
		{ passive: true },
	);
}
