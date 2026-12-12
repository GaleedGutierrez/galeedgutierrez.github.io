import { expect, type Page, test } from '@playwright/test';

const BLOCKED_HOSTS =
	/kaspersky-labs\.com|googletagmanager\.com|google-analytics\.com/;

/** Phones, where headings wrap most, then tablet and desktop. */
const WIDTHS = [320, 390, 768, 1024, 1440] as const;

/**
 * Wrapped lines whose ink reaches into the next line: an accent or the tilde
 * of an Ñ rising into the letters above, or an underline dropping into the
 * letters below. Each glyph's ink comes from the canvas, in the element's own
 * font, and is compared with the glyphs of the next line it sits over.
 * @param page - The page, already loaded.
 * @returns One description per colliding pair of lines.
 */
const collisions = async (page: Page): Promise<string[]> =>
	page.evaluate(async () => {
		interface Glyph {
			char: string;
			top: number;
			left: number;
			right: number;
		}

		await document.fonts.ready;
		// Lines are measured at rest: mid-entrance, the hero copy is tipped
		// back and its lines crowd together for a moment.
		await Promise.all(
			document
				.getAnimations()
				.filter(({ timeline }) => timeline === document.timeline)
				.filter(
					({ effect }) => effect?.getTiming().iterations !== Infinity,
				)
				.map(async ({ finished }) => finished),
		);

		const canvas = document.createElement('canvas').getContext('2d');
		const selector = 'h1, h2, h3, p, a, li, dd, dt, span';
		const found = new Set<string>();

		/**
		 * The visible glyphs of an element, or none when its text mixes font
		 * sizes: each inner element is then checked on its own.
		 * @param element - The element whose text to read.
		 * @returns Every visible glyph with its box.
		 */
		const glyphsOf = (element: HTMLElement): Glyph[] => {
			const { fontFamily, fontSize } = getComputedStyle(element);
			const walker = document.createTreeWalker(
				element,
				NodeFilter.SHOW_TEXT,
			);
			const glyphs: Glyph[] = [];

			for (let node = walker.nextNode(); node; node = walker.nextNode()) {
				const parent = node.parentElement ?? element;
				const style = getComputedStyle(parent);

				if (
					style.fontSize !== fontSize ||
					style.fontFamily !== fontFamily
				) {
					return [];
				}

				// Screen reader text is clipped to a pixel, never seen.
				const isHidden = parent.closest('.sr-only') !== null;
				const text = node.textContent ?? '';
				let offset = 0;

				// By code point, so an emoji is never split in half.
				for (const char of text) {
					const range = document.createRange();

					range.setStart(node, offset);
					range.setEnd(node, offset + char.length);
					offset += char.length;

					const { top, left, right, width } =
						range.getBoundingClientRect();

					// Emoji come from the system's emoji font, not the site's,
					// and measure differently on every platform.
					const isEmoji =
						/\p{Extended_Pictographic}|\u{200D}|\u{FE0F}/u.test(
							char,
						);

					if (!isHidden && !isEmoji && width > 0 && char.trim()) {
						glyphs.push({ char, top, left, right });
					}
				}
			}

			return glyphs;
		};

		/**
		 * @param element - Any element.
		 * @returns How far below the baseline the underline of the link
		 * around it reaches, or 0 without an underlined link.
		 */
		const underlineOf = (element: HTMLElement): number => {
			const styles = element.closest('a')?.computedStyleMap();
			const isUnderlined = styles
				?.getAll('text-decoration-line')
				.some((value) => value.toString() === 'underline');

			let reach = 0;

			// Lengths in pixels; a keyword such as auto counts as 0.
			for (const property of [
				'text-underline-offset',
				'text-decoration-thickness',
			]) {
				const value = styles?.get(property);

				reach += value instanceof CSSUnitValue ? value.value : 0;
			}

			// A rule that grazes the caps below still reads as touching them:
			// keep a tenth of an em of air under it.
			const fontSize = styles?.get('font-size');
			const air =
				fontSize instanceof CSSUnitValue ? 0.1 * fontSize.value : 0;

			return isUnderlined ? reach + air : 0;
		};

		const elements = document.querySelectorAll<HTMLElement>(selector);

		for (const element of elements) {
			const lines: { top: number; glyphs: Glyph[] }[] = [];

			for (const glyph of glyphsOf(element)) {
				const line = lines.at(-1);

				if (line && Math.abs(line.top - glyph.top) < 2) {
					line.glyphs.push(glyph);
				} else {
					lines.push({ top: glyph.top, glyphs: [glyph] });
				}
			}

			if (!canvas || lines.length < 2) {
				continue;
			}

			const style = getComputedStyle(element);
			const underline = underlineOf(element);
			const shown = (char: string): string =>
				style.textTransform === 'uppercase'
					? char.toLocaleUpperCase('es')
					: char;
			const ink = (char: string): TextMetrics =>
				canvas.measureText(shown(char));

			canvas.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
			canvas.fontStretch =
				style.fontStretch === '75%' ? 'condensed' : 'normal';

			const nextLines = lines.slice(1);

			for (const [index, above] of lines.entries()) {
				const below = nextLines.at(index);

				if (!below) {
					continue;
				}

				const pitch = below.top - above.top;
				const clash = above.glyphs
					.map((upper) => {
						const descent = Math.max(
							ink(upper.char).actualBoundingBoxDescent,
							underline,
						);
						const lower = below.glyphs.find(
							({ char, left, right }) =>
								// An underline runs under the whole line.
								(underline > 0 ||
									(left < upper.right &&
										right > upper.left)) &&
								descent + ink(char).actualBoundingBoxAscent >
									pitch,
						);

						return (
							lower && `${shown(upper.char)}/${shown(lower.char)}`
						);
					})
					.find(Boolean);

				if (!clash) {
					continue;
				}

				const text = element.textContent.trim().slice(0, 40);

				found.add(`${element.tagName} "${text}": ${clash}`);
			}
		}

		return [...found];
	});

test.beforeEach(async ({ page }) => {
	await page.route(BLOCKED_HOSTS, async (route) => route.abort());
});

for (const width of WIDTHS) {
	test(`wrapped lines keep accents and underlines apart at ${width}px`, async ({
		baseURL,
		browser,
		page,
	}) => {
		await page.goto('/proyectos/');

		const projects = await page
			.locator('main a[href^="/blog/"]')
			.evaluateAll((links) =>
				links.map((link) => link.getAttribute('href') ?? ''),
			);
		const context = await browser.newContext({
			baseURL,
			viewport: { width, height: 800 },
			// Line geometry belongs to the final frame, not the entrance.
			reducedMotion: 'reduce',
		});
		const found = await Promise.all(
			['/', '/proyectos/', '/404.html', ...projects].map(async (path) => {
				const tab = await context.newPage();

				await tab.route(BLOCKED_HOSTS, async (route) => route.abort());
				await tab.goto(path);

				const lines = await collisions(tab);

				return lines.map((line) => `${path} ${line}`);
			}),
		);

		await context.close();
		expect(found.flat()).toStrictEqual([]);
	});
}
