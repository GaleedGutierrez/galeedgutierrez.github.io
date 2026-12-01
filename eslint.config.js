import { galeed } from '@galeedgutierrez/eslint-config';

export default galeed({
	tsconfigRootDir: import.meta.dirname,
	// Impeccable's copies for Copilot and Codex: third-party files, installed
	// as-is (the shared config already skips .agents/ and .claude/).
	// Then this repo's own: the CodeGraph index, the old site's untracked
	// leftovers and the ODD feature logbooks.
	ignores: [
		'.codex/**',
		'.github/agents/**',
		'.github/hooks/**',
		'.github/skills/**',
		'.codegraph/**',
		'design/**',
		'sprites/**',
		'odd/**',
	],
});
