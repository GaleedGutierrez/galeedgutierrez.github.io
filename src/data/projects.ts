import {
	type FreelanceProject,
	freelanceProjects,
	type OpenSourceProject,
	openSourceProjects,
	type PersonalProject,
	personalProjects,
	type Screenshot,
	type Technology,
	type Testimonial,
} from '@galeedgutierrez/shared-assets';

import { SITE_URL } from '@/data/site';
import { toSafeUrl } from '@/utils/safeUrl';

/** Client work, an open-source contribution, or a course or degree project. */
export type ProjectKind = 'freelance' | 'open-source' | 'personal';

/** The parts of a project told as a case on its page. */
interface ProjectCase {
	/** What Galeed contributed, for open-source work. */
	contributions: string[];
	challenges: string[];
	solutions: string[];
	results: string[];
	lessons: string[];
}

/** A merged pull request, linked from an open-source project's page. */
interface PullRequestLink {
	number: number;
	url: string;
}

/** One project, of any kind, in the shape every page reads. */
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
	/**
	 * Where the work came from: a course, a degree, a client's industry or a
	 * repository.
	 */
	context: string;
	/** The course or degree a lab project came from. */
	course?: { name: string; platform: string };
	/** The role Galeed had, for freelance work. */
	role?: string;
	liveUrl?: string;
	repositoryUrl?: string;
	pullRequests?: PullRequestLink[];
	case?: ProjectCase;
	/** A client's exact words, quoted with their permission. */
	testimonials?: Testimonial[];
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
		course: {
			name: project.course.name,
			platform: project.course.platform,
		},
		liveUrl: toSafeUrl(project.url),
		repositoryUrl: toSafeUrl(project.repository),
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
			contributions: [],
			challenges: project.challenges,
			solutions: project.solutions,
			results: project.results
				? [
						...project.results.metrics,
						...project.results.businessImpact,
						...project.results.technicalAchievements,
					]
				: [],
			lessons: project.lessons,
		},
		testimonials: project.testimonials,
	};
};

const toOpenSourceEntry = (project: OpenSourceProject): ProjectEntry => {
	const slug = slugify(project.title);
	// Only merged work: the page says the maintainers accepted it.
	const merged = project.contributions.filter(
		(contribution) => contribution.status === 'merged',
	);
	const pullRequests = merged
		.map(({ number, url }) => ({ number, url: toSafeUrl(url) }))
		.filter((link): link is PullRequestLink => link.url !== undefined);

	return {
		id: project.id,
		kind: 'open-source',
		slug,
		path: `/blog/open-source-projects/${String(project.id)}/${slug}/`,
		title: project.title,
		description:
			merged.map(({ summary }) => summary).join(' ') ||
			project.description,
		technologies: project.technologies,
		screenshot: project.screenshot,
		date: merged[0]?.mergeDate ?? project.startDate,
		context: `${project.repository.owner}/${project.repository.name}`,
		repositoryUrl: toSafeUrl(project.repository.url),
		pullRequests,
		case: {
			contributions: merged.map(({ description }) => description),
			challenges: project.challenges,
			solutions: project.solutions,
			results: project.impact,
			lessons: project.lessons,
		},
	};
};

const byNewest = (a: ProjectEntry, b: ProjectEntry): number =>
	b.date.getTime() - a.date.getTime();

/** Every project, newest first. */
export const getProjects = (): ProjectEntry[] =>
	[
		...freelanceProjects.map((project) => toFreelanceEntry(project)),
		...openSourceProjects.map((project) => toOpenSourceEntry(project)),
		...personalProjects.map((project) => toPersonalEntry(project)),
	].toSorted(byNewest);

/**
 * Every project of one kind, newest first.
 * @param kind - The kind of project.
 * @returns The projects of that kind.
 */
export const getProjectsByKind = (kind: ProjectKind): ProjectEntry[] =>
	getProjects().filter((project) => project.kind === kind);

/** The course and degree projects shown first, in order, by id. */
const LAB_SELECTION = [29, 28, 27, 26, 24];

/** The hand-picked course and degree projects, in their order. */
export const getSelectedLabProjects = (): ProjectEntry[] => {
	const lab = getProjectsByKind('personal');

	return LAB_SELECTION.flatMap((id) =>
		lab.filter((project) => project.id === id),
	);
};

/** The course and degree projects the selection leaves out, newest first. */
export const getArchivedLabProjects = (): ProjectEntry[] =>
	getProjectsByKind('personal').filter(
		(project) => !LAB_SELECTION.includes(project.id),
	);

/** How many projects the home page shows. */
export const FEATURED_COUNT = 4;

/**
 * The projects the home page shows: the newest freelance and open-source work,
 * then the selected course and degree projects.
 * @param count - How many projects to return.
 * @returns The featured projects.
 */
export const getFeaturedProjects = (count: number): ProjectEntry[] =>
	[
		...getProjectsByKind('freelance').slice(0, 1),
		...getProjectsByKind('open-source').slice(0, 1),
		...getSelectedLabProjects(),
	].slice(0, count);
