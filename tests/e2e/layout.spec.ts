import { expect, type Page, test } from '@playwright/test';

const BLOCKED_HOSTS =
	/kaspersky-labs\.com|googletagmanager\.com|google-analytics\.com/;

/** Desktop widths where the split layouts are side by side. */
const WIDTHS = [1024, 1280, 1440, 1920] as const;

/**
 * Where each split row starts its text column, and whether any heading spills
 * out of its own column.
 * @param page - The page, already loaded.
 * @param heading - The headings of the split rows.
 * @returns The distinct text column starts and the overflowing headings.
 */
const splitRows = async (
	page: Page,
	heading: string,
): Promise<{ starts: number[]; overflowing: string[] }> =>
	page.locator(heading).evaluateAll((headings) => ({
		starts: [
			...new Set(
				headings.map((element) =>
					Math.round(
						element.nextElementSibling?.getBoundingClientRect()
							.left ?? 0,
					),
				),
			),
		],
		overflowing: headings
			.filter((element) => element.scrollWidth > element.clientWidth)
			.map((element) => element.textContent.trim()),
	}));

test.beforeEach(async ({ page }) => {
	await page.route(BLOCKED_HOSTS, async (route) => route.abort());
});

for (const width of WIDTHS) {
	test(`case sections share one text column at ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto('/blog/freelance-projects/0/youtube-downloader/');
		await page.evaluate(async () => document.fonts.ready);

		const { starts, overflowing } = await splitRows(
			page,
			'main section h2',
		);

		expect(starts).toHaveLength(1);
		expect(overflowing).toStrictEqual([]);
	});

	test(`services share one description column at ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto('/');
		await page.evaluate(async () => document.fonts.ready);

		const { starts, overflowing } = await splitRows(page, '#servicios h3');

		expect(starts).toHaveLength(1);
		expect(overflowing).toStrictEqual([]);
	});
}

test('the Proyectos heading lands whole before the tiles ride over it', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');

	const isCovered = await page
		.locator('#proyectos-heading')
		.evaluate((heading) => {
			// Scroll until the sticky heading reaches its resting line.
			const { top } = heading.getBoundingClientRect();

			window.scrollBy(
				0,
				top - Number(getComputedStyle(heading).top.slice(0, -2)),
			);

			const box = heading.getBoundingClientRect();

			return [...document.querySelectorAll('#proyectos a img')].some(
				(image) => {
					const tile = image.getBoundingClientRect();

					return tile.top < box.bottom && tile.bottom > box.top;
				},
			);
		});

	expect(isCovered).toBe(false);
});

test('curated project screenshots start loading with the index', async ({
	page,
}) => {
	await page.goto('/proyectos/', { waitUntil: 'domcontentloaded' });

	const images = page.locator('main a:has(img) img');

	await expect(images.first()).toBeAttached();
	expect(
		await images.evaluateAll((elements) =>
			elements.map((image) => (image as HTMLImageElement).loading),
		),
	).toStrictEqual(
		Array.from({ length: await images.count() }, () => 'eager'),
	);
});

/** Phone widths, the narrowest first. */
const PHONES = [320, 390] as const;

for (const width of PHONES) {
	test(`project titles keep every word whole at ${width}px`, async ({
		baseURL,
		browser,
		page,
	}) => {
		await page.goto('/proyectos/');

		const paths = await page
			.locator('main a[href^="/blog/"]')
			.evaluateAll((links) =>
				links.map((link) => link.getAttribute('href') ?? ''),
			);
		const context = await browser.newContext({
			baseURL,
			viewport: { width, height: 800 },
			// Measure the final typography without 31 entrances competing.
			reducedMotion: 'reduce',
		});
		const split = await Promise.all(
			paths.map(async (path) => {
				const tab = await context.newPage();

				await tab.goto(path);
				await tab.evaluate(async () => document.fonts.ready);

				// A word wider than the heading is the only way it splits.
				return tab.locator('h1').evaluate((heading) => {
					const probe = document.createElement('span');

					probe.style.whiteSpace = 'nowrap';
					heading.append(probe);

					const words = heading.firstChild?.textContent
						?.trim()
						.split(/\s+/)
						.filter((word) => {
							probe.textContent = word;

							return (
								probe.getBoundingClientRect().width >
								heading.clientWidth
							);
						});

					probe.remove();

					return words ?? [];
				});
			}),
		);

		await context.close();
		expect(split.flat()).toStrictEqual([]);
	});

	test(`project thumbnails start level with their text at ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto('/proyectos/');
		await page.evaluate(async () => document.fonts.ready);

		const offsets = await page
			.locator('main a:has(img)')
			.evaluateAll(async (rows) => {
				// Measure the finished grid, not a title tipped back mid-entrance.
				await Promise.all(
					rows.flatMap((row) =>
						row
							.getAnimations({ subtree: true })
							.filter(
								({ timeline }) =>
									timeline === document.timeline,
							)
							.map(async ({ finished }) => finished),
					),
				);

				return rows.map((row) => {
					const image = row.querySelector('img');
					const tops = [...row.querySelectorAll(':scope > span')]
						.map((span) => span.getBoundingClientRect())
						.filter((box) => box.height > 0)
						.map((box) => box.top);

					return Math.abs(
						(image?.getBoundingClientRect().top ?? 0) -
							Math.min(...tops),
					);
				});
			});

		expect(Math.max(...offsets)).toBeLessThanOrEqual(1);
	});

	test(`home tiles show whole screenshots at ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto('/');

		const cropped = await page
			.locator('#proyectos a img')
			.evaluateAll((images) =>
				images
					.filter((image) => {
						const box = image.getBoundingClientRect();
						const ratio =
							Number(image.getAttribute('width')) /
							Number(image.getAttribute('height'));

						return Math.abs(box.width / box.height - ratio) > 0.01;
					})
					.map((image) => image.closest('a')?.textContent.trim()),
			);

		expect(cropped).toStrictEqual([]);
	});

	for (const path of [
		'/',
		'/proyectos/',
		'/blog/freelance-projects/0/youtube-downloader/',
	]) {
		test(`links on ${path} are at least 24px square at ${width}px`, async ({
			page,
		}) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto(path);
			await page.evaluate(async () => document.fonts.ready);

			// A link is measured at rest: tipped back mid-entrance, the hero
			// address is a sliver for a moment.
			const small = await page
				.locator('main a')
				.evaluateAll(async (links) => {
					await Promise.all(
						links.flatMap((link) =>
							link
								.getAnimations()
								.filter(
									({ timeline }) =>
										timeline === document.timeline,
								)
								.map(async ({ finished }) => finished),
						),
					);

					return links
						.filter((link) => {
							const box = link.getBoundingClientRect();

							return box.width < 24 || box.height < 24;
						})
						.map((link) => link.textContent.trim());
				});

			expect(small).toStrictEqual([]);
		});
	}
}
