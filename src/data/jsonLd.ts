import type { Thing } from 'schema-dts';

/**
 * The page's JSON-LD, ready to print inside its script element. Only `<` is
 * escaped, as JSON: a script element doesn't decode HTML entities, so an
 * `&quot;` would reach search engines as part of the text.
 * @param nodes - The nodes of the page's graph.
 * @returns The serialized graph.
 */
export const serializeJsonLd = (nodes: Thing[]): string =>
	JSON.stringify({
		'@context': 'https://schema.org',
		'@graph': nodes,
	}).replaceAll('<', String.raw`\u003c`);
