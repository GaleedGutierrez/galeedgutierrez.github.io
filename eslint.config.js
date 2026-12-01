import { galeed } from '@galeedgutierrez/eslint-config';

export default galeed({
	tsconfigRootDir: import.meta.dirname,
	// Leftovers of the previous Pug/Sass site and local design explorations:
	// not part of the Astro build.
	ignores: [
		'.codegraph/**',
		'assets/**',
		'html/**',
		'design/**',
		'sprites/**',
		'odd/**',
	],
});
