/* eslint-disable new-cap -- Sonda and UnoCSS name their integration factories in PascalCase */
import partytown from '@astrojs/partytown';
import sitemap from '@astrojs/sitemap';
import { optimize } from '@galeedgutierrez/frontend-config/astro';
import { getLastModified } from '@galeedgutierrez/frontend-config/git';
import { defineConfig } from 'astro/config';
import icon from 'astro-icon';
import Sonda from 'sonda/astro';
import UnoCSS from 'unocss/astro';

try {
	process.loadEnvFile();
} catch {
	console.error('No .env file found, using environment variables');
}

// Google's documented GA4 origins. gtag normally runs inside Partytown's
// worker, but when the worker can't fetch it, Partytown falls back to a
// regular <script> on the page, and then the page's policy applies.
const TAG_MANAGER = 'https://*.googletagmanager.com';
const ANALYTICS = [
	'https://*.google-analytics.com',
	'https://*.analytics.google.com',
	TAG_MANAGER,
];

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
		build: {
			sourcemap: process.env.ENABLE_SOURCEMAP === 'true',
		},
	},
	integrations: [
		// Last content commit, not the build time.
		sitemap({ lastmod: getLastModified() }),
		icon(),
		// Bundle report, only with ENABLE_SOURCEMAP=true (it reads the maps).
		process.env.ENABLE_SOURCEMAP === 'true' &&
			Sonda({ server: true, open: false }),
		partytown({
			config: {
				forward: ['dataLayer.push', 'gtag'],
			},
		}),
		// generic/light-reset.css is the only reset.
		UnoCSS({ injectReset: false }),
		// Post-build CSS, fonts and CSP. Last: it needs every other
		// integration's output.
		optimize({
			purgeCss: {
				// Set at runtime by src/scripts/theme.ts, src/scripts/header.ts
				// and the nav.
				safelist: {
					standard: [/^data-theme/, /^data-hidden/, 'aria-current'],
				},
			},
			subsetFonts: {
				// Hubot Sans only ever renders condensed, from light (the
				// contact address, the hero name once the panel covers it) to
				// black: dropping the rest of its width and weight axes keeps
				// the file small.
				pinnedAxes: {
					'hubot-sans': { wdth: 75, wght: { min: 300, max: 900 } },
				},
			},
			cspHeaders: {
				sources: {
					// Cloudflare Web Analytics: the edge injects its beacon into
					// every page, so the script is never in the built HTML.
					'script-src': [
						TAG_MANAGER,
						'https://static.cloudflareinsights.com',
					],
					'img-src': ANALYTICS,
					'connect-src': [
						...ANALYTICS,
						'https://cloudflareinsights.com',
					],
				},
				// gtag runs in Partytown's worker (eval, blob: workers).
				partytown: {
					sources: {
						'script-src': [TAG_MANAGER],
						'img-src': ANALYTICS,
						'connect-src': ANALYTICS,
					},
				},
			},
		}),
	],
});
