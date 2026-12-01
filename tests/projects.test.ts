import {
	freelanceProjects,
	personalProjects,
} from '@galeedgutierrez/shared-assets';
import { describe, expect, it } from 'vitest';

import {
	getFeaturedProjects,
	getProjects,
	pathFromUrl,
	slugify,
} from '@/data/projects';

describe('slugify', () => {
	it('lowercases, strips accents and joins words with hyphens', () => {
		expect(slugify('Maquetación  Mobile-First: CSS & Grid')).toBe(
			'maquetacion-mobile-first-css-grid',
		);
	});
});

describe('pathFromUrl', () => {
	it('uses the pathname of a URL on this site', () => {
		expect(
			pathFromUrl(
				'https://galeedgutierrez.com/blog/personal-projects/29/shop-co/',
				'/fallback/',
			),
		).toBe('/blog/personal-projects/29/shop-co/');
	});

	it('adds the trailing slash the site uses', () => {
		expect(
			pathFromUrl(
				'https://galeedgutierrez.com/blog/personal-projects/1/a',
				'/fallback/',
			),
		).toBe('/blog/personal-projects/1/a/');
	});

	it('falls back for another host, the root path or an invalid URL', () => {
		expect(pathFromUrl('https://example.com/blog/x/', '/fallback/')).toBe(
			'/fallback/',
		);
		expect(pathFromUrl('https://galeedgutierrez.com/', '/fallback/')).toBe(
			'/fallback/',
		);
		expect(pathFromUrl('not a url', '/fallback/')).toBe('/fallback/');
	});
});

describe('getProjects', () => {
	const projects = getProjects();

	it('includes every personal and freelance project', () => {
		expect(projects).toHaveLength(
			personalProjects.length + freelanceProjects.length,
		);
	});

	it('gives every project a unique path', () => {
		const paths = new Set(projects.map((project) => project.path));

		expect(paths.size).toBe(projects.length);
	});

	it('routes personal projects to their blogPostUrl path', () => {
		const [first] = personalProjects;
		const entry = projects.find(
			(project) =>
				project.kind === 'personal' && project.id === first?.id,
		);

		expect(entry?.path).toBe(new URL(first?.blogPostUrl ?? '').pathname);
	});

	it('routes freelance projects under /blog/freelance-projects/', () => {
		const freelance = projects.filter(
			(project) => project.kind === 'freelance',
		);

		expect(freelance.length).toBeGreaterThan(0);

		for (const project of freelance) {
			expect(project.path).toBe(
				`/blog/freelance-projects/${String(project.id)}/${project.slug}/`,
			);
		}
	});

	it('puts every project page under /blog/', () => {
		for (const project of projects) {
			expect(project.path.startsWith('/blog/')).toBe(true);
		}
	});

	it('sorts projects newest first', () => {
		const times = projects.map((project) => project.date.getTime());

		expect(times).toStrictEqual(times.toSorted((a, b) => b - a));
	});
});

describe('getFeaturedProjects', () => {
	it('returns the requested number of projects, freelance work first', () => {
		const featured = getFeaturedProjects(4);

		expect(featured).toHaveLength(4);
		expect(featured[0]?.kind).toBe('freelance');
	});
});
