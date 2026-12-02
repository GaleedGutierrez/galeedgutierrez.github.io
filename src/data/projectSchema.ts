import type { CreativeWork } from 'schema-dts';

import type { ProjectEntry } from '@/data/projects';
import { PERSON_ID, SITE_URL } from '@/data/site';

interface ProjectSchemaInput {
	project: ProjectEntry;
	/** Root-relative URL of the screenshot, resolved against the site origin. */
	imageUrl?: string;
}

/**
 * The `@id` of a project's CreativeWork node, so other pages can point at it.
 * @param path - Route of the project page.
 * @returns The node's `@id`.
 */
export const projectWorkId = (path: string): string =>
	`${new URL(path, SITE_URL).href}#work`;

/**
 * The project's JSON-LD node. Built from the entry the page shows, so the
 * markup never claims more than the page does. Points back to the Person by
 * `@id`.
 * @param input - The project entry and its optimized screenshot URL.
 * @returns The CreativeWork node.
 */
export const buildProjectSchema = ({
	project,
	imageUrl,
}: ProjectSchemaInput): CreativeWork & { '@id': string } => {
	const url = new URL(project.path, SITE_URL).href;

	return {
		'@type': 'CreativeWork',
		'@id': projectWorkId(project.path),
		url,
		name: project.title,
		description: project.description,
		dateCreated: project.date.toISOString(),
		creator: { '@id': PERSON_ID },
		keywords: project.technologies.map(({ name }) => name).join(', '),
		image: imageUrl ? new URL(imageUrl, SITE_URL).href : undefined,
	};
};
