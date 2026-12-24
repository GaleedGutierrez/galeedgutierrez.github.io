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

for (const path of [
	'/blog/freelance-projects/0/youtube-downloader/',
	'/blog/open-source-projects/0/web-oficial-de-la-velada-del-ano/',
	'/blog/personal-projects/0/brand/',
]) {
	test(`${path} ends with a way to get in touch`, async ({ page }) => {
		await page.goto(path);

		await expect(
			page.locator('main').getByRole('link', { name: 'Hablemos' }),
		).toHaveAttribute('href', '/#contacto');
	});
}

test('the home quotes the client next to the services and links the case', async ({
	page,
}) => {
	await page.goto('/');

	const testimonial = page.locator('#servicios figure');

	await expect(testimonial.locator('blockquote')).toHaveText(
		'“Desde que tengo este programa ya no pierdo tiempo cambiando de nombre la música que descargo y ya no tengo miedo de descargar algún virus. El programa es muy intuitivo y fácil de usar.”',
	);
	await expect(testimonial.locator('figcaption')).toContainText(
		'Enrique, DJ, Enrique Producciones',
	);
	await expect(testimonial.getByRole('link')).toHaveAttribute(
		'href',
		'/blog/freelance-projects/0/youtube-downloader/',
	);
});

test('a freelance case quotes its client by name', async ({ page }) => {
	await page.goto('/blog/freelance-projects/0/youtube-downloader/');

	const testimonial = page.locator('main figure').filter({
		has: page.locator('blockquote'),
	});

	await expect(testimonial.locator('blockquote')).toContainText(
		'ya no tengo miedo de descargar algún virus',
	);
	await expect(testimonial.locator('figcaption')).toHaveText(
		'Enrique, DJ, Enrique Producciones',
	);
});

test('the projects index splits freelance, open source and the laboratory', async ({
	page,
}) => {
	await page.goto('/proyectos/');

	const headings = page.locator('main h2');

	await expect(headings).toHaveText([
		'Freelance',
		'Open source',
		'Laboratorio',
	]);
	await expect(headings.nth(1)).toHaveAttribute('lang', 'en');
	await expect(page.locator('#freelance li')).toHaveCount(1);
	await expect(page.locator('#open-source li')).toHaveCount(1);

	const archive = page.getByRole('heading', { level: 3, name: 'Archivo' });

	await expect(archive).toBeVisible();
	await expect(
		page.getByRole('list', { name: 'Archivo' }).getByRole('link'),
	).toHaveCount(25);
	await expect(
		page.getByRole('list', { name: 'Archivo' }).locator('img'),
	).toHaveCount(0);
});

test('the open-source page links to its merged pull request', async ({
	page,
}) => {
	await page.goto(
		'/blog/open-source-projects/0/web-oficial-de-la-velada-del-ano/',
	);

	await expect(
		page.getByRole('link', { name: /^Ver PR #1004/ }),
	).toHaveAttribute(
		'href',
		'https://github.com/midudev/la-velada-web-oficial/pull/1004',
	);
});

test('contact says how long a reply takes', async ({ page }) => {
	await page.goto('/');

	await expect(page.locator('#contacto')).toContainText(
		'Respondo en menos de 48 horas hábiles',
	);
});
