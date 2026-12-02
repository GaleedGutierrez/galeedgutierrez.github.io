import { describe, expect, it } from 'vitest';

import { formatMonthYear } from '@/utils/date';

describe('formatMonthYear', () => {
	it('capitalizes the month', () => {
		const date = new Date('2025-07-15T12:00:00-03:00');

		expect(formatMonthYear(date, 'es')).toBe('Julio de 2025');
	});
});
