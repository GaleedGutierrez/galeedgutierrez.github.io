import { describe, expect, it } from 'vitest';

import { getProjects } from '@/data/projects';
import { toSafeUrl } from '@/utils/safeUrl';

describe('toSafeUrl', () => {
	// eslint-disable-next-line unicorn/prefer-https -- plain http must stay allowed
	it.each(['https://galeedgutierrez.com/', 'http://example.com/a?b=c'])(
		'keeps the http(s) URL %s',
		(value) => {
			expect(toSafeUrl(value)).toBe(value);
		},
	);

	it.each([
		'javascript:alert(1)',
		'JavaScript:alert(1)',
		' javascript:alert(1)',
		'java\tscript:alert(1)',
		'data:text/html,<script>alert(1)</script>',
		'vbscript:msgbox(1)',
		'mailto:someone@example.com',
		'/relative/path',
		'not a url',
		'',
		undefined,
	])('drops %s', (value) => {
		expect(toSafeUrl(value)).toBeUndefined();
	});
});

describe('project links', () => {
	it('only reach an href as absolute http(s) URLs', () => {
		const links = getProjects().flatMap(({ liveUrl, repositoryUrl }) => [
			liveUrl,
			repositoryUrl,
		]);

		for (const link of links) {
			expect(link === undefined || toSafeUrl(link) === link).toBe(true);
		}
	});
});
