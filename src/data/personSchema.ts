import type { Person, ProfilePage } from 'schema-dts';

import type { EducationSchema } from '@/data/educationSchema';
import {
	person,
	PERSON_ID,
	SITE_CREATED,
	SITE_URL,
	WEBSITE_ID,
} from '@/data/site';

interface PersonSchemaInput {
	/** Root-relative URL of the portrait, resolved against the site origin. */
	imageUrl: string;
	/** The technologies the Stack section lists. */
	knowsAbout: string[];
	/** The Formación section as Person properties (`buildEducationSchema`). */
	education: EducationSchema;
}

/**
 * The Person node every page carries. Same name, description and sameAs as
 * galeed.link, so search and AI answer engines merge both into one entity.
 * @param input - The portrait URL, the technologies and the studies.
 * @returns The Person node.
 */
export const buildPersonSchema = ({
	imageUrl,
	knowsAbout,
	education,
}: PersonSchemaInput): Person & { '@id': string; sameAs: string[] } => {
	const [givenName, ...familyNames] = person.name.split(' ');

	return {
		'@type': 'Person',
		'@id': PERSON_ID,
		name: person.name,
		alternateName: [...person.alternateName],
		givenName,
		familyName: familyNames.join(' '),
		url: `${SITE_URL}/`,
		image: new URL(imageUrl, SITE_URL).href,
		jobTitle: person.jobTitle,
		description: person.description,
		email: `mailto:${person.email}`,
		address: {
			'@type': 'PostalAddress',
			addressRegion: person.region,
			addressCountry: 'AR',
		},
		nationality: { '@type': 'Country', name: person.country },
		sameAs: Object.values(person.socialLinks),
		knowsAbout,
		knowsLanguage: 'es',
		hasOccupation: {
			'@type': 'Occupation',
			name: person.occupation.name,
			description: person.occupation.description,
			occupationLocation: { '@type': 'Country', name: person.country },
		},
		...education,
	};
};

interface ProfilePageInput {
	url: string;
	title: string;
	description: string;
	/** Last content commit, as ISO 8601. */
	dateModified: string;
	/** `@id`s of the works the page shows. */
	mentions: string[];
}

/**
 * The home as a ProfilePage about the Person (Google's profile-page rich
 * result; also what AI answer engines read first).
 * @param input - The page's URL, title, description, date and works.
 * @returns The ProfilePage node.
 */
export const buildProfilePageSchema = ({
	url,
	title,
	description,
	dateModified,
	mentions,
}: ProfilePageInput): ProfilePage & { '@id': string } => ({
	'@type': 'ProfilePage',
	'@id': `${SITE_URL}/#profile`,
	url,
	name: title,
	description,
	inLanguage: 'es-AR',
	isPartOf: { '@id': WEBSITE_ID },
	dateCreated: SITE_CREATED,
	dateModified,
	mainEntity: { '@id': PERSON_ID },
	mentions: mentions.map((id) => ({ '@id': id })),
});
