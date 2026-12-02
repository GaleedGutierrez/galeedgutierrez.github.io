/* eslint-disable security/detect-non-literal-fs-filename -- test: every path comes from fixed names or a glob over the repo's own source */
import { globSync, readFileSync } from 'node:fs';

import { transform } from 'lightningcss';
import { describe, expect, it } from 'vitest';

import { THEME_COLORS } from '@/data/themeColors';

/**
 * Read a CSS file without comments: they mention [data-theme] and would trip
 * the override check.
 * @param file - Path from the repository root.
 * @returns The file contents without comments.
 */
const readCss = (file: string): string =>
	readFileSync(file, 'utf8').replaceAll(/\/\*[\s\S]*?\*\//g, '');

const colors = readCss('src/styles/settings/colors.css');
const rootBlock = /:root\s*\{([\s\S]*?)\n\}/.exec(colors)?.[1] ?? '';

const declarations = (block: string): Map<string, string> =>
	new Map(
		block
			.matchAll(/--([\w-]+):\s*([^;]+);/g)
			.map(([, name = '', value = '']): [string, string] => [
				name,
				value.trim(),
			]),
	);

const tokens = declarations(rootBlock);
const apps = tokens
	.keys()
	.filter((name) => name.startsWith('color-'))
	.toArray();
const primitives = tokens
	.keys()
	.filter((name) => !name.startsWith('color-'))
	.toArray();

/**
 * Resolves an oklch() primitive to its sRGB hex, the way lightningcss lowers
 * it for browsers without oklch().
 * @param name - Primitive name, without the dashes.
 * @returns The `#rrggbb` hex.
 */
const hexOf = (name: string): string => {
	const { code } = transform({
		filename: 'token.css',
		code: Buffer.from(`a{color:${tokens.get(name) ?? ''}}`),
		minify: true,
		// Chrome 80 (major << 16) has no oklch(), so the hex comes first.
		targets: { chrome: 80 << 16 },
	});
	const hex = /color:(#[\da-f]{6})/.exec(code.toString())?.[1];

	if (!hex) {
		throw new Error(`--${name} has no sRGB hex`);
	}

	return hex;
};

const luminance = (hex: string): number => {
	const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
		const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;

		return channel <= 0.03928
			? channel / 12.92
			: ((channel + 0.055) / 1.055) ** 2.4;
	});

	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrast = (a: string, b: string): number => {
	const [light = 0, dark = 0] = [luminance(a), luminance(b)].toSorted(
		(x, y) => y - x,
	);

	return (light + 0.05) / (dark + 0.05);
};

/**
 * The primitive an application resolves to in a theme.
 * @param app - Application name, without the dashes.
 * @param theme - Which side of light-dark() to read.
 * @returns The primitive name.
 */
const primitiveOf = (app: string, theme: 'dark' | 'light'): string => {
	const value = tokens.get(app) ?? '';
	const pair =
		/^light-dark\(\s*var\(--([\w-]+)\),\s*var\(--([\w-]+)\)\s*\)$/.exec(
			value,
		);

	if (pair) {
		return pair[theme === 'light' ? 1 : 2] ?? '';
	}

	return /^var\(--([\w-]+)\)$/.exec(value)?.[1] ?? '';
};

describe('color tokens', () => {
	it.each(tokens.keys().toArray())(
		'--%s is declared once in :root',
		(name) => {
			const matches = rootBlock.match(
				// eslint-disable-next-line security/detect-non-literal-regexp -- token names come from colors.css
				new RegExp(String.raw`--${name}:\s*[^;]+;`, 'g'),
			);

			expect(matches).toHaveLength(1);
		},
	);

	it.each(primitives)('primitive --%s is an oklch() color', (name) => {
		expect(tokens.get(name)).toMatch(/^oklch\(/);
	});

	it.each(apps)(
		'application --%s uses light-dark() or points at one token',
		(name) => {
			expect(tokens.get(name)).toMatch(
				/^(?:light-dark\(var\(--[\w-]+\), var\(--[\w-]+\)\)|var\(--[\w-]+\))$/,
			);
		},
	);

	// <meta name="theme-color"> and the web manifest take hex only: keep
	// THEME_COLORS on the page backgrounds.
	it.each([
		['light', 'paper', THEME_COLORS.light],
		['dark', 'ink', THEME_COLORS.dark],
	])('THEME_COLORS.%s is --%s in hex', (_theme, token, hex) => {
		expect(hexOf(token)).toBe(hex);
	});

	// Primitives are private: a component that reads one would skip the
	// light-dark() application and break in one of the themes.
	it('uses primitives only from the applications', () => {
		// eslint-disable-next-line security/detect-non-literal-regexp -- token names come from colors.css
		const pattern = new RegExp(
			String.raw`var\(\s*--(?:${primitives.join('|')})\b`,
		);
		const offenders = globSync('src/**/*.{css,astro,ts}')
			.filter((file) => !file.endsWith('colors.css'))
			.filter((file) => pattern.test(readFileSync(file, 'utf8')));

		expect(offenders).toStrictEqual([]);
	});

	// postcss-custom-properties (preserve: false) only reads :root, so a
	// per-theme override would be inlined away at build time.
	it('is never redefined under [data-theme]', () => {
		const themeBlocks = colors
			.matchAll(/\[data-theme[^\]]*\][^{]*\{([^}]*)\}/g)
			.toArray();

		for (const [, body = ''] of themeBlocks) {
			expect(body).not.toMatch(/--[\w-]+\s*:/);
		}
	});

	// The floors are documented next to the tokens in colors.css.
	describe.each(['light', 'dark'] as const)(
		'contrast on --color-bg, %s',
		(theme) => {
			const ratio = (token: string): number =>
				contrast(
					hexOf(primitiveOf(token, theme)),
					hexOf(primitiveOf('color-bg', theme)),
				);

			it('keeps --color-fg-muted at 7:1 or more', () => {
				expect(ratio('color-fg-muted')).toBeGreaterThanOrEqual(7);
			});

			it('keeps --color-fg-ghost at 4.5:1 or more', () => {
				expect(ratio('color-fg-ghost')).toBeGreaterThanOrEqual(4.5);
			});
		},
	);
});
