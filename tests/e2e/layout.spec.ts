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
