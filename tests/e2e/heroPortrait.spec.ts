import { expect, test } from '@playwright/test';

const BLOCKED_HOSTS =
	/kaspersky-labs\.com|googletagmanager\.com|google-analytics\.com/;

/**
 * An sRGB channel (0–1) in linear light.
 * @param channel - The gamma-encoded channel.
 * @returns The linear channel.
 */
const linear = (channel: number): number =>
	channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

/**
 * WCAG contrast ratio between two relative luminances.
 * @param a - One luminance.
 * @param b - The other.
 * @returns The ratio, 1 to 21.
 */
const contrast = (a: number, b: number): number =>
	(Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/**
 * Runs a gray value through a computed `filter`'s contrast and brightness
 * steps, in order, clamping like the browser does.
 * @param filter - The computed filter, e.g. `grayscale(1) brightness(0.42)`.
 * @param gray - The input gray, 0–1.
 * @returns The output gray, 0–1.
 */
const applyFilter = (filter: string, gray: number): number => {
	let value = gray;

	for (const [, name, amount] of filter.matchAll(
		/(contrast|brightness)\(([\d.]+)\)/g,
	)) {
		const scaled =
			name === 'contrast'
				? (value - 0.5) * Number(amount) + 0.5
				: value * Number(amount);

		value = Math.min(1, Math.max(0, scaled));
	}

	return value;
};

/**
 * The hero panel sets its text over the grayscale portrait, so the filter
 * bounds every pixel behind it: a pure black and a pure white pixel come out
 * as the darkest and lightest grays the text can land on.
 */
test.use({ colorScheme: 'dark' });

test('the dark panel text clears 4.5:1 over any part of the portrait', async ({
	page,
}) => {
	await page.route(BLOCKED_HOSTS, async (route) => route.abort());
	await page.goto('/');

	const { filter, rgb } = await page
		.locator('[inert] img')
		.evaluate((portrait) => {
			const canvas = document.createElement('canvas');
			const context = canvas.getContext('2d', {
				willReadFrequently: true,
			});

			if (!context) {
				throw new Error('No 2D canvas');
			}

			// The canvas resolves any CSS color (oklch included) to sRGB.
			context.fillStyle = getComputedStyle(
				portrait.parentElement ?? portrait,
			).color;
			context.fillRect(0, 0, 1, 1);

			return {
				filter: getComputedStyle(portrait).filter,
				rgb: [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)],
			};
		});

	const [red = 0, green = 0, blue = 0] = rgb.map((channel) =>
		linear(channel / 255),
	);
	const text = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
	const darkest = linear(applyFilter(filter, 0));
	const lightest = linear(applyFilter(filter, 1));

	expect(
		Math.min(contrast(text, darkest), contrast(text, lightest)),
	).toBeGreaterThanOrEqual(4.5);
});
