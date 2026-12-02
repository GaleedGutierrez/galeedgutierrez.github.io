/**
 * "Julio de 2025": month and year in the page's language, capitalized.
 * Dates from shared-assets are local midnight in Argentina, so the day is
 * never shown.
 * @param date - The date to format.
 * @param lang - A BCP 47 language tag, such as `es`.
 * @returns The month and the year.
 */
export const formatMonthYear = (date: Date, lang: string): string => {
	const text = new Intl.DateTimeFormat(lang, {
		month: 'long',
		year: 'numeric',
		timeZone: 'America/Argentina/Jujuy',
	}).format(date);

	return text.charAt(0).toLocaleUpperCase(lang) + text.slice(1);
};
