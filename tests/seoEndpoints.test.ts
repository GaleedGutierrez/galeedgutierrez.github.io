import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { getProjects } from '@/data/projects';
import { person, SITE_URL } from '@/data/site';
import { THEME_COLORS } from '@/data/themeColors';
import { GET as getLlms } from '@/pages/llms.txt';
import { GET as getManifest } from '@/pages/site.webmanifest';

type Route = typeof getLlms;

/**
 * Calls a prerendered route. Neither reads the request context.
 * @param route - The route's GET handler.
 * @returns The route's response.
 */
const call = async (route: Route): Promise<Response> =>
	route({} as Parameters<Route>[0]);

/**
 * The response body of a route as text.
 * @param route - The route's GET handler.
 * @returns The body.
 */
const textOf = async (route: Route): Promise<string> => {
	const response = await call(route);

	return response.text();
};

describe('/llms.txt', () => {
	it('is Markdown served as UTF-8 plain text', async () => {
		const response = await call(getLlms);

		expect(response.headers.get('Content-Type')).toBe(
			'text/plain; charset=utf-8',
		);
	});

	it('opens with the name and the canonical description', async () => {
		const text = await textOf(getLlms);

		expect(
			text.startsWith(`# ${person.name}\n\n> ${person.description}\n`),
		).toBe(true);
	});

	it('links every project page and the contact', async () => {
		const text = await textOf(getLlms);

		for (const project of getProjects()) {
			expect(text).toContain(`(${new URL(project.path, SITE_URL).href})`);
		}

		expect(text).toContain(`(mailto:${person.email})`);
		expect(text).toContain(`(${person.socialLinks.linkHub})`);
	});
});

describe('/llms.txt testimonials', () => {
	it('quotes each client testimonial word for word, with its author', async () => {
		const text = await textOf(getLlms);
		const quoted = getProjects().flatMap(
			({ testimonials }) => testimonials ?? [],
		);

		expect(quoted.length).toBeGreaterThan(0);

		for (const { author, role, text: words } of quoted) {
			expect(text).toContain(`(${author}, ${role}): “${words}”`);
		}
	});
});

describe('/site.webmanifest', () => {
	it('names the site after the Person and opens the home', async () => {
		const response = await call(getManifest);
		const manifest = JSON.parse(await response.text()) as unknown;

		expect(response.headers.get('Content-Type')).toBe(
			'application/manifest+json',
		);
		/* eslint-disable camelcase -- the web manifest spec names its keys in snake_case */
		expect(manifest).toMatchObject({
			id: '/',
			start_url: '/',
			name: person.name,
			description: person.description,
			lang: 'es',
			theme_color: THEME_COLORS.dark,
			background_color: THEME_COLORS.dark,
		});
		/* eslint-enable camelcase */
	});
});

describe('robots.txt', () => {
	const robots = readFileSync('public/robots.txt', 'utf8');

	it('allows search and AI answers, but not training', () => {
		expect(robots).toContain(
			'Content-Signal: search=yes, ai-input=yes, ai-train=no',
		);
	});

	it('keeps source maps out of the index', () => {
		expect(robots).toContain('Disallow: /*.js.map');
	});
});
