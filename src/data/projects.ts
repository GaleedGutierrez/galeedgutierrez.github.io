import {
	type FreelanceProject,
	freelanceProjects,
	type PersonalProject,
	personalProjects,
	type ProjectResults,
	type Screenshot,
	type Technology,
} from '@galeedgutierrez/shared-assets';

import { SITE_URL } from '@/data/site';
import { toSafeUrl } from '@/utils/safeUrl';

type ProjectKind = 'personal' | 'freelance';

/** The parts of a freelance project told as a case on its page. */
interface ProjectCase {
	challenges: string[];
	solutions: string[];
	lessons: string[];
	results?: ProjectResults;
}

/** One project, personal or freelance, in the shape every page reads. */
export interface ProjectEntry {
	id: number;
	kind: ProjectKind;
	slug: string;
	/** Route of the project page, with the trailing slash. */
	path: string;
	title: string;
	description: string;
	technologies: Technology[];
	screenshot: Screenshot;
	date: Date;
	/** Where the work came from: a course, a degree or a client's industry. */
	context: string;
	/** The role Galeed had, for freelance work. */
	role?: string;
	liveUrl?: string;
	repositoryUrl?: string;
	case?: ProjectCase;
	isHighlighted: boolean;
}

/**
 * URL slug from a title: lowercase ASCII words joined by hyphens.
 * @param text - The title to turn into a slug.
 * @returns The slug.
 */
export const slugify = (text: string): string =>
	text
		.normalize('NFD')
		.replaceAll(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.replaceAll(/[^a-z\d]+/g, '-')
		.replaceAll(/^-|-$/g, '');

/**
 * The route a shared-assets URL points to on this site.
 * @param url - An absolute URL, such as a project's `blogPostUrl`.
 * @param fallback - The route to use when the URL is not a page of this site.
 * @returns The pathname with a trailing slash, or the fallback.
 */
export function pathFromUrl(url: string, fallback: string): string {
	if (!URL.canParse(url)) {
		return fallback;
	}

	const { host, pathname } = new URL(url);

	if (pathname === '/' || host !== new URL(SITE_URL).host) {
		return fallback;
	}

	return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

const toPersonalEntry = (project: PersonalProject): ProjectEntry => {
	const slug = slugify(project.title);

	return {
		id: project.id,
		kind: 'personal',
		slug,
		path: pathFromUrl(
			project.blogPostUrl,
			`/blog/personal-projects/${String(project.id)}/${slug}/`,
		),
		title: project.title,
		description: project.description,
		technologies: project.technologies,
		screenshot: project.screenshot,
		date: project.date,
		context: `${project.course.name} · ${project.course.platform}`,
		liveUrl: toSafeUrl(project.url),
		repositoryUrl: toSafeUrl(project.repository),
		isHighlighted: false,
	};
};

const toFreelanceEntry = (project: FreelanceProject): ProjectEntry => {
	const slug = slugify(project.title);
	const isPublic = project.isPrivate !== true;

	return {
		id: project.id,
		kind: 'freelance',
		slug,
		path: `/blog/freelance-projects/${String(project.id)}/${slug}/`,
		title: project.title,
		description: project.description,
		technologies: project.technologies,
		screenshot: project.screenshot,
		date: project.endDate ?? project.startDate,
		context: project.client.industry,
		role: project.scope.myRole,
		liveUrl: isPublic ? toSafeUrl(project.demoUrl) : undefined,
		case: {
			challenges: project.challenges,
			solutions: project.solutions,
			lessons: project.lessons,
			results: project.results,
		},
		isHighlighted: project.isHighlighted,
	};
};

const byNewest = (a: ProjectEntry, b: ProjectEntry): number =>
	b.date.getTime() - a.date.getTime();

/** Every project, newest first. */
export const getProjects = (): ProjectEntry[] =>
	[
		...freelanceProjects.map((project) => toFreelanceEntry(project)),
		...personalProjects.map((project) => toPersonalEntry(project)),
	].toSorted(byNewest);

/** How many projects the home page shows. */
export const FEATURED_COUNT = 4;

/**
 * The projects the home page shows: freelance work first, then the newest
 * personal projects.
 * @param count - How many projects to return.
 * @returns The featured projects.
 */
export function getFeaturedProjects(count: number): ProjectEntry[] {
	const projects = getProjects();
	const freelance = projects.filter(
		(project) => project.kind === 'freelance',
	);
	const personal = projects.filter((project) => project.kind === 'personal');

	return [...freelance, ...personal].slice(0, count);
}
