import type { Education } from '@galeedgutierrez/shared-assets';
import { describe, expect, it } from 'vitest';

import { buildEducationSchema } from '@/data/educationSchema';

const university: Education = {
	id: 'unju-analista-programador-universitario',
	level: 'university',
	status: 'in-progress',
	title: 'Analista Programador Universitario',
	institution: {
		name: 'Universidad Nacional de Jujuy',
		location: 'San Salvador de Jujuy, Jujuy',
		url: 'https://www.unju.edu.ar/',
	},
	startDate: new Date('2021-03-01T03:00:00.000Z'),
};

const school: Education = {
	id: 'eet-1-tecnico-electromecanico',
	level: 'technical-school',
	status: 'graduated',
	title: 'Técnico en Equipos e Instalaciones Electromecánicas',
	institution: { name: 'EET N.º 1', location: 'Palpalá, Jujuy' },
	startDate: new Date('2015-04-01T03:00:00.000Z'),
	endDate: new Date('2019-12-01T03:00:00.000Z'),
};

describe('buildEducationSchema', () => {
	const schema = buildEducationSchema([university, school]);

	it('lists studies in progress as affiliation, never as alumniOf', () => {
		expect(schema.affiliation).toStrictEqual([
			{
				'@type': 'CollegeOrUniversity',
				name: 'Universidad Nacional de Jujuy',
				url: 'https://www.unju.edu.ar/',
			},
		]);
	});

	it('lists a graduated technical school as a HighSchool alumniOf', () => {
		expect(schema.alumniOf).toStrictEqual([
			{
				'@type': 'HighSchool',
				name: 'EET N.º 1',
				url: undefined,
			},
		]);
	});

	it('gives a credential for the degree obtained', () => {
		expect(schema.hasCredential).toHaveLength(1);
		expect(schema.hasCredential.at(0)).toMatchObject({
			'@type': 'EducationalOccupationalCredential',
			name: school.title,
			credentialCategory: 'diploma',
			recognizedBy: { '@type': 'HighSchool' },
		});
	});

	it('gives no credential for a study in progress', () => {
		const names = schema.hasCredential.map(
			(credential) => (credential as { name: string }).name,
		);

		expect(names).not.toContain(university.title);
	});

	it('leaves out studies that were never finished', () => {
		const unfinished: Education = { ...school, status: 'unfinished' };
		const result = buildEducationSchema([unfinished]);

		expect(result.alumniOf).toStrictEqual([]);
		expect(result.affiliation).toStrictEqual([]);
		expect(result.hasCredential).toStrictEqual([]);
	});
});
