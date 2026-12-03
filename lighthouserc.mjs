import { lighthouse } from '@galeedgutierrez/frontend-config/lighthouse';

// The 404 is noindex, so only the indexable pages assert SEO and is-crawlable.
const config = lighthouse({
	paths: ['/', '/proyectos/', '/404.html'],
	// Analytics never reach CI (gtag also sets Google's opt-out flag off the
	// live domain, since this doesn't reach Partytown's worker).
	blockedUrlPatterns: ['*googletagmanager.com*', '*google-analytics.com*'],
});

// Partytown's service worker sometimes messages a page as it enters the
// back/forward cache, which evicts it. Chrome rates this "Not actionable",
// so it warns instead of failing at random.
config.ci.assert.assertMatrix[0].assertions['bf-cache'] = 'warn';

export default config;
