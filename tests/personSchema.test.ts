import { describe, expect, it } from 'vitest';

import { buildPersonSchema, buildProfilePageSchema } from '@/data/personSchema';
import { person, PERSON_ID, SITE_URL, WEBSITE_ID } from '@/data/site';

describe('buildPersonSchema', () => {
	const node = buildPersonSchema({
		imageUrl: '/_astro/me-large.abc123.webp',
		knowsAbout: ['Astro', 'React'],
		education: { affiliation: [], alumniOf: [], hasCredential: [] },
	});

	it('describes the Person with the same identity as galeed.link', () => {
		expect(node).toMatchObject({
			'@type': 'Person',
			'@id': PERSON_ID,
			name: 'Galeed Gutierrez',
			givenName: 'Galeed',
			familyName: 'Gutierrez',
			description: person.description,
			jobTitle: person.jobTitle,
			url: `${SITE_URL}/`,
			image: `${SITE_URL}/_astro/me-large.abc123.webp`,
			knowsAbout: ['Astro', 'React'],
			knowsLanguage: 'es',
			nationality: { '@type': 'Country', name: 'Argentina' },
			hasOccupation: {
				'@type': 'Occupation',
				name: person.occupation.name,
			},
		});
	});

	it('links every profile in sameAs, galeed.link included', () => {
		expect(node.sameAs).toStrictEqual(Object.values(person.socialLinks));
		expect(node.sameAs).toContain('https://galeed.link');
	});
});

describe('buildProfilePageSchema', () => {
	it('makes the home a ProfilePage about the Person, mentioning the works shown', () => {
		expect(
			buildProfilePageSchema({
				url: `${SITE_URL}/`,
				title: 'Galeed Gutierrez',
				description: 'Portfolio.',
				dateModified: '2026-12-01T00:00:00.000Z',
				mentions: [
					`${SITE_URL}/blog/personal-projects/29/shop-co/#work`,
				],
			}),
		).toStrictEqual({
			'@type': 'ProfilePage',
			'@id': `${SITE_URL}/#profile`,
			url: `${SITE_URL}/`,
			name: 'Galeed Gutierrez',
			description: 'Portfolio.',
			inLanguage: 'es-AR',
			isPartOf: { '@id': WEBSITE_ID },
			dateCreated: '2022-04-01T19:24:19-03:00',
			dateModified: '2026-12-01T00:00:00.000Z',
			mainEntity: { '@id': PERSON_ID },
			mentions: [
				{
					'@id': `${SITE_URL}/blog/personal-projects/29/shop-co/#work`,
				},
			],
		});
	});
});
