import { expect, type Page, test } from '@playwright/test';

import { es } from '../../src/i18n/es';

const PROJECT_PATH = '/blog/freelance-projects/0/youtube-downloader/';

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

test('project screenshots uncover once, together, and stay open', async ({
	page,
}) => {
	await openWide(page);

	// The first row: the top tile of each column, side by side from 48em.
	// Tiles come column by column, two per column.
	const tiles = page.locator('#proyectos a[data-reveal]');
	const clips = async (): Promise<string[]> =>
		tiles
			.locator('img')
			.evaluateAll((images) =>
				images
					.filter((_, index) => index === 0 || index === 2)
					.map((image) => getComputedStyle(image).clipPath),
			);

	await placeTop(page, '#proyectos a[data-reveal]', 0);
	expect(await clips()).toStrictEqual([
		'inset(0px 0px 100%)',
		'inset(0px 0px 100%)',
	]);

	await placeTop(page, '#proyectos a[data-reveal]', 600);
	await expect(tiles.nth(0)).toHaveAttribute('data-revealed');
	await expect(tiles.nth(2)).toHaveAttribute('data-revealed');
	await expect
		.poll(clips)
		.toStrictEqual([
			expect.stringMatching(/^inset\(0px(?: 0px 0%)?\)$/v),
			expect.stringMatching(/^inset\(0px(?: 0px 0%)?\)$/v),
		]);

	// Back above and down again: the same animations, never restarted.
	const starts = async (): Promise<(number | string | null)[]> =>
		tiles
			.nth(0)
			.locator('img')
			.evaluate((image) =>
				image
					.getAnimations()
					.map(({ startTime }) =>
						startTime instanceof CSSNumericValue
							? startTime.toString()
							: startTime,
					),
			);
	const before = await starts();

	await placeTop(page, '#proyectos a[data-reveal]', 0);
	await placeTop(page, '#proyectos a[data-reveal]', 600);
	expect(before).toHaveLength(2);
	expect(await starts()).toStrictEqual(before);
});

test('the hero lifts upright, name first, then its copy in a cascade', async ({
	page,
}) => {
	await openWide(page);

	const animation = async (selector: string): Promise<string[]> =>
		page
			.locator(selector)
			.first()
			.evaluate((element) => {
				const style = getComputedStyle(element);

				return [style.animationName, style.animationDelay];
			});

	expect(await animation('#hero-name')).toStrictEqual([
		expect.stringMatching(/hero-lift/v),
		'0s',
	]);
	expect(await animation('#hero-name ~ div p')).toStrictEqual([
		expect.stringMatching(/hero-lift/v),
		'0.3s',
	]);
	expect(await animation('#hero-name ~ div a')).toStrictEqual([
		expect.stringMatching(/hero-lift/v),
		'0.45s',
	]);
});

test('project titles lift in after their screenshots, one after another', async ({
	page,
}) => {
	await openWide(page);

	const titles = page.locator(
		'#proyectos a[data-reveal] > span:first-of-type',
	);
	const firstRow = async (): Promise<string[][]> =>
		titles.evaluateAll((elements) =>
			elements
				.filter((_, index) => index === 0 || index === 2)
				.map((element) => {
					const style = getComputedStyle(element);

					return [style.animationName, style.animationDelay];
				}),
		);

	await placeTop(page, '#proyectos a[data-reveal]', 0);
	await expect(titles.first()).toHaveCSS('opacity', '0');

	await placeTop(page, '#proyectos a[data-reveal]', 600);
	expect(await firstRow()).toStrictEqual([
		[expect.stringMatching(/tile-lift/v), '0.3s'],
		[expect.stringMatching(/tile-lift/v), '0.35s'],
	]);
	await expect(titles.first()).toHaveCSS('opacity', '1');
});

test('the hero rests in place under reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');

	expect(
		await page
			.locator('#hero-name')
			.evaluate((element) => getComputedStyle(element).animationName),
	).toBe('none');
});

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

for (const { section, heading } of [
	{ section: 'servicios', heading: es.services.heading },
	{ section: 'contacto', heading: es.contact.heading },
] as const) {
	test(`the ${section} heading is lifted letter by letter, once`, async ({
		page,
	}) => {
		await openWide(page);

		// Read whole, though each letter moves on its own. One span per
		// letter: the heading is plain ASCII.
		await expect(
			page.getByRole('heading', { level: 2, name: heading, exact: true }),
		).toBeAttached();

		const letters = page.locator(
			`#${section}-heading [data-stagger] > span`,
		);
		const opacities = async (): Promise<string[]> =>
			letters.evaluateAll((elements) =>
				elements.map((element) => getComputedStyle(element).opacity),
			);

		await expect(letters).toHaveCount(heading.length);
		expect(new Set(await opacities())).toStrictEqual(new Set(['0']));

		await placeTop(page, `#${section}-heading`, 300);
		await expect(page.locator(`#${section}-heading`)).toHaveAttribute(
			'data-revealed',
		);
		expect(
			await letters.evaluateAll((elements) =>
				elements.map(
					(element) => getComputedStyle(element).animationDelay,
				),
			),
		).toStrictEqual(
			Array.from(
				{ length: heading.length },
				(_, index) => `${(index * 70) / 1000}s`,
			),
		);
		await expect
			.poll(opacities)
			.toStrictEqual(Array.from({ length: heading.length }, () => '1'));
	});
}

test('about lifts its heading and lead lines, then fades its paragraphs in', async ({
	page,
}) => {
	// Tall enough for the whole section to come into view at once, so the
	// full cascade plays in one glance.
	await page.setViewportSize({ width: 1440, height: 2400 });
	await page.goto('/');
	await page.evaluate(async () => document.fonts.ready);

	const parts = page.locator(
		'#sobre-mi-heading, #sobre-mi p[data-stagger] > span, #sobre-mi p:not([data-stagger])',
	);
	const read = async (
		property: 'animationDelay' | 'opacity',
	): Promise<number[]> =>
		parts.evaluateAll(
			(elements, name) =>
				elements.map((element) => {
					const style = getComputedStyle(element);
					const value =
						name === 'opacity'
							? style.opacity
							: style.animationDelay;

					return Number(value.replace('s', ''));
				}),
			property,
		);
	const count = 1 + es.about.lead.length + es.about.body.length;

	// Read as one sentence, shown in hand-set lines.
	await expect(page.locator('#sobre-mi p[data-stagger]')).toHaveText(
		es.about.lead.join(' '),
	);
	await expect(parts).toHaveCount(count);
	expect(new Set(await read('opacity'))).toStrictEqual(new Set([0]));

	await placeTop(page, '#sobre-mi-heading', 2200);
	await expect(
		page.locator('#sobre-mi [data-reveal]:not([data-revealed])'),
	).toHaveCount(0);

	// Heading, then each line, then each paragraph: one after another.
	const delays = await read('animationDelay');

	expect(delays).toStrictEqual(delays.toSorted((a, b) => a - b));
	expect(new Set(delays).size).toBeGreaterThan(count / 2);
	await expect
		.poll(async () => read('opacity'))
		.toStrictEqual(Array.from({ length: count }, () => 1));
});

test('about rests in place under reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await openWide(page);
	await placeTop(page, '#sobre-mi-heading', 300);

	expect(
		await page
			.locator(
				'#sobre-mi h2, #sobre-mi p, #sobre-mi p[data-stagger] > span',
			)
			.evaluateAll((elements) =>
				elements.map((element) => {
					const { animationName, opacity } =
						getComputedStyle(element);

					return `${animationName} ${opacity}`;
				}),
			),
	).toStrictEqual(
		Array.from(
			{ length: 1 + 1 + es.about.lead.length + es.about.body.length },
			() => 'none 1',
		),
	);
});

test('the studies lift their heading and wipe their rows in, one by one', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 2400 });
	await page.goto('/');

	const heading = page.getByRole('heading', {
		level: 3,
		name: es.about.studiesHeading,
	});
	const rows = page.locator('#sobre-mi li');
	const clips = async (): Promise<string[]> =>
		rows.evaluateAll((elements) =>
			elements.map((element) => getComputedStyle(element).clipPath),
		);

	// Before they come into view: the heading hidden, each row clipped away.
	expect(
		await heading.evaluate((element) => getComputedStyle(element).opacity),
	).toBe('0');
	expect(await clips()).not.toContain('none');

	await placeTop(page, '#sobre-mi-heading', 2200);
	await expect(
		page.locator('#sobre-mi [data-reveal]:not([data-revealed])'),
	).toHaveCount(0);

	// The heading, then each row, one after another.
	const delays = await page
		.locator('#sobre-mi h3, #sobre-mi li')
		.evaluateAll((elements) =>
			elements.map((element) =>
				Number(
					getComputedStyle(element).animationDelay.replace('s', ''),
				),
			),
		);

	expect(delays).toStrictEqual(delays.toSorted((a, b) => a - b));
	expect(new Set(delays).size).toBe(delays.length);
	await expect
		.poll(async () =>
			heading.evaluate((element) => getComputedStyle(element).opacity),
		)
		.toBe('1');
	// Landed, every side of every row's clip is back at zero.
	await expect
		.poll(async () => {
			const landed = await clips();

			return landed.every((clip) =>
				clip
					.replace('inset(', '')
					.replace(')', '')
					.split(' ')
					.every((side) => ['0', '0px', '0%'].includes(side)),
			);
		})
		.toBe(true);
});

test('the studies rest in place under reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await openWide(page);

	expect(
		await page
			.locator('#sobre-mi h3, #sobre-mi li')
			.evaluateAll((elements) =>
				elements.map((element) => {
					const { animationName, clipPath, opacity } =
						getComputedStyle(element);

					return `${animationName} ${clipPath} ${opacity}`;
				}),
			),
	).toStrictEqual(
		Array.from(
			{ length: 1 + (await page.locator('#sobre-mi li').count()) },
			() => 'none none 1',
		),
	);
});

test('the projects index reveals its headings, rules and rows in reading order', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/proyectos/');
	await page.evaluate(async () => document.fonts.ready);

	const heading = page.locator('#personal-heading');
	const list = page.locator('#personal > ul').first();
	const firstRow = list.locator('a[data-reveal]').first();
	const thumbnail = firstRow.locator('img');
	const title = firstRow.locator('> span').first();

	await expect(heading).toHaveCSS('opacity', '0');
	await expect(title).toHaveCSS('opacity', '0');
	expect(
		await thumbnail.evaluate(
			(element) => getComputedStyle(element).clipPath,
		),
	).toBe('inset(0px 0px 100%)');

	await placeTop(page, '#personal > ul', 700);
	await expect(heading).toHaveAttribute('data-revealed');
	await expect(list).toHaveAttribute('data-revealed');
	await expect(firstRow).toHaveAttribute('data-revealed');
	await expect(thumbnail).toHaveCSS('animation-name', /projects-unveil/v);
	await expect(title).toHaveCSS('animation-name', /projects-lift/v);

	await expect
		.poll(async () =>
			thumbnail.evaluate((element) => getComputedStyle(element).clipPath),
		)
		.toMatch(/^inset\(0px(?: 0px 0%)?\)$/v);
	await expect(title).toHaveCSS('opacity', '1');
	await expect
		.poll(async () =>
			list.evaluate(
				(element) => getComputedStyle(element, '::before').transform,
			),
		)
		.toBe('matrix(1, 0, 0, 1, 0, 0)');
});

test('the projects index rests whole under reduced motion', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/proyectos/');

	const list = page.locator('#personal > ul').first();
	const firstRow = list.locator('a').first();

	await placeTop(page, '#personal > ul', 700);
	await expect(page.locator('#personal-heading')).toHaveCSS(
		'animation-name',
		'none',
	);
	await expect(page.locator('#personal-heading')).toHaveCSS('opacity', '1');
	await expect(firstRow.locator('> span').first()).toHaveCSS('opacity', '1');
	await expect(firstRow.locator('img')).toHaveCSS('clip-path', 'none');
	expect(
		await list.evaluate(
			(element) => getComputedStyle(element, '::before').content,
		),
	).toBe('none');
});

test.describe('the projects index without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('keeps every project visible', async ({ page }) => {
		await page.goto('/proyectos/');

		const firstRow = page.locator('#personal > ul a').first();

		await expect(page.locator('#projects-heading')).toBeVisible();
		await expect(firstRow).toBeVisible();
		await expect(firstRow.locator('> span').first()).toHaveCSS(
			'opacity',
			'1',
		);
		await expect(firstRow.locator('img')).toHaveCSS('clip-path', 'none');
	});
});

test('the project detail lifts its title, unveils its screenshot and draws the facts', async ({
	page,
}) => {
	// Tall enough for the intro and poster to arrive together in reading order.
	await page.setViewportSize({ width: 1440, height: 2400 });
	await page.goto(PROJECT_PATH);
	await page.evaluate(async () => document.fonts.ready);

	const title = page.locator('#project-title');
	const kind = page.locator('article header > p').first();
	const description = page.locator('article header > p').nth(1);
	const trailingIntro = page.locator('article header > [data-reveal]').last();
	const screenshot = page.locator('article > picture > img');
	const facts = page.locator('article > dl');
	const firstFact = facts.locator('> div').first();

	await expect(title).toHaveCSS('animation-name', /detail-lift/v);
	await expect(description).toHaveCSS('animation-name', /detail-lift/v);
	await expect(trailingIntro).toHaveAttribute('data-revealed');
	await expect(screenshot).toHaveAttribute('data-revealed');
	await expect(screenshot).toHaveCSS('animation-name', /detail-unveil/v);

	const readDelay = async (locator: typeof title): Promise<number> =>
		locator.evaluate((element) =>
			Number(getComputedStyle(element).animationDelay.replace('s', '')),
		);
	const [
		titleDelay,
		kindDelay,
		descriptionDelay,
		trailingDelay,
		screenshotDelay,
	] = await Promise.all([
		readDelay(title),
		readDelay(kind),
		readDelay(description),
		readDelay(trailingIntro),
		readDelay(screenshot),
	]);

	expect(titleDelay).toBeLessThan(kindDelay);
	expect(kindDelay).toBeLessThan(descriptionDelay);
	expect(descriptionDelay).toBeLessThan(trailingDelay);
	expect(trailingDelay).toBeLessThan(screenshotDelay);

	await expect
		.poll(async () =>
			screenshot.evaluate(
				(element) => getComputedStyle(element).clipPath,
			),
		)
		.toMatch(/^inset\(0px(?: 0px 0%)?\)$/v);
	await expect(title).toHaveCSS('opacity', '1');

	await placeTop(page, 'article > dl', 700);
	await expect(facts).toHaveAttribute('data-revealed');
	await expect
		.poll(async () =>
			firstFact.evaluate(
				(element) => getComputedStyle(element, '::before').transform,
			),
		)
		.toBe('matrix(1, 0, 0, 1, 0, 0)');
});

test('case headings lift, their items rise with a capped stagger and testimonials follow', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(PROJECT_PATH);
	await page.evaluate(async () => document.fonts.ready);

	const heading = page.locator('article > section h2').first();
	const list = page.locator('article > section > ul').first();
	const items = list.locator('li');

	await placeTop(page, 'article > section > ul', 700);
	await expect(heading).toHaveAttribute('data-revealed');
	await expect(heading).toHaveCSS('animation-name', /detail-lift/v);
	await expect(list).toHaveAttribute('data-revealed');
	await expect(items.first()).toHaveCSS('animation-name', /detail-item/v);

	const expectedDelays = ['0.06s', '0.11s', '0.15s'];

	expect(
		await items.evaluateAll((elements) =>
			elements.map((element) => getComputedStyle(element).animationDelay),
		),
	).toStrictEqual(
		Array.from(
			{ length: await items.count() },
			(_, index) => expectedDelays.at(index) ?? '0.18s',
		),
	);
	await expect
		.poll(async () =>
			items.evaluateAll((elements) =>
				elements.every(
					(element) => getComputedStyle(element).opacity === '1',
				),
			),
		)
		.toBe(true);

	const testimonialSection = page.locator('article > section:has(figure)');
	const testimonialHeading = testimonialSection.locator('h2');
	const testimonial = testimonialSection.locator('figure').first();
	const quote = testimonial.locator('blockquote p');

	await placeTop(page, 'article > section:has(figure)', 700);
	await expect(testimonialHeading).toHaveAttribute('data-revealed');
	await expect(testimonialHeading).toHaveCSS(
		'animation-name',
		/detail-lift/v,
	);
	await expect(testimonialHeading).toHaveCSS('opacity', '1');
	await expect(testimonial).toHaveAttribute('data-revealed');
	await expect(quote).toHaveCSS('animation-name', /detail-lift/v);
	await expect(testimonial.locator('figcaption')).toHaveCSS(
		'animation-name',
		/detail-fade/v,
	);
});

test('the project detail rests whole under reduced motion', async ({
	page,
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto(PROJECT_PATH);

	await expect(page.locator('#project-title')).toHaveCSS(
		'animation-name',
		'none',
	);
	await expect(page.locator('#project-title')).toHaveCSS('opacity', '1');
	await expect(page.locator('article > picture > img')).toHaveCSS(
		'clip-path',
		'none',
	);
	expect(
		await page
			.locator('article > dl > div')
			.first()
			.evaluate(
				(element) => getComputedStyle(element, '::before').content,
			),
	).toBe('none');
});

test.describe('the project detail without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('keeps the case and its facts visible', async ({ page }) => {
		await page.goto(PROJECT_PATH);

		await expect(page.locator('#project-title')).toBeVisible();
		await expect(page.locator('article > picture > img')).toHaveCSS(
			'clip-path',
			'none',
		);
		await expect(page.locator('article > dl > div').first()).toBeVisible();
	});
});

test.describe('with a mouse', () => {
	// Both projects run this with a mouse; the mobile project's touch screen
	// gets its own test below.
	test.use({ hasTouch: false, isMobile: false });

	test('a grey dot stands in for the arrow, its ring trails and swells over links', async ({
		page,
	}) => {
		await openWide(page);

		const cursor = page.locator('[data-cursor]');
		const translate = async (selector: string): Promise<string> =>
			cursor
				.locator(selector)
				.evaluate((element) => getComputedStyle(element).translate);
		const systemCursor = async (): Promise<string> =>
			page.evaluate(() => getComputedStyle(document.body).cursor);

		// The arrow hides only while the dot shows. Chromium on Linux may send
		// a move of its own once the page lays out under the mouse, so the dot
		// can already be on screen here.
		const isDotShown = await cursor.evaluate((element) =>
			Object.hasOwn(element.dataset, 'visible'),
		);

		expect((await systemCursor()) === 'none').toBe(isDotShown);

		await page.mouse.move(400, 300);
		await expect(cursor).toHaveAttribute('data-visible');
		expect(await translate('[data-cursor-dot]')).toBe('400px 300px');
		await expect.poll(systemCursor).toBe('none');

		await page.mouse.move(600, 400);
		expect(await translate('[data-cursor-dot]')).toBe('600px 400px');
		await expect
			.poll(async () => translate('[data-cursor-ring]'))
			.toBe('600px 400px');

		await page.locator('header a').first().hover();
		await expect(cursor).toHaveAttribute('data-active');
	});

	test('over a project the ring grows and shows an arrow', async ({
		page,
	}) => {
		await openWide(page);

		const cursor = page.locator('[data-cursor]');
		const arrow = cursor.locator('svg');
		const look = async (): Promise<string> =>
			arrow.evaluate((element) => getComputedStyle(element).opacity);
		const tile = page.locator('#proyectos a').first();

		await tile.scrollIntoViewIfNeeded();
		await page.mouse.move(10, 10);
		await expect(cursor).not.toHaveAttribute('data-arrow');
		expect(await look()).toBe('0');

		await tile.hover();
		await expect(cursor).toHaveAttribute('data-arrow');
		await expect.poll(look).toBe('1');

		// Larger than over a plain link.
		const ring = Number(
			await cursor
				.locator('[data-cursor-ring]')
				.evaluate((element) => getComputedStyle(element).scale),
		);

		expect(ring).toBeGreaterThan(1.6);

		await page.locator('header a').first().hover();
		await expect(cursor).not.toHaveAttribute('data-arrow');
		await expect.poll(look).toBe('0');
	});
});

test.describe('on a touch screen', () => {
	test.use({ hasTouch: true, isMobile: true });

	test('the system cursor stays, with no dot', async ({ page }) => {
		await page.goto('/');

		await expect(page.locator('[data-cursor]')).toBeHidden();
	});
});

test('the dot stays off under reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await openWide(page);
	await page.mouse.move(400, 300);

	await expect(page.locator('[data-cursor]')).toBeHidden();
});
