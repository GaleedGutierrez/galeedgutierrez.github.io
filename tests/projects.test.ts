import {
	freelanceProjects,
	openSourceProjects,
	personalProjects,
} from '@galeedgutierrez/shared-assets';
import { describe, expect, it } from 'vitest';

import {
	getArchivedLabProjects,
	getFeaturedProjects,
	getProjects,
	getProjectsByKind,
	getSelectedLabProjects,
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
			personalProjects.length +
				freelanceProjects.length +
				openSourceProjects.length,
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

	it("carries a freelance client's testimonials, word for word", () => {
		for (const source of freelanceProjects) {
			const entry = projects.find(
				(project) =>
					project.kind === 'freelance' && project.id === source.id,
			);

			expect(entry).toBeDefined();
			expect(entry?.testimonials).toStrictEqual(source.testimonials);
		}

		expect(
			projects.some((project) => (project.testimonials ?? []).length > 0),
		).toBe(true);
	});

	it('routes open-source projects under /blog/open-source-projects/', () => {
		const openSource = projects.filter(
			(project) => project.kind === 'open-source',
		);

		expect(openSource.length).toBeGreaterThan(0);

		for (const project of openSource) {
			expect(project.path).toBe(
				`/blog/open-source-projects/${String(project.id)}/${project.slug}/`,
			);
		}
	});

	it('links an open-source project to its merged pull requests', () => {
		const [velada] = getProjectsByKind('open-source');

		expect(velada?.pullRequests).toStrictEqual([
			{
				number: 1004,
				url: 'https://github.com/midudev/la-velada-web-oficial/pull/1004',
			},
		]);
		expect(velada?.context).toBe('midudev/la-velada-web-oficial');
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

const key = ({ kind, id }: { kind: string; id: number }): string =>
	`${kind}:${String(id)}`;

describe('getProjectsByKind', () => {
	it('splits every project into exactly one kind', () => {
		const kinds = ['freelance', 'open-source', 'personal'] as const;
		const split = kinds.flatMap((kind) => getProjectsByKind(kind));

		expect(split).toHaveLength(getProjects().length);
	});
});

describe('getSelectedLabProjects', () => {
	it('returns the hand-picked course and degree projects in their order', () => {
		expect(
			getSelectedLabProjects().map((project) => key(project)),
		).toStrictEqual([
			'personal:29',
			'personal:28',
			'personal:27',
			'personal:26',
			'personal:24',
		]);
	});
});

describe('getArchivedLabProjects', () => {
	it('holds every course and degree project the selection leaves out, newest first', () => {
		const selected = new Set(
			getSelectedLabProjects().map((project) => key(project)),
		);
		const rest = getProjectsByKind('personal').filter(
			(project) => !selected.has(key(project)),
		);

		expect(
			getArchivedLabProjects().map((project) => key(project)),
		).toStrictEqual(rest.map((project) => key(project)));
	});
});

describe('getFeaturedProjects', () => {
	it('shows one project of each kind before the course and degree projects', () => {
		expect(
			getFeaturedProjects(4).map((project) => key(project)),
		).toStrictEqual([
			'freelance:0',
			'open-source:0',
			'personal:29',
			'personal:28',
		]);
	});
});
