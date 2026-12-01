import { describe, expect, it } from 'vitest';

import type { ProjectEntry } from '@/data/projects';
import { buildProjectSchema } from '@/data/projectSchema';
import { PERSON_ID, SITE_URL } from '@/data/site';

const project = {
	id: 29,
	kind: 'personal',
	slug: 'shop-co',
	path: '/blog/personal-projects/29/shop-co/',
	title: 'Shop.co',
	description: 'E-commerce.',
	technologies: [{ name: 'React' }, { name: 'TypeScript' }],
	date: new Date('2025-03-01T03:00:00.000Z'),
	context: 'Curso · Platzi',
	isHighlighted: false,
} as unknown as ProjectEntry;

/**
 * Serializes the node the way the page does, so `undefined` fields are
 * dropped exactly as they are in the JSON-LD.
 * @param input - The builder input.
 * @returns The node as published.
 */
const build = (
	input: Parameters<typeof buildProjectSchema>[0],
): Record<string, unknown> =>
	// eslint-disable-next-line unicorn/prefer-structured-clone -- the point is JSON serialization, not a clone
	JSON.parse(JSON.stringify(buildProjectSchema(input))) as Record<
		string,
		unknown
	>;

describe('buildProjectSchema', () => {
	it('marks the project as created by the Person, with an absolute image', () => {
		expect(
			build({ project, imageUrl: '/_astro/shop.abc123_Z1x.webp' }),
		).toStrictEqual({
			'@type': 'CreativeWork',
			'@id': `${SITE_URL}/blog/personal-projects/29/shop-co/#work`,
			url: `${SITE_URL}/blog/personal-projects/29/shop-co/`,
			name: 'Shop.co',
			description: 'E-commerce.',
			dateCreated: '2025-03-01T03:00:00.000Z',
			creator: { '@id': PERSON_ID },
			keywords: 'React, TypeScript',
			image: `${SITE_URL}/_astro/shop.abc123_Z1x.webp`,
		});
	});

	it('gives the node a fragment @id without spaces or accents', () => {
		const node = build({ project });

		expect(node['@id']).toBe(`${String(node.url)}#work`);
		expect(String(node['@id'])).toMatch(/^https:\/\/[\w.\/\-]+#work$/v);
		expect(node.creator).toStrictEqual({ '@id': PERSON_ID });
	});

	it('leaves the image out when the project has none', () => {
		expect(build({ project })).not.toHaveProperty('image');
	});
});
