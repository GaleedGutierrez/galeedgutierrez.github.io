/**
 * Browser UI colors: the page background of each theme, as hex, because
 * `<meta name="theme-color">` and the web manifest take no `light-dark()` or
 * custom property. Keep them equal to `--paper` and `--ink`
 * (`src/styles/settings/colors.css`); `tests/tokens.test.ts` checks it.
 */
export const THEME_COLORS = {
	light: '#f4f4f1',
	dark: '#0c0c0e',
} as const;
