/* eslint-disable new-cap -- UnoCSS names its integration factory in PascalCase */
import sitemap from '@astrojs/sitemap';
import { optimize } from '@galeedgutierrez/frontend-config/astro';
import { getLastModified } from '@galeedgutierrez/frontend-config/git';
import { defineConfig } from 'astro/config';
import icon from 'astro-icon';
import UnoCSS from 'unocss/astro';

// https://astro.build/config
export default defineConfig({
	site: 'https://galeedgutierrez.com',
	trailingSlash: 'always',
	// Astro 7 defaults to 'jsx', which drops the whitespace between inline
	// elements. Keep the HTML-aware compression.
	compressHTML: true,
	// Spanish only for now. English is added by listing 'en' here and adding
	// its dictionary in src/i18n/; Spanish keeps its unprefixed URLs.
	i18n: {
		locales: ['es'],
		defaultLocale: 'es',
		routing: { prefixDefaultLocale: false },
	},
	vite: {
		// shared-assets imports its images and svg?raw icons; Vite must process
		// it, because plain Node can't import those files. Set on `resolve`:
		// Astro 7 prerenders in its own environment, which ignores
		// `ssr.noExternal`.
		resolve: {
			noExternal: ['@galeedgutierrez/shared-assets'],
		},
	},
	integrations: [
		// Last content commit, not the build time.
		sitemap({ lastmod: getLastModified() }),
		icon(),
		// generic/light-reset.css is the only reset.
		UnoCSS({ injectReset: false }),
		// Post-build CSS, fonts and CSP. Last: it needs every other
		// integration's output.
		optimize({
			purgeCss: {
				// Set at runtime by src/scripts/theme.ts and the nav.
				safelist: {
					standard: [/^data-theme/, 'aria-current'],
				},
			},
			cspHeaders: {},
		}),
	],
});
