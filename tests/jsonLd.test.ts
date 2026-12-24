import { describe, expect, it } from 'vitest';

import { serializeJsonLd } from '@/data/jsonLd';

describe('serializeJsonLd', () => {
	it('keeps quotes, apostrophes and ampersands as written', () => {
		const name = `Escuela "Escolástico Zegada" & Rock 'n' Roll`;
		const json = serializeJsonLd([{ '@type': 'HighSchool', name }]);

		expect(json).not.toContain('&quot;');
		expect(JSON.parse(json)).toStrictEqual({
			'@context': 'https://schema.org',
			'@graph': [{ '@type': 'HighSchool', name }],
		});
	});

	it('cannot close the script element it is printed in', () => {
		const name = '</script><script>alert(1)</script>';
		const json = serializeJsonLd([{ '@type': 'Thing', name }]);

		expect(json).not.toContain('<');
		expect(JSON.parse(json)).toHaveProperty(['@graph', 0, 'name'], name);
	});
});
