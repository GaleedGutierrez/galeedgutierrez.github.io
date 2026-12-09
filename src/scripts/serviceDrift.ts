// Narrower screens in motion only: wide screens move a column of icons
// instead (src/sections/Services).
const QUERY = '(prefers-reduced-motion: no-preference) and (width < 64em)';

/**
 * Moves each service icon down through its row as the page scrolls down, and
 * never back up. An icon starts as its row's top edge comes into view and
 * lands as the row's middle reaches mid-screen; scrolling up leaves it where
 * it got to. The progress, 0 to 1, goes to `--drift` on the icon itself, so
 * the style change stays on that element, and CSS turns it into distance.
 * Without this script, `--drift` stays at its CSS default of 1: landed.
 * @param icons - One icon per service, each inside its row.
 */
export function initServiceDrift(icons: readonly HTMLElement[]): void {
	if (!matchMedia(QUERY).matches) {
		return;
	}

	// Below any progress, so the first pass writes every icon's start.
	const reached = new Map(icons.map((icon) => [icon, -1]));
	let frame = 0;

	const update = (): void => {
		frame = 0;

		for (const [icon, done] of reached) {
			const box = (icon.closest('li') ?? icon).getBoundingClientRect();
			const progress = Math.min(
				1,
				Math.max(
					0,
					(innerHeight - box.top) /
						(innerHeight / 2 + box.height / 2),
				),
			);

			if (progress > done) {
				reached.set(icon, progress);
				icon.style.setProperty('--drift', String(progress));
			}

			if (progress === 1) {
				reached.delete(icon);
			}
		}

		if (reached.size === 0) {
			removeEventListener('scroll', schedule);
		}
	};

	function schedule(): void {
		if (frame === 0) {
			frame = requestAnimationFrame(update);
		}
	}

	update();
	addEventListener('scroll', schedule, { passive: true });
}
