// Identity data shared by the pages, the meta tags, the JSON-LD and /llms.txt.
// Keep the spelling, the description and the links identical to galeed.link:
// search engines and AI answer engines match a person by name, @id, sameAs
// and description.
export const SITE_URL = 'https://galeedgutierrez.com';
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
/** First commit of the site, for the ProfilePage `dateCreated`. */
export const SITE_CREATED = '2022-04-01T19:24:19-03:00';

export const person = {
	name: 'Galeed Gutierrez',
	alternateName: ['Galeed', 'Galeed Gutiérrez'],
	jobTitle: 'Frontend developer',
	description:
		'Desarrollador frontend en Jujuy, Argentina. React, Astro y TypeScript.',
	region: 'Jujuy',
	country: 'Argentina',
	email: 'galeedgutierrez@hotmail.com',
	xHandle: '@gutierrezgaleed',
	socialLinks: {
		github: 'https://github.com/galeedgutierrez',
		linkedin: 'https://www.linkedin.com/in/galeedgutierrez',
		x: 'https://x.com/gutierrezgaleed',
		linkHub: 'https://galeed.link',
		// Lists the Platzi certificates.
		platzi: 'https://platzi.com/p/galeedgutierrez/',
	},
	occupation: {
		name: 'Desarrollador frontend',
		description:
			'Interfaces web con React, Astro y TypeScript, con foco en accesibilidad y rendimiento.',
	},
} as const;
