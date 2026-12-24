import { expect, test } from '@playwright/test';

/** Phone widths, the narrowest first. */
const PHONES = [320, 360, 390] as const;

for (const width of PHONES) {
	test(`the header offers projects and contact on one line at ${width}px`, async ({
		page,
	}) => {
		await page.setViewportSize({ width, height: 800 });
		await page.goto('/proyectos/');
		await page.evaluate(async () => document.fonts.ready);

		const links = page
			.getByRole('navigation', { name: 'Navegación principal' })
			.getByRole('link');

		await expect(links).toHaveText(['Proyectos', 'Contacto']);

		const tops = await links.evaluateAll((elements) =>
			elements.map((link) => link.getBoundingClientRect().top),
		);

		expect(new Set(tops).size).toBe(1);
		expect(
			await page.evaluate(
				() =>
					document.documentElement.scrollWidth <=
					document.documentElement.clientWidth,
			),
		).toBe(true);
	});
}

test('the header contact link reaches the contact section on a phone', async ({
	page,
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/proyectos/');
	await page
		.getByRole('navigation', { name: 'Navegación principal' })
		.getByRole('link', { name: 'Contacto' })
		.click();

	await expect(page).toHaveURL('/#contacto');
	await expect(page.locator('#contacto')).toBeInViewport();
});
