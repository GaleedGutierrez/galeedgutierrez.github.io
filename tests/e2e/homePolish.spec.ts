import { expect, type Page, test } from '@playwright/test';

/**
 * Scrolls instantly and waits for scroll-linked styles to catch up.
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
 * The lightness of a computed OKLab or OKLCH color, its first channel.
 * @param color - The computed color.
 * @returns The lightness, from 0 to 1.
 */
const lightness = (color: string): number =>
	Number(/\(([\d.]+)/v.exec(color)?.[1]);

test('the project screenshots are in color once they are on screen', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');

	const image = page.locator('#proyectos li img').first();

	await scrollTo(
		page,
		await image.evaluate((element) => {
			const box = element.getBoundingClientRect();

			return box.top + scrollY + box.height / 2 - innerHeight / 2;
		}),
	);

	// No grey left once the entrance ends: `none`, or the animation's end
	// value `grayscale(0)`.
	await expect
		.poll(async () =>
			image.evaluate((element) => getComputedStyle(element).filter),
		)
		.toMatch(/^(?:none|grayscale\(0\))$/v);
});

for (const width of [1024, 1440] as const) {
	test(`every study ends its school and years at the row's end at ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto('/');
		await page.evaluate(async () => document.fonts.ready);

		const gaps = await page.locator('#sobre-mi li').evaluateAll((rows) =>
			rows.map((row) => {
				const meta = row.lastElementChild;
				const range = document.createRange();

				range.selectNodeContents(meta ?? row);

				const lines = [...range.getClientRects()];
				const textEnd = Math.max(...lines.map(({ right }) => right));

				return Math.round(row.getBoundingClientRect().right - textEnd);
			}),
		);

		expect(gaps.every((gap) => Math.abs(gap) <= 2)).toBe(true);
	});
}

test('the ghost Proyectos heading does not stick on phones', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/');

	expect(
		await page
			.locator('#proyectos-heading')
			.evaluate((heading) => getComputedStyle(heading).position),
	).toBe('static');
});

/**
 * Waits until the page stops scrolling (the anchor jump and wheel scrolls
 * are smooth), so the next scroll sets the last direction.
 * @param page - The page.
 * @returns The settled scroll offset.
 */
async function settle(page: Page): Promise<number> {
	let lastY = -1;

	await expect
		.poll(async () => {
			const y = await page.evaluate(() => scrollY);
			const isSettled = y === lastY;

			lastY = y;

			return isSettled;
		})
		.toBe(true);

	return lastY;
}

test('the header hides while scrolling down and returns on the way up', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/#proyectos');

	const header = page.locator('body > header');
	// Its fade below included: hidden, none of it stays on screen.
	const bottom = async (): Promise<number> =>
		header.evaluate(
			(element) =>
				element.getBoundingClientRect().bottom +
				Number(
					getComputedStyle(element, '::after').height.replace(
						'px',
						'',
					),
				),
		);
	const top = async (): Promise<number> =>
		header.evaluate((element) => element.getBoundingClientRect().top);

	await settle(page);
	// Over the content, not the header, like a reader's pointer.
	await page.mouse.move(720, 600);
	await page.mouse.wheel(0, 600);

	await expect.poll(bottom).toBeLessThanOrEqual(0);

	const lowest = await settle(page);

	// A slow runner can drop a wheel event: scroll up until it registers.
	await expect(async () => {
		await page.mouse.wheel(0, -200);
		await expect
			.poll(async () => page.evaluate(() => scrollY), { timeout: 1000 })
			.toBeLessThan(lowest);
	}).toPass();
	await expect.poll(top).toBe(0);
});

test('the header fades into the page instead of ending in a straight edge', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');

	const { ground, height, color, blur } = await page
		.locator('body > header')
		.evaluate((element) => {
			const layer = (pseudo: string): Record<string, string> => {
				const style = getComputedStyle(element, pseudo);

				return {
					top: style.top,
					height: style.height,
					mask: style.maskImage,
					backdrop: style.backdropFilter,
				};
			};

			return {
				ground: getComputedStyle(element).backgroundColor,
				height: `${element.getBoundingClientRect().height}px`,
				color: layer('::after'),
				blur: layer('::before'),
			};
		});

	// Solid behind the links. Below, a band of the same ground runs out to
	// nothing along an eased curve, so there is no kink where the fade starts
	// or ends.
	expect(ground).not.toBe('rgba(0, 0, 0, 0)');
	expect(color.top).toBe(height);
	expect(Number(color.height?.replace('px', ''))).toBeGreaterThan(0);
	expect(color.mask).toMatch(/^linear-gradient\(/v);
	expect(color.mask).toMatch(/rgba\(0, 0, 0, 0\)\)$/v);
	// An eased curve needs more stops than its two ends.
	expect(color.mask?.split('(').length).toBeGreaterThan(8);
	// No blur of what scrolls under: some engines smear it dark at the
	// screen's top edge as the header slides past it.
	expect(blur.backdrop).toBe('none');
});

test('the sticky About heading stays clear of the header', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');

	const heading = page.locator('#sobre-mi-heading');

	const target = await heading.evaluate((element) => {
		const about = element.closest('section')?.getBoundingClientRect();

		return (about?.bottom ?? 0) + scrollY - innerHeight * 1.5;
	});

	// Past it, then back up: the header comes back over the heading.
	await scrollTo(page, target + 200);
	await scrollTo(page, target);
	await expect
		.poll(async () =>
			page
				.locator('body > header')
				.evaluate((element) => element.getBoundingClientRect().top),
		)
		.toBe(0);
	// Measured at rest, once its entrance has played.
	await expect
		.poll(async () =>
			heading.evaluate((element) =>
				element
					.getAnimations()
					.every(({ playState }) => playState === 'finished'),
			),
		)
		.toBe(true);

	// Clear of the header's fade too, not only its solid ground.
	const [headerBottom, headingTop] = await Promise.all([
		page
			.locator('body > header')
			.evaluate(
				(element) =>
					element.getBoundingClientRect().bottom +
					Number(
						getComputedStyle(element, '::after').height.replace(
							'px',
							'',
						),
					),
			),
		heading.evaluate((element) => element.getBoundingClientRect().top),
	]);

	expect(headingTop).toBeGreaterThanOrEqual(headerBottom);
});

test('a clicked header link does not pin the header', async ({
	page,
	isMobile,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');
	await page
		.locator('body > header')
		.getByRole('link', { name: 'Servicios' })
		.click();

	await expect
		.poll(async () => page.evaluate(() => scrollY))
		.toBeGreaterThan(900);

	await page.mouse.move(720, 600);
	await page.mouse.wheel(0, isMobile ? 400 : 600);

	await expect
		.poll(async () =>
			page
				.locator('body > header')
				.evaluate((element) => element.getBoundingClientRect().bottom),
		)
		.toBeLessThanOrEqual(0);
});

for (const section of ['#sobre-mi', '#servicios'] as const) {
	test(`selected text in ${section} stands out from its ground`, async ({
		page,
	}) => {
		await page.emulateMedia({ colorScheme: 'light' });
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.goto('/');

		const text = page.locator(`${section} p`).first();

		await scrollTo(
			page,
			await text.evaluate((element) => {
				const box = element.getBoundingClientRect();

				return box.top + scrollY + box.height / 2 - innerHeight / 2;
			}),
		);

		const colors = await text.evaluate((element) => {
			let node: Element | null = element;
			let background = 'rgba(0, 0, 0, 0)';

			while (node && background === 'rgba(0, 0, 0, 0)') {
				background = getComputedStyle(node).backgroundColor;
				node = node.parentElement;
			}

			return {
				background,
				selection: getComputedStyle(element, '::selection')
					.backgroundColor,
			};
		});
		const ground = lightness(colors.background);
		const highlight = lightness(colors.selection);

		expect(Math.abs(ground - highlight)).toBeGreaterThan(0.2);
	});
}
