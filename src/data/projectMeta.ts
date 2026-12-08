import type { ProjectEntry } from '@/data/projects';

/** Longest meta description search engines show without cutting it. */
export const MAX_SEARCH_DESCRIPTION = 160;

/** The dictionary words the search description is built with. */
interface SearchDescriptionWords {
	/** Joins the stack to the course, e.g. "con". */
	madeWith: string;
	/** The page language, for the list of technologies ("A, B y C"). */
	lang: string;
}

/**
 * Cuts text to a length at a whole word, ending in an ellipsis.
 * @param text - The text to cut.
 * @param max - The longest result, ellipsis included.
 * @returns The text as it is when it fits, otherwise cut.
 */
const clamp = (text: string, max: number): string => {
	if (text.length <= max) {
		return text;
	}

	const cut = text.slice(0, max - 1);
	const lastSpace = cut.lastIndexOf(' ');

	return `${cut.slice(0, lastSpace).replace(/[\s,.;:–-]+$/u, '')}…`;
};

/**
 * The meta description of a project page. A course or degree project adds
 * its course, platform and the technologies its description doesn't name,
 * so a one-line description still tells a search result what was practiced.
 * What doesn't fit goes first: the stack, then the course; the description
 * itself is cut only when it is too long on its own.
 * @param project - The project entry.
 * @param words - The dictionary words and the page language.
 * @returns The description, at most {@link MAX_SEARCH_DESCRIPTION} long.
 */
export const toSearchDescription = (
	project: ProjectEntry,
	{ madeWith, lang }: SearchDescriptionWords,
): string => {
	const { description, course } = project;
	const candidates: string[] = [];

	if (course) {
		const named = description.toLowerCase();
		const stack = project.technologies
			.map(({ name }) => name)
			.filter((name) => !named.includes(name.toLowerCase()));
		const source = `${course.name} (${course.platform})`;

		if (stack.length > 0) {
			const list = new Intl.ListFormat(lang, {
				type: 'conjunction',
			}).format(stack);

			candidates.push(`${description} ${source}, ${madeWith} ${list}.`);
		}

		candidates.push(`${description} ${source}.`);
	}

	return (
		candidates.find((text) => text.length <= MAX_SEARCH_DESCRIPTION) ??
		clamp(description, MAX_SEARCH_DESCRIPTION)
	);
};
