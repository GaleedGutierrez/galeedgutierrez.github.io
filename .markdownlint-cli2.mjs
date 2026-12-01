import { markdownlint } from '@galeedgutierrez/frontend-config/markdownlint';

export default markdownlint({
	ignores: [
		// Impeccable's copies for Copilot: third-party files, installed as-is.
		'.github/agents/**',
		'.github/skills/**',
		// This repo's own: tool-written design briefs and ODD logbooks, and the
		// old site's untracked leftovers.
		'.impeccable/**',
		'odd/**',
		'design/**',
		'sprites/**',
	],
});
