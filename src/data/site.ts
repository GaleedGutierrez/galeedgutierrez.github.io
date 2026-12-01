// Identity data shared by the pages, the meta tags and the JSON-LD. Keep the
// spelling and the links identical to galeed.link: search engines match a
// person by name and sameAs.
export const SITE_URL = 'https://galeedgutierrez.com';
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const person = {
	name: 'Galeed Gutierrez',
	alternateName: ['Galeed', 'Galeed Gutiérrez'],
	jobTitle: 'Frontend developer',
	region: 'Jujuy',
	country: 'Argentina',
	email: 'galeedeveloper@gmail.com',
	socialLinks: {
		github: 'https://github.com/galeedgutierrez',
		linkedin: 'https://www.linkedin.com/in/galeedgutierrez',
		x: 'https://x.com/gutierrezgaleed',
		linkHub: 'https://galeed.link',
	},
} as const;
