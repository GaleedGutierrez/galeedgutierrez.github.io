import { expect, test } from '@playwright/test';

/**
 * What NVDA announced on the live site (2026-12): the contact address split in
 * two, a link's title run into its meta line, and no current section on a
 * project page. Grid items drop the whitespace between them, so the links
 * carry a visually hidden separator.
 */
const BLOCKED_HOSTS =
	/kaspersky-labs\.com|googletagmanager\.com|google-analytics\.com/;

test.beforeEach(async ({ page }) => {
	await page.route(BLOCKED_HOSTS, async (route) => route.abort());
});

test('every email link reads as one address', async ({ page }) => {
	await page.goto('/');

	const texts = await page
		.getByRole('link', { name: /@/ })
		.evaluateAll((links) => links.map((link) => link.textContent.trim()));

	expect(texts).toHaveLength(2);

	for (const text of texts) {
		expect(text).toMatch(/^\S+@\S+$/);
	}
});

test('a project tile separates its title from its meta line', async ({
	page,
}) => {
	await page.goto('/');

	await expect(
		page.getByRole('link', {
			name: /^YouTube Downloader\s?,\sMúsica y entretenimiento$/,
		}),
	).toBeVisible();
});

test('a project row separates its title, meta line and year', async ({
	page,
}) => {
	await page.goto('/proyectos/');

	// Phones hide the year column, and its separator with it: never a
	// trailing comma.
	await expect(
		page.getByRole('link', {
			name: /^YouTube Downloader\s?,\sMúsica y entretenimiento(?:,\s2024| ,\s2024)?$/,
		}),
	).toBeVisible();
});

test('the next project link separates its label from the title', async ({
	page,
}) => {
	await page.goto('/blog/freelance-projects/0/youtube-downloader/');

	await expect(
		page.getByRole('link', { name: /^Siguiente proyecto\s?:\s/ }),
	).toBeVisible();
});

test('a project page marks Proyectos as the current section', async ({
	page,
}) => {
	await page.goto('/blog/freelance-projects/0/youtube-downloader/');

	await expect(
		page
			.getByRole('navigation', { name: 'Navegación principal' })
			.getByRole('link', { name: 'Proyectos' }),
	).toHaveAttribute('aria-current', 'true');
});
