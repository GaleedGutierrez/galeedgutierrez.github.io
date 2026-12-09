import { expect, type Page, test } from '@playwright/test';

import { es } from '../../src/i18n/es';

/**
 * Scrolls instantly and waits for the scroll-driven animations to catch up.
 * @param page - The page.
 * @param top - The scroll offset, in CSS pixels.
 */
async function scrollTo(page: Page, top: number): Promise<void> {
	await page.evaluate(async (y) => {
		window.scrollTo({ top: y, behavior: 'instant' });
		await new Promise(requestAnimationFrame);
		await new Promise(requestAnimationFrame);
	}, top);
}

/**
 * The scroll offset of the hero stage's last pinned frame.
 * @param page - The page.
 * @returns The offset, in CSS pixels.
 */
async function heroEnd(page: Page): Promise<number> {
	return page.locator('#hero-name').evaluate((name) => {
		const hero = name.closest('section');
		const bottom = (hero?.getBoundingClientRect().bottom ?? 0) + scrollY;

		return bottom - innerHeight - 1;
	});
}

/**
 * A background as one painted sRGB pixel, so colors that compute in different
 * spaces (an animated oklab against a token's oklch) compare equal.
 * @param page - The page.
 * @param source - A selector whose background to read, or a CSS color.
 * @returns The pixel's RGBA channels, comma-separated.
 */
async function painted(page: Page, source: string): Promise<string> {
	return page.evaluate((value) => {
		const probe = document.createElement('div');

		probe.style.backgroundColor = value.startsWith('#')
			? getComputedStyle(document.querySelector(value) ?? probe)
					.backgroundColor
			: value;
		document.body.append(probe);

		const canvas = document.createElement('canvas').getContext('2d');

		if (canvas !== null) {
			canvas.fillStyle = getComputedStyle(probe).backgroundColor;
			canvas.fillRect(0, 0, 1, 1);
		}

		probe.remove();

		return canvas?.getImageData(0, 0, 1, 1).data.join(',') ?? '';
	}, source);
}

/**
 * Opens the home at a wide viewport, where the whole choreography runs.
 * @param page - The page.
 */
async function openWide(page: Page): Promise<void> {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');
	await page.evaluate(async () => document.fonts.ready);
}

test('the ink panel covers the whole hero and the name thins out', async ({
	page,
}) => {
	await openWide(page);
	await scrollTo(page, await heroEnd(page));

	const panel = page.locator('section:has(#hero-name) [inert]');
	// Every inset is zero, however the browser spells it.
	const insets = await panel.evaluate((element) =>
		getComputedStyle(element)
			.clipPath.matchAll(/[\d.]+/gv)
			.map(Number)
			.toArray(),
	);

	expect(insets.every((inset) => inset === 0)).toBe(true);
	expect(
		await panel
			.locator('p')
			.first()
			.evaluate((name) => getComputedStyle(name).fontWeight),
	).toBe('300');
});

test('the name thins out as the ink panel sweeps, not after it', async ({
	page,
}) => {
	await page.goto('/');
	await page.evaluate(async () => document.fonts.ready);
	// About halfway through the panel's sweep.
	await scrollTo(page, (await heroEnd(page)) * 0.4);

	const weightOf = async (selector: string): Promise<number> =>
		Number(
			await page
				.locator(selector)
				.first()
				.evaluate((name) => getComputedStyle(name).fontWeight),
		);
	const panelWeight = await weightOf('section:has(#hero-name) [inert] p');

	expect(panelWeight).toBeLessThan(await weightOf('#hero-name'));
	expect(panelWeight).toBeGreaterThan(300);
});

test('on a phone the ink panel rises from the bottom edge in one sweep', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/');
	// A fifth of the pinned scroll, before the panel reaches the split.
	await scrollTo(page, (await heroEnd(page)) * 0.2);

	const [top = 0, right = top, , left = right] = await page
		.locator('section:has(#hero-name) [inert]')
		.evaluate((element) =>
			getComputedStyle(element)
				.clipPath.matchAll(/[\d.]+/gv)
				.map(Number)
				.toArray(),
		);

	// Full width already, its top edge still below the split (58%).
	expect(left).toBe(0);
	expect(top).toBeGreaterThan(58);
});

test('about stays on the ink while it is read, then fades to paper', async ({
	page,
}) => {
	await openWide(page);

	const about = page.locator('#sobre-mi');
	const ink = await painted(page, 'var(--color-inverse-bg)');

	await scrollTo(page, await heroEnd(page));

	expect(await painted(page, '#sobre-mi')).toBe(ink);

	// The last education row just fully on screen: still being read.
	await scrollTo(
		page,
		await about
			.locator('li')
			.last()
			.evaluate(
				(row) =>
					row.getBoundingClientRect().bottom + scrollY - innerHeight,
			),
	);

	expect(await painted(page, '#sobre-mi')).toBe(ink);

	// Paper by the time Proyectos comes up from the bottom edge.
	await scrollTo(
		page,
		await about.evaluate(
			(section) =>
				section.getBoundingClientRect().bottom + scrollY - innerHeight,
		),
	);

	expect(await painted(page, '#sobre-mi')).toBe(
		await painted(page, 'var(--color-bg)'),
	);
});

test('about follows a theme switched on the page', async ({ page }) => {
	await openWide(page);
	await page.locator('[data-theme-toggle]').first().click();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	await scrollTo(page, await heroEnd(page));

	expect(await painted(page, '#sobre-mi')).toBe(
		await painted(page, 'var(--color-inverse-bg)'),
	);
});

test('the dark theme keeps the inverse surfaces dark', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await openWide(page);
	await scrollTo(page, await heroEnd(page));

	// No paper at night: the curtain, About's start and the services band
	// stay a raised dark, every channel well under mid-grey.
	const surfaces = await Promise.all(
		['section:has(#hero-name) [inert]', '#sobre-mi', '#servicios'].map(
			async (selector) =>
				page
					.locator(selector)
					.first()
					.evaluate(
						(element) => getComputedStyle(element).backgroundColor,
					),
		),
	);
	const channels = await Promise.all(
		surfaces.map(async (color) => painted(page, color)),
	);

	const brightest = Math.max(
		...channels.flatMap((rgba) => rgba.split(',').slice(0, 3).map(Number)),
	);

	expect(brightest).toBeLessThan(64);
});

/**
 * The WCAG relative luminance of a painted sRGB pixel.
 * @param rgba - The pixel, as `painted` returns it.
 * @returns The luminance, 0 to 1.
 */
function luminance(rgba: string): number {
	const [red = 0, green = 0, blue = 0] = rgba
		.split(',')
		.slice(0, 3)
		.map((channel) => {
			const value = Number(channel) / 255;

			return value <= 0.04045
				? value / 12.92
				: ((value + 0.055) / 1.055) ** 2.4;
		});

	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/**
 * WCAG contrast between two painted sRGB pixels.
 * @param a - One pixel, as `painted` returns it.
 * @param b - The other.
 * @returns The ratio, 1 to 21.
 */
function contrast(a: string, b: string): number {
	const [light = 0, dark = 0] = [luminance(a), luminance(b)].toSorted(
		(x, y) => y - x,
	);

	return (light + 0.05) / (dark + 0.05);
}

for (const colorScheme of ['light', 'dark'] as const) {
	test(`about's dim text clears 7:1 in its start state, ${colorScheme} theme`, async ({
		page,
	}) => {
		// What Lighthouse audits: the page at the top, with motion on, where
		// scroll-lit text sits in its start state over About's ink.
		await page.emulateMedia({ colorScheme });
		await openWide(page);

		const ground = await painted(page, '#sobre-mi');
		// Each line's start color, faded by its opacity over About's ground.
		const starts = await page
			.locator('#sobre-mi .scroll-lit')
			.evaluateAll((lines) =>
				lines.map((line) => {
					const style = getComputedStyle(line);

					return {
						color: style.color,
						opacity: Number(style.opacity),
					};
				}),
			);
		const ratios = await Promise.all(
			starts.map(async ({ color, opacity }) => {
				const pixel = await painted(page, color);
				const [red = 0, green = 0, blue = 0] = pixel
					.split(',')
					.map(Number);
				const [underRed = 0, underGreen = 0, underBlue = 0] = ground
					.split(',')
					.map(Number);
				const mix = (top: number, bottom: number): number =>
					Math.round(top * opacity + bottom * (1 - opacity));
				const seen = [
					mix(red, underRed),
					mix(green, underGreen),
					mix(blue, underBlue),
				].join(',');

				return contrast(seen, ground);
			}),
		);

		expect(Math.min(...ratios)).toBeGreaterThanOrEqual(7);
	});
}

for (const [index, { title }] of es.services.items.entries()) {
	test(`the ${title} icon meets its service at mid-screen`, async ({
		page,
	}) => {
		await openWide(page);

		const row = page.locator('#servicios li').nth(index);

		await scrollTo(
			page,
			await row.evaluate((element) => {
				const box = element.getBoundingClientRect();

				return box.top + scrollY + box.height / 2 - innerHeight / 2;
			}),
		);

		const offset = await page
			.locator(`#servicios [data-icon-for="${String(index)}"]`)
			.evaluate((icon) => {
				const box = icon.getBoundingClientRect();

				return box.top + box.height / 2 - innerHeight / 2;
			});

		expect(Math.abs(offset)).toBeLessThan(24);
	});
}

test('the hero has no rotating badge', async ({ page }) => {
	await page.goto('/');

	await expect(page.locator('section:has(#hero-name) textPath')).toHaveCount(
		0,
	);
});

test('the contact address thickens on hover', async ({ page }) => {
	await openWide(page);

	const address = page.locator('#contacto a[href^="mailto:"] > span');
	const weight = async (): Promise<string> =>
		address.evaluate((element) => getComputedStyle(element).fontWeight);

	expect(await weight()).toBe('300');

	await address.hover();

	await expect.poll(weight).toBe('600');
});
