import { describe, expect, it } from 'vitest';

import {
	MAX_SEARCH_DESCRIPTION,
	toSearchDescription,
} from '@/data/projectMeta';
import { getProjects, type ProjectEntry } from '@/data/projects';

const words = { madeWith: 'con', lang: 'es' };
const projects = getProjects();
const byTitle = (title: string): ProjectEntry => {
	const project = projects.find((entry) => entry.title === title);

	if (!project) {
		throw new Error(`No project titled ${title}`);
	}

	return project;
};

describe('toSearchDescription', () => {
	it('adds the course, the platform and the stack to a short lab description', () => {
		const blog = {
			...byTitle('Mi blog'),
			description: 'Maquetación de un blog personal.',
		};

		expect(toSearchDescription(blog, words)).toBe(
			'Maquetación de un blog personal. Curso Práctico de Maquetación en CSS (Platzi), con Pug, Sass, HTML y CSS.',
		);
	});

	it('leaves out the technologies the description already names', () => {
		const blog = {
			...byTitle('Mi blog'),
			description: 'Maquetación de un blog personal con Pug y Sass.',
		};

		expect(toSearchDescription(blog, words)).toBe(
			'Maquetación de un blog personal con Pug y Sass. Curso Práctico de Maquetación en CSS (Platzi), con HTML y CSS.',
		);
	});

	it('cuts a long description at a whole word, with an ellipsis', () => {
		const shop = {
			...byTitle('Shop.co'),
			description:
				'Tienda online del trabajo integrador de Analista Programador Universitario, con inicio de sesión, rutas protegidas, favoritos y carga, edición y borrado de productos.',
		};
		const text = toSearchDescription(shop, words);

		expect(text.length).toBeLessThanOrEqual(MAX_SEARCH_DESCRIPTION);
		expect(text.endsWith('…')).toBe(true);
		expect(shop.description.startsWith(text.slice(0, -1))).toBe(true);
		expect(shop.description.charAt(text.length - 1)).toBe(' ');
	});

	it('keeps a freelance description that already fits as it is', () => {
		const project = {
			...byTitle('YouTube Downloader'),
			description: 'Una descripción corta.',
		};

		expect(toSearchDescription(project, words)).toBe(
			'Una descripción corta.',
		);
	});

	it('drops the stack before the course when both do not fit', () => {
		const description = 'Maquetación de un blog personal. '
			.repeat(3)
			.trim();
		const blog = { ...byTitle('Mi blog'), description };

		expect(toSearchDescription(blog, words)).toBe(
			`${description} Curso Práctico de Maquetación en CSS (Platzi).`,
		);
	});

	it('drops the course before cutting a description that fits', () => {
		const description = 'Maquetación de un blog personal. '
			.repeat(4)
			.trim();
		const blog = { ...byTitle('Mi blog'), description };

		expect(toSearchDescription(blog, words)).toBe(description);
	});

	it('keeps every project page within the length search engines show', () => {
		const tooLong = projects
			.filter(
				(project) =>
					toSearchDescription(project, words).length >
					MAX_SEARCH_DESCRIPTION,
			)
			.map(({ title }) => title);

		expect(tooLong).toStrictEqual([]);
	});
});
