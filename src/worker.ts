// The Worker in front of the static assets. It only runs for the paths listed
// in wrangler.jsonc `assets.run_worker_first`: the course and lab demos that
// GitHub Pages used to serve under galeedgutierrez.com/<repository>/. Every
// other path is a static asset and never reaches this code.

/**
 * Where the demos live: GitHub Pages of the user site, with no custom domain.
 * Setting galeedgutierrez.com as its custom domain again would make GitHub
 * redirect every demo back here, in a loop.
 */
const PAGES_ORIGIN = 'https://galeedgutierrez.github.io';

interface Bindings {
	/** The static assets binding (dist/), with its 404 page. */
	ASSETS: { fetch: (request: Request) => Promise<Response> };
}

export default {
	/**
	 * Serves a demo from GitHub Pages under the site's own domain.
	 * @param request - A request for a demo path.
	 * @param bindings - The Worker bindings.
	 * @returns The demo, a redirect kept on the site's domain, the site's 404
	 * page when GitHub Pages has nothing at that path, or a 405 for a method
	 * other than GET and HEAD.
	 */
	async fetch(request: Request, bindings: Bindings): Promise<Response> {
		// The demos are static pages: nothing else has a body to pass on.
		if (request.method !== 'GET' && request.method !== 'HEAD') {
			return new Response(undefined, {
				status: 405,
				headers: { allow: 'GET, HEAD' },
			});
		}

		const url = new URL(request.url);
		const upstream = await fetch(
			new URL(url.pathname + url.search, PAGES_ORIGIN),
			// A redirect is passed on, not followed, so the browser stays on
			// galeedgutierrez.com.
			{ method: request.method, redirect: 'manual' },
		);

		if (upstream.status === 404) {
			return bindings.ASSETS.fetch(request);
		}

		const response = new Response(upstream.body, upstream);
		const location = response.headers.get('location');

		// Course exercises, some of them clones of other sites: open to
		// visitors, out of search results. Not a robots.txt rule, which would
		// keep crawlers from ever reading this header.
		response.headers.set('x-robots-tag', 'noindex');

		// Compares parsed origins, not strings: a prefix check would also
		// rewrite a host such as galeedgutierrez.github.io.example.com.
		if (location) {
			const target = new URL(location, PAGES_ORIGIN);

			if (target.origin === PAGES_ORIGIN) {
				response.headers.set(
					'location',
					url.origin + target.pathname + target.search + target.hash,
				);
			}
		}

		return response;
	},
};
