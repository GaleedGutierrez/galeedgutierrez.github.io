import type { Education } from '@galeedgutierrez/shared-assets';
import type {
	CollegeOrUniversity,
	EducationalOccupationalCredential,
	HighSchool,
} from 'schema-dts';

export interface EducationSchema {
	affiliation: (CollegeOrUniversity | HighSchool)[];
	alumniOf: (CollegeOrUniversity | HighSchool)[];
	hasCredential: EducationalOccupationalCredential[];
}

/**
 * The institution as a JSON-LD node. A technical school is a secondary school.
 * @param study - A study from shared-assets.
 * @returns The institution node.
 */
const institution = ({
	institution: { name, url },
	level,
}: Education): CollegeOrUniversity | HighSchool => ({
	'@type': level === 'university' ? 'CollegeOrUniversity' : 'HighSchool',
	name,
	url,
});

/**
 * The Person's education properties, built from the studies the About section
 * lists so the markup never claims more than the page shows.
 * @param studies - Every study from shared-assets.
 * @returns `affiliation` for studies in progress (`alumniOf` means graduated
 * from), `alumniOf` for the schools graduated from, and `hasCredential` for
 * each degree obtained. Unfinished studies appear nowhere.
 */
export const buildEducationSchema = (studies: Education[]): EducationSchema => {
	const current = studies.filter(({ status }) => status === 'in-progress');
	const finished = studies.filter(({ status }) => status === 'graduated');

	return {
		affiliation: current.map((study) => institution(study)),
		alumniOf: finished.map((study) => institution(study)),
		hasCredential: finished.map(
			(study): EducationalOccupationalCredential => ({
				'@type': 'EducationalOccupationalCredential',
				name: study.title,
				credentialCategory: 'diploma',
				recognizedBy: institution(study),
			}),
		),
	};
};
