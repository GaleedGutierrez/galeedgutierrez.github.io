import { expect, test } from '@playwright/test';

/**
 * Column ranges with ink (dark pixels) in a PNG of the hero name: one range
 * per letter.
 */
async function inkRuns(png: string): Promise<[number, number][]> {
	const image = new Image();

	image.src = `data:image/png;base64,${png}`;
	await image.decode();

	const canvas = document.createElement('canvas');

	canvas.width = image.width;
	canvas.height = image.height;

	const context = canvas.getContext('2d');

	if (!context) {
		throw new Error('No 2D canvas');
	}

	context.drawImage(image, 0, 0);

	const { data } = context.getImageData(0, 0, image.width, image.height);
	const runs: [number, number][] = [];

	for (let x = 0; x < image.width; x++) {
		let isInk = false;

		for (let y = 0; !isInk && y < image.height; y++) {
			isInk = (data[(y * image.width + x) * 4] ?? 255) < 100;
		}

		const last = runs.at(-1);

		if (isInk && last?.[1] === x - 1) {
			last[1] = x;
		} else if (isInk) {
			runs.push([x, x]);
		}
	}

	return runs;
}

for (const width of [768, 1024, 1440, 1920, 2560] as const) {
	test(`the hero panel splits GALEED between the L and the E at ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.goto('/');
		await page.evaluate(async () => document.fonts.ready);

		// The panel's left edge in the static, fully open state.
		const split = await page
			.locator('[inert] img')
			.evaluate((portrait) => portrait.getBoundingClientRect().left);

		// The letters' ink, read from the name with the panel hidden.
		await page.addStyleTag({ content: '[inert] { visibility: hidden; }' });

		const name = await page.locator('#hero-name').boundingBox();
		const shot = await page.screenshot({
			clip: { x: 0, y: name?.y ?? 0, width, height: name?.height ?? 0 },
			scale: 'css',
		});
		const letters = await page.evaluate(inkRuns, shot.toString('base64'));

		expect(letters).toHaveLength(6);

		const galEnd = letters[2]?.[1] ?? 0;
		const eedStart = letters[3]?.[0] ?? 0;

		expect(split).toBeGreaterThan(galEnd);
		expect(split).toBeLessThan(eedStart);
	});
}

test('the open panel reaches the top once the header has scrolled away', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');

	// The last frame of the sticky stage: the panel is fully open.
	const portrait = page.locator('[inert] img');

	await portrait.evaluate(async (image) => {
		const bottom =
			image.closest('section')?.getBoundingClientRect().bottom ?? 0;

		window.scrollTo({
			top: bottom - window.innerHeight - 1,
			behavior: 'instant',
		});

		// Scroll-driven animations update on the next frames.
		await new Promise(requestAnimationFrame);
		await new Promise(requestAnimationFrame);
	});

	const top = await portrait.evaluate(
		(image) => image.getBoundingClientRect().top,
	);

	expect(top).toBeLessThanOrEqual(1);
});
