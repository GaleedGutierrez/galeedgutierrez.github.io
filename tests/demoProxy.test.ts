import { readFileSync } from 'node:fs';

import { parseConfigFileTextToJson } from 'typescript';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getProjects } from '@/data/projects';
import worker from '@/worker';

const SITE = 'https://galeedgutierrez.com';
const PAGES = 'https://galeedgutierrez.github.io';

/** The route patterns that send a request to the Worker before the assets. */
const workerRoutes = (): string[] => {
	const { config } = parseConfigFileTextToJson(
		'wrangler.jsonc',
		readFileSync('wrangler.jsonc', 'utf8'),
	) as { config: { assets: { run_worker_first: string[] } } };

	return config.assets.run_worker_first;
};

/**
 * @param body - The response body.
 * @param init - Its status and headers.
 * @returns A fetch stand-in that always answers with that response.
 */
const answer =
	(body: string | undefined, init: ResponseInit) => (): Promise<Response> =>
		Promise.resolve(new Response(body, init));

/** Stands in for the static assets: every path is the 404 page. */
const bindings = {
	ASSETS: { fetch: vi.fn(answer('404 page', { status: 404 })) },
};

afterEach(() => {
	vi.unstubAllGlobals();
	vi.clearAllMocks();
});

describe('demo routes', () => {
	it('route every demo on the site domain to the Worker', () => {
		const routes = workerRoutes();
		const demos = getProjects()
			.map(({ liveUrl }) => liveUrl)
			.filter((url) => url?.startsWith(`${SITE}/`));

		expect(demos.length).toBeGreaterThan(0);

		for (const demo of demos) {
			const repository = new URL(demo ?? '').pathname
				.split('/')
				.find(Boolean);

			expect(routes).toContain(`/${repository}*`);
		}
	});
});

describe('demo proxy', () => {
	it('serves the demo from GitHub Pages, path and query kept', async () => {
		const upstream = vi.fn(answer('demo', { status: 200 }));

		vi.stubGlobal('fetch', upstream);

		const response = await worker.fetch(
			new Request(`${SITE}/Curso-de-React-js-2023/?filter=all`),
			bindings,
		);

		expect(upstream).toHaveBeenCalledWith(
			new URL(`${PAGES}/Curso-de-React-js-2023/?filter=all`),
			expect.objectContaining({ redirect: 'manual' }),
		);
		expect(response.status).toBe(200);
		expect(await response.text()).toBe('demo');
	});

	it('lets search engines index the demos', async () => {
		vi.stubGlobal('fetch', vi.fn(answer('demo', { status: 200 })));

		const response = await worker.fetch(
			new Request(`${SITE}/Brand-Platzi/`),
			bindings,
		);

		expect(response.headers.has('x-robots-tag')).toBe(false);
	});

	it.each([
		['/Brand-Platzi/', '/Brand-Platzi/'],
		['/Brand-Platzi/index.html', '/Brand-Platzi/'],
		['/Brand-Platzi/about.html?from=home', '/Brand-Platzi/about.html'],
	])(
		'names the site domain as the canonical of %s',
		async (path, canonical) => {
			const html = { 'content-type': 'text/html; charset=utf-8' };
			const stale = `<link rel="canonical" href="${PAGES}/Brand-Platzi/" />`;
			const styles = '<link rel="stylesheet" href="style.css" />';

			vi.stubGlobal(
				'fetch',
				vi.fn(
					answer(`${stale}${styles}`, { status: 200, headers: html }),
				),
			);

			const response = await worker.fetch(
				new Request(`${SITE}${path}`),
				bindings,
			);

			expect(response.headers.get('link')).toBe(
				`<${SITE}${canonical}>; rel="canonical"`,
			);
			expect(await response.text()).toBe(styles);
		},
	);

	it('passes a file that is not a page through unchanged', async () => {
		const script = 'const tag = \'<link rel="canonical" href="/" />\';';

		vi.stubGlobal(
			'fetch',
			vi.fn(
				answer(script, {
					status: 200,
					headers: { 'content-type': 'application/javascript' },
				}),
			),
		);

		const response = await worker.fetch(
			new Request(`${SITE}/Brand-Platzi/index.js`),
			bindings,
		);

		expect(response.headers.has('link')).toBe(false);
		expect(await response.text()).toBe(script);
	});

	it('keeps a GitHub Pages redirect on the site domain', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(
				answer(undefined, {
					status: 301,
					headers: { location: `${PAGES}/Brand/` },
				}),
			),
		);

		const response = await worker.fetch(
			new Request(`${SITE}/Brand`),
			bindings,
		);

		expect(response.status).toBe(301);
		expect(response.headers.get('location')).toBe(`${SITE}/Brand/`);
	});

	it('leaves a redirect to a look-alike host untouched', async () => {
		const elsewhere = `${PAGES}.example.com/Brand/`;

		vi.stubGlobal(
			'fetch',
			vi.fn(
				answer(undefined, {
					status: 301,
					headers: { location: elsewhere },
				}),
			),
		);

		const response = await worker.fetch(
			new Request(`${SITE}/Brand`),
			bindings,
		);

		expect(response.headers.get('location')).toBe(elsewhere);
	});

	it('answers 405 to any method but GET and HEAD', async () => {
		const upstream = vi.fn(answer('demo', { status: 200 }));

		vi.stubGlobal('fetch', upstream);

		const response = await worker.fetch(
			new Request(`${SITE}/Brand-Platzi/`, { method: 'POST', body: 'x' }),
			bindings,
		);

		expect(upstream).not.toHaveBeenCalled();
		expect(response.status).toBe(405);
		expect(response.headers.get('allow')).toBe('GET, HEAD');
	});

	it('falls back to the site 404 page when GitHub Pages has no demo', async () => {
		vi.stubGlobal('fetch', vi.fn(answer('missing', { status: 404 })));

		const request = new Request(`${SITE}/Brand/missing/`);
		const response = await worker.fetch(request, bindings);

		expect(bindings.ASSETS.fetch).toHaveBeenCalledWith(request);
		expect(response.status).toBe(404);
		expect(await response.text()).toBe('404 page');
	});
});
