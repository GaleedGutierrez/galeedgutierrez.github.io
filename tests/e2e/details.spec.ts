import { expect, test } from '@playwright/test';

test('a study range stays on one line, without a space after the dash', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/');

	const ranges = await page
		.locator('#sobre-mi li > span > span')
		.evaluateAll((spans) =>
			spans.map((span) => ({
				text: span.textContent,
				lines: span.getClientRects().length,
			})),
		);

	expect(ranges.length).toBeGreaterThan(0);

	for (const range of ranges) {
		expect(range.text).toMatch(/^\d{4}–(?:\d{4}|en curso)$/);
		expect(range.lines).toBe(1);
	}
});

test('the 404 page leads to the projects and to contact', async ({ page }) => {
	await page.goto('/esta-pagina-no-existe/');

	const main = page.locator('main');

	await expect(main.getByRole('link', { name: 'Proyectos' })).toHaveAttribute(
		'href',
		'/proyectos/',
	);
	await expect(main.getByRole('link', { name: 'Contacto' })).toHaveAttribute(
		'href',
		'/#contacto',
	);
});

test('a freelance case ends with a way to get in touch', async ({ page }) => {
	await page.goto('/blog/freelance-projects/0/youtube-downloader/');

	await expect(
		page
			.locator('main')
			.getByRole('link', { name: 'Hablemos de tu proyecto' }),
	).toHaveAttribute('href', '/#contacto');
});
