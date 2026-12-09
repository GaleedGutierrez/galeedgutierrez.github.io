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

/**
 * The statement the ink panel shows, as painted.
 * @param page - The page.
 * @returns The panel statement's rendered text.
 */
async function panelStatement(page: Page): Promise<string> {
	return page
		.locator('section:has(#hero-name) [inert] p')
		.nth(1)
		.evaluate((element) =>
			[...element.children]
				.filter((child) => getComputedStyle(child).display !== 'none')
				.map((child) => child.textContent)
				.join(' '),
		);
}

test('under the ink panel the statement gives way to the role', async ({
	page,
}) => {
	await page.goto('/');

	expect(await panelStatement(page)).toBe(es.hero.role);
	// The real statement stays the one read aloud.
	await expect(page.locator('#hero-name ~ div p')).toHaveText(
		es.hero.statement,
	);
});

test('without motion the split keeps the statement in the panel', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');

	expect(await panelStatement(page)).toBe(es.hero.statement);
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

test('on a phone, each service icon drifts down with the scroll and stays', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/');

	const row = page.locator('#servicios li').first();
	// Where the icon sits in its row with the row's middle at a given share
	// of the screen's height, from the top.
	const drift = async (share: number): Promise<number> => {
		await scrollTo(
			page,
			await row.evaluate((element, at) => {
				const box = element.getBoundingClientRect();

				return box.top + scrollY + box.height / 2 - innerHeight * at;
			}, share),
		);

		return row.evaluate((element) => {
			const icon = element.querySelector('svg');

			return (
				(icon?.getBoundingClientRect().top ?? 0) -
				element.getBoundingClientRect().top
			);
		});
	};

	const before = await drift(1.5);
	const landed = await drift(0.5);

	// Scrolling down, it travels far enough to see, and lands by the time
	// its service reaches mid-screen.
	expect(landed).toBeGreaterThan(before + 60);
	expect(await drift(0.2)).toBeCloseTo(landed, 0);

	// Scrolling back up, it stays where it landed: no running in reverse.
	expect(await drift(1.5)).toBeCloseTo(landed, 0);

	// Landed, it keeps clear air above the title.
	const gap = await row.evaluate((element) => {
		const icon = element.querySelector('svg')?.getBoundingClientRect();
		const title = element.querySelector('h3')?.getBoundingClientRect();

		return (title?.top ?? 0) - (icon?.bottom ?? 0);
	});

	expect(gap).toBeGreaterThanOrEqual(24);
});

test('without motion, the service icons stay put', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/');

	expect(
		await page
			.locator('#servicios li svg')
			.first()
			.evaluate((icon) => getComputedStyle(icon).translate),
	).toBe('none');
});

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
