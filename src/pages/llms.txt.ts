import { education, technologies } from '@galeedgutierrez/shared-assets';
import type { APIRoute } from 'astro';

import { getProjects, type ProjectEntry } from '@/data/projects';
import { person, SITE_URL } from '@/data/site';
import { getDictionary } from '@/i18n';
import { markdownLink as link, toMarkdownText } from '@/utils/markdown';

// /llms.txt (https://llmstxt.org): a Markdown summary for AI answer engines
// (GEO). Built from the same data and copy as the pages, so it never drifts
// from them. shared-assets text is escaped, so it can't add links or headings.

const t = getDictionary('es');
const year = (date: Date): string => String(date.getFullYear());

/**
 * One project as a list item: its page, then where it came from and when.
 * @param project - The project entry.
 * @returns The Markdown list item.
 */
const projectItem = (project: ProjectEntry): string =>
	link(
		project.title,
		new URL(project.path, SITE_URL).href,
		[
			[project.context, project.role, year(project.date)]
				.filter(Boolean)
				.join(' · '),
			[
				project.description,
				...(project.testimonials ?? []).map(
					({ author, role, text }) =>
						`${t.project.testimonial} (${author}, ${role}): ${t.project.quoteOpen}${text}${t.project.quoteClose}`,
				),
			].join(' '),
		].join('. '),
	);

export const GET: APIRoute = () => {
	const projects = getProjects();
	const studies = education.filter((study) => study.status !== 'unfinished');
	const lines = [
		`# ${person.name}`,
		'',
		`> ${person.description}`,
		'',
		toMarkdownText(`${t.hero.statement} ${t.about.body.join(' ')}`),
		'',
		toMarkdownText(
			`${t.llms.technologies}: ${Object.values(technologies)
				.map(({ name }) => name)
				.join(', ')}.`,
		),
		'',
		`## ${t.llms.profile}`,
		'',
		link(t.llms.portfolio, `${SITE_URL}/`),
		link(t.nav.projects, `${SITE_URL}/proyectos/`),
		link('GitHub', person.socialLinks.github),
		link('LinkedIn', person.socialLinks.linkedin),
		link('X', person.socialLinks.x),
		link('galeed.link', person.socialLinks.linkHub),
		link(t.llms.email, `mailto:${person.email}`),
		'',
		`## ${t.services.heading}`,
		'',
		...t.services.items.map(({ title, description }) =>
			toMarkdownText(`- ${title}: ${description}`),
		),
		'',
		`## ${t.llms.freelance}`,
		'',
		...projects
			.filter(({ kind }) => kind === 'freelance')
			.map((project) => projectItem(project)),
		'',
		`## ${t.llms.openSource}`,
		'',
		...projects
			.filter(({ kind }) => kind === 'open-source')
			.map((project) => projectItem(project)),
		'',
		`## ${t.llms.personal}`,
		'',
		...projects
			.filter(({ kind }) => kind === 'personal')
			.map((project) => projectItem(project)),
		'',
		`## ${t.about.studiesHeading}`,
		'',
		...studies.map(({ title, institution, startDate, endDate }) => {
			const note = `${institution.name} · ${year(startDate)}–${endDate === undefined ? t.about.inProgress.toLowerCase() : year(endDate)}`;

			return institution.url
				? link(title, institution.url, note)
				: `- ${toMarkdownText(`${title}: ${note}`)}`;
		}),
		'',
		// llmstxt.org: links under "Optional" can be skipped for a shorter
		// context.
		'## Optional',
		'',
		link(t.llms.platzi, person.socialLinks.platzi),
		'',
	];

	return new Response(lines.join('\n'), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
