import { expect, type Page, test } from '@playwright/test';

import { es } from '../../src/i18n/es';

/**
 * Opens the home at a desktop size, fonts loaded.
 * @param page - The page.
 */
async function openWide(page: Page): Promise<void> {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');
	await page.evaluate(async () => document.fonts.ready);
}

/**
 * Scrolls so the element's top sits `fromBottom` pixels above the bottom edge
 * of the viewport, then waits for scroll-driven animations to catch up.
 * @param page - The page.
 * @param selector - The element to place.
 * @param fromBottom - Distance from the viewport's bottom edge, in pixels.
 */
async function placeTop(
	page: Page,
	selector: string,
	fromBottom: number,
): Promise<void> {
	await page.evaluate(
		async ([target, offset]) => {
			const element = document.querySelector(String(target));
			const top = (element?.getBoundingClientRect().top ?? 0) + scrollY;

			window.scrollTo({
				top: top - innerHeight + Number(offset),
				behavior: 'instant',
			});
			await new Promise(requestAnimationFrame);
			await new Promise(requestAnimationFrame);
		},
		[selector, fromBottom],
	);
}

test('each service title carries its place, unspoken', async ({ page }) => {
	await page.goto('/');

	const titles = page.locator('#servicios h3');

	await expect(titles).toHaveCount(es.services.items.length);

	// The number has no spoken text: each heading's name is its title alone.
	await Promise.all(
		es.services.items.map(async ({ title }) =>
			expect(
				page.getByRole('heading', {
					level: 3,
					name: title,
					exact: true,
				}),
			).toBeVisible(),
		),
	);
	expect(
		await titles.evaluateAll((elements) =>
			elements.map(
				(element) => getComputedStyle(element, '::before').content,
			),
		),
	).toStrictEqual(
		es.services.items.map(
			() => 'counter(service, decimal-leading-zero) / ""',
		),
	);
});

test('the stack band runs on its own and pauses from its checkbox', async ({
	page,
}) => {
	await openWide(page);

	const track = page.locator('#stack-heading ~ div > div').first();
	const shift = async (): Promise<string> =>
		track.evaluate((element) => getComputedStyle(element).translate);
	const pause = page.getByRole('checkbox', { name: es.stack.pause });

	// Scrolled by hand: an always-moving element never settles for Playwright's
	// actionability checks.
	await placeTop(page, '#stack-heading', 450);

	const before = await shift();

	await expect.poll(shift).not.toBe(before);

	// The label is the visible button; the box itself is visually hidden.
	await page.locator('label:has(input[type="checkbox"])').click();
	await expect(pause).toBeChecked();

	// Two readings 300ms apart, taken in the page: a running band moves
	// about 27px in that time.
	const [stopped, later] = await track.evaluate(async (element) => {
		const first = getComputedStyle(element).translate;

		await new Promise((resolve) => {
			setTimeout(resolve, 300);
		});

		return [first, getComputedStyle(element).translate];
	});

	expect(later).toBe(stopped);
});

test('the stack band stays still, with no pause, under reduced motion', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');

	await expect(
		page.getByRole('checkbox', { name: es.stack.pause }),
	).toBeHidden();
	expect(
		await page
			.locator('#stack-heading ~ div > div')
			.first()
			.evaluate((element) => getComputedStyle(element).animationName),
	).toBe('none');
});
